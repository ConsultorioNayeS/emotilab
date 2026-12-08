// PIN local opcional y código de recuperación (v26).
// Todo vive solo en este dispositivo: se guarda únicamente el hash con sal
// del PIN y del código, nunca el texto plano, y ninguno de los dos entra
// al respaldo exportable. El PIN nunca bloquea SOS ni Ayuda urgente.

// Alfabeto de 32 símbolos sin caracteres ambiguos (sin I, O, 0 ni 1):
// cada carácter aporta 5 bits; 8 caracteres = 40 bits de entropía.
export const RECOVERY_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const RECOVERY_CODE_LENGTH = 8

export function generateRecoveryCode(randomBytes) {
  const bytes = randomBytes
    ? randomBytes(RECOVERY_CODE_LENGTH)
    : crypto.getRandomValues(new Uint8Array(RECOVERY_CODE_LENGTH))
  // 256 es múltiplo de 32: el módulo no introduce sesgo.
  const chars = [...bytes].map((b) => RECOVERY_ALPHABET[b % RECOVERY_ALPHABET.length])
  return `${chars.slice(0, 4).join('')}-${chars.slice(4).join('')}`
}

// Acepta el código con o sin guión, en minúsculas y con espacios.
export function normalizeRecoveryCode(value) {
  if (typeof value !== 'string') return ''
  return value.toUpperCase().replace(/[^A-Z0-9]/g, '')
}

export function isValidRecoveryCode(value) {
  const normalized = normalizeRecoveryCode(value)
  return normalized.length === RECOVERY_CODE_LENGTH &&
    [...normalized].every((char) => RECOVERY_ALPHABET.includes(char))
}

export function formatRecoveryCode(value) {
  const normalized = normalizeRecoveryCode(value)
  return normalized.length === RECOVERY_CODE_LENGTH
    ? `${normalized.slice(0, 4)}-${normalized.slice(4)}`
    : normalized
}

function randomSalt() {
  return [...crypto.getRandomValues(new Uint8Array(8))]
    .map((b) => b.toString(16).padStart(2, '0')).join('')
}

export async function hashSecret(secret, salt) {
  const data = new TextEncoder().encode(`${salt}:${secret}`)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

async function secretEntry(secret) {
  const salt = randomSalt()
  return { salt, hash: await hashSecret(secret, salt) }
}

function isSecretEntry(value) {
  return Boolean(value) && typeof value === 'object' &&
    typeof value.salt === 'string' && value.salt.length > 0 &&
    typeof value.hash === 'string' && value.hash.length > 0
}

// Valida el registro guardado. Acepta el formato anterior de la v26
// ({ salt, hash }, sin código) y el nuevo con `recovery`.
export function normalizePinRecord(value) {
  if (!isSecretEntry(value)) return null
  return {
    salt: value.salt,
    hash: value.hash,
    recovery: isSecretEntry(value.recovery)
      ? { salt: value.recovery.salt, hash: value.recovery.hash }
      : null,
  }
}

export function isValidPin(pin) {
  return typeof pin === 'string' && /^\d{4,6}$/.test(pin)
}

// Crea el registro completo y devuelve el código en texto plano UNA vez,
// para mostrarlo; lo que se guarda es solo su hash.
export async function createPinRecord(pin) {
  if (!isValidPin(pin)) return null
  const recoveryCode = generateRecoveryCode()
  const record = {
    ...(await secretEntry(pin)),
    recovery: await secretEntry(normalizeRecoveryCode(recoveryCode)),
  }
  return { record, recoveryCode }
}

// Agrega o rota el código de un registro existente (p. ej. un PIN creado
// con la v26 anterior, sin código). El código anterior deja de servir.
export async function withNewRecoveryCode(record) {
  const normalized = normalizePinRecord(record)
  if (!normalized) return null
  const recoveryCode = generateRecoveryCode()
  return {
    record: {
      ...normalized,
      recovery: await secretEntry(normalizeRecoveryCode(recoveryCode)),
    },
    recoveryCode,
  }
}

export async function verifyPin(record, pin) {
  const normalized = normalizePinRecord(record)
  if (!normalized || !isValidPin(pin)) return false
  return (await hashSecret(pin, normalized.salt)) === normalized.hash
}

export async function verifyRecoveryCode(record, code) {
  const normalized = normalizePinRecord(record)
  if (!normalized?.recovery || !isValidRecoveryCode(code)) return false
  const hash = await hashSecret(normalizeRecoveryCode(code), normalized.recovery.salt)
  return hash === normalized.recovery.hash
}

// Recuperación completa: si el código es correcto, crea el registro con el
// PIN nuevo y un código NUEVO (el usado queda invalidado). Si no, null.
export async function recoverPinRecord(record, code, newPin) {
  if (!isValidPin(newPin)) return null
  if (!(await verifyRecoveryCode(record, code))) return null
  return createPinRecord(newPin)
}
