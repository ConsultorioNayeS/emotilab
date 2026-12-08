import test from 'node:test'
import assert from 'node:assert/strict'
import {
  RECOVERY_ALPHABET, createPinRecord, formatRecoveryCode,
  generateRecoveryCode, isValidRecoveryCode, normalizePinRecord,
  normalizeRecoveryCode, recoverPinRecord, verifyPin, verifyRecoveryCode,
  withNewRecoveryCode,
} from './pin.js'
import {
  PERSONAL_SCOPE_NAMES, resetScopeData, scopedKey,
} from './storage.js'

test('el código de recuperación tiene formato legible sin caracteres ambiguos', () => {
  assert.equal(RECOVERY_ALPHABET.length, 32)
  for (const ambiguous of ['I', 'O', '0', '1']) {
    assert.ok(!RECOVERY_ALPHABET.includes(ambiguous))
  }
  for (let i = 0; i < 50; i += 1) {
    const code = generateRecoveryCode()
    assert.match(code, /^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/)
    assert.ok(isValidRecoveryCode(code))
  }
})

test('la generación usa los bytes aleatorios recibidos (crypto)', () => {
  const code = generateRecoveryCode((n) => new Uint8Array(n).fill(0))
  assert.equal(code, 'AAAA-AAAA')
  const other = generateRecoveryCode(() => new Uint8Array([0, 1, 2, 3, 4, 5, 6, 7]))
  assert.equal(other, 'ABCD-EFGH')
})

test('normalizeRecoveryCode acepta sin guión, minúsculas y espacios', () => {
  assert.equal(normalizeRecoveryCode('k7m2-9qx4'), 'K7M29QX4')
  assert.equal(normalizeRecoveryCode(' K7M2 9QX4 '), 'K7M29QX4')
  assert.equal(formatRecoveryCode('k7m29qx4'), 'K7M2-9QX4')
  assert.equal(isValidRecoveryCode('K7M2-9QX'), false)
  assert.equal(isValidRecoveryCode('K7M2-9QX0'), false) // 0 no está en el alfabeto
  assert.equal(isValidRecoveryCode(''), false)
  assert.equal(isValidRecoveryCode(null), false)
})

test('createPinRecord guarda solo hashes: ni NIP ni código en texto plano', async () => {
  const created = await createPinRecord('2468')
  assert.ok(created)
  assert.ok(isValidRecoveryCode(created.recoveryCode))
  const serialized = JSON.stringify(created.record)
  assert.ok(!serialized.includes('2468'))
  assert.ok(!serialized.includes(normalizeRecoveryCode(created.recoveryCode)))
  assert.equal(await verifyPin(created.record, '2468'), true)
  assert.equal(await verifyPin(created.record, '1357'), false)
  assert.equal(await verifyRecoveryCode(created.record, created.recoveryCode), true)
  // Con/sin guión y en minúsculas también entra.
  assert.equal(
    await verifyRecoveryCode(created.record, created.recoveryCode.toLowerCase().replace('-', '')),
    true,
  )
  assert.equal(await verifyRecoveryCode(created.record, 'AAAA-AAAA'), false)
  assert.equal(await createPinRecord('12'), null)
  assert.equal(await createPinRecord('abcd'), null)
})

test('normalizePinRecord acepta el formato anterior sin código', async () => {
  const legacy = { salt: 'abc123', hash: 'def456' }
  assert.deepEqual(normalizePinRecord(legacy), { ...legacy, recovery: null })
  assert.equal(await verifyRecoveryCode(legacy, 'K7M2-9QX4'), false)
  assert.equal(normalizePinRecord(null), null)
  assert.equal(normalizePinRecord({ salt: 'x' }), null)
  assert.deepEqual(
    normalizePinRecord({ ...legacy, recovery: { salt: 1, hash: 'x' } }),
    { ...legacy, recovery: null },
  )
})

test('withNewRecoveryCode agrega código a un NIP anterior y rota el existente', async () => {
  const legacy = (await createPinRecord('2468')).record
  delete legacy.recovery
  const added = await withNewRecoveryCode(legacy)
  assert.ok(isValidRecoveryCode(added.recoveryCode))
  assert.equal(await verifyPin(added.record, '2468'), true)
  assert.equal(await verifyRecoveryCode(added.record, added.recoveryCode), true)

  const rotated = await withNewRecoveryCode(added.record)
  assert.notEqual(rotated.recoveryCode, added.recoveryCode)
  assert.equal(await verifyRecoveryCode(rotated.record, added.recoveryCode), false)
  assert.equal(await verifyRecoveryCode(rotated.record, rotated.recoveryCode), true)
})

test('recoverPinRecord crea NIP nuevo y código nuevo; el usado deja de servir', async () => {
  const created = await createPinRecord('2468')
  const recovered = await recoverPinRecord(created.record, created.recoveryCode, '9753')
  assert.ok(recovered)
  assert.notEqual(recovered.recoveryCode, created.recoveryCode)
  assert.equal(await verifyPin(recovered.record, '9753'), true)
  assert.equal(await verifyPin(recovered.record, '2468'), false)
  assert.equal(await verifyRecoveryCode(recovered.record, created.recoveryCode), false)
  assert.equal(await verifyRecoveryCode(recovered.record, recovered.recoveryCode), true)
  // Código incorrecto o NIP inválido: no crea nada.
  assert.equal(await recoverPinRecord(created.record, 'AAAA-AAAA', '9753'), null)
  assert.equal(await recoverPinRecord(created.record, created.recoveryCode, '12'), null)
})

function fakeLocalStorage(initial = {}) {
  const data = new Map(Object.entries(initial))
  return {
    data,
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  }
}

test('reinicio seguro borra lo personal de esa identidad y nada más', () => {
  const initial = {}
  for (const name of PERSONAL_SCOPE_NAMES) initial[scopedKey('guest', name)] = '"x"'
  initial[scopedKey('guest', 'deleted_log_ids')] = '["viejo"]'
  initial[scopedKey('guest', 'guest_merge_dismissed')] = 'true'
  initial['emotilab_logs'] = '"legado"'
  initial[scopedKey('otra-cuenta', 'diary')] = '"diario ajeno"'
  initial[scopedKey('otra-cuenta', 'pin')] = '"pin ajeno"'
  initial.emotilab_sensory_preferences = '{"sound":false}'
  globalThis.localStorage = fakeLocalStorage(initial)
  try {
    resetScopeData('guest')
    const keys = [...globalThis.localStorage.data.keys()]
    for (const name of PERSONAL_SCOPE_NAMES) {
      assert.ok(!keys.includes(scopedKey('guest', name)), `debió borrar ${name}`)
    }
    assert.ok(!keys.includes(scopedKey('guest', 'deleted_log_ids')))
    assert.ok(!keys.includes('emotilab_logs'))
    // No toca: otra identidad, preferencias sensoriales ni el aviso de mezcla.
    assert.equal(globalThis.localStorage.getItem(scopedKey('otra-cuenta', 'diary')), '"diario ajeno"')
    assert.equal(globalThis.localStorage.getItem(scopedKey('otra-cuenta', 'pin')), '"pin ajeno"')
    assert.equal(globalThis.localStorage.getItem('emotilab_sensory_preferences'), '{"sound":false}')
    assert.equal(globalThis.localStorage.getItem(scopedKey('guest', 'guest_merge_dismissed')), 'true')
  } finally {
    delete globalThis.localStorage
  }
})

test('reinicio seguro con cuenta conserva solo tombstones de ids', () => {
  const initial = {
    [scopedKey('cuenta-1', 'logs')]: '[{"id":"a"}]',
    [scopedKey('cuenta-1', 'pin')]: '"x"',
    [scopedKey('cuenta-1', 'deleted_log_ids')]: '["viejo"]',
  }
  globalThis.localStorage = fakeLocalStorage(initial)
  try {
    resetScopeData('cuenta-1', { tombstoneIds: ['a', 'b'] })
    assert.equal(globalThis.localStorage.getItem(scopedKey('cuenta-1', 'logs')), null)
    assert.equal(globalThis.localStorage.getItem(scopedKey('cuenta-1', 'pin')), null)
    assert.deepEqual(
      JSON.parse(globalThis.localStorage.getItem(scopedKey('cuenta-1', 'deleted_log_ids'))),
      ['viejo', 'a', 'b'],
    )
  } finally {
    delete globalThis.localStorage
  }
})
