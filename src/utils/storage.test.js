import test from 'node:test'
import assert from 'node:assert/strict'
import {
  mergeLogs, mergeMoods, normalizeLog, normalizeLogs, scopedKey, validateMoods,
} from './storage.js'
import { buildBackup, mergeBackup, parseBackup } from './backup.js'

const log = (overrides = {}) => ({
  id: '11111111-1111-4111-8111-111111111111',
  situation: 'Examen', tool: 'Respiración guiada', before: 8, after: 5,
  createdAt: '2026-12-07T10:00:00.000Z', updatedAt: '2026-12-07T10:00:00.000Z',
  ...overrides,
})

test('normalizeLog rechaza puntajes imposibles y fechas inválidas', () => {
  assert.equal(normalizeLog(log({ before: 99 })), null)
  assert.equal(normalizeLog(log({ after: 0 })), null)
  assert.equal(normalizeLog(log({ createdAt: 'no-es-fecha' })), null)
  assert.equal(normalizeLog({}), null)
})

test('normalizeLogs deduplica, excluye demo y ordena por fecha', () => {
  const older = log({ id: 'a', createdAt: '2026-12-01T10:00:00.000Z' })
  const newer = log({ id: 'b', createdAt: '2026-12-07T10:00:00.000Z' })
  const demo = log({ id: 'c', demo: true })
  const result = normalizeLogs([older, newer, newer, demo])
  assert.deepEqual(result.map((item) => item.id), ['b', 'a'])
})

test('mergeLogs respeta borrados (tombstones)', () => {
  const result = mergeLogs([log()], [log()], [log().id])
  assert.equal(result.length, 0)
})

test('validateMoods rechaza fechas futuras e inválidas', () => {
  assert.equal(validateMoods({ '2999-01-01': 'calm' }), null)
  assert.equal(validateMoods({ '2026-02-30': 'calm' }), null)
  assert.equal(validateMoods({ '2026-12-07': 'inventado' }), null)
  assert.deepEqual(validateMoods({ '2020-01-01': 'calm' }), { '2020-01-01': 'calm' })
})

test('mergeMoods conserva el registro local en conflicto', () => {
  const result = mergeMoods(
    { '2026-12-07': 'calm' },
    { '2026-12-07': 'anxious', '2026-12-06': 'tired' },
  )
  assert.equal(result.moods['2026-12-07'], 'calm')
  assert.equal(result.added, 1)
  assert.equal(result.conflicts, 1)
})

test('las claves locales se separan por identidad', () => {
  assert.notEqual(scopedKey('guest', 'logs'), scopedKey('user-1', 'logs'))
  assert.notEqual(scopedKey('user-1', 'logs'), scopedKey('user-2', 'logs'))
})

test('parseBackup rechaza archivos ajenos o vacíos', () => {
  assert.throws(() => parseBackup('{}'), /no es un respaldo/)
  assert.throws(() => parseBackup('{"app":"Otra","version":2,"logs":[]}'), /no es un respaldo/)
  assert.throws(
    () => parseBackup(JSON.stringify({ app: 'EmotiLab', version: 2, logs: [{ before: 99 }] })),
    /no pudimos leer/,
  )
})

test('respaldo v3 ida y vuelta sin duplicar al fusionar (importa v1/v2)', () => {
  const backup = buildBackup({
    logs: [log()], moods: { '2020-01-01': 'calm' }, scenarios: ['equipo'],
  })
  assert.equal(backup.version, 3)
  const parsed = parseBackup(JSON.stringify(backup))
  const merged = mergeBackup({ logs: [log()], moods: {}, scenarios: [] }, parsed)
  assert.equal(merged.logs.length, 1)
  assert.equal(merged.nuevosLogs, 0)
  assert.deepEqual(merged.scenarios, ['equipo'])
})
