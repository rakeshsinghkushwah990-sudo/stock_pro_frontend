import { request } from './backend.js'

// Sends the Breeze session ID to the backend, which checks and stores it.
export function saveBreezeSession(sessionId) {
  return request('/breeze/session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ session_id: sessionId }),
  })
}
