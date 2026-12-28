const BACKEND_URL = 'http://127.0.0.1:8000/api'

// Calls the backend and returns its JSON, or null if there is none to return. Throws an Error whose message can be
// shown to the user, with `status` set unless the backend couldn't be reached.
export async function request(path, { timeout = 30000, ...options } = {}) {
  let response
  try {
    response = await fetch(`${BACKEND_URL}${path}`, {
      signal: AbortSignal.timeout(timeout),
      ...options,
    })
  } catch (failure) {
    throw new Error(
      failure.name === 'TimeoutError'
        ? 'The backend took too long to answer.'
        : 'Could not reach the backend. Check that it is running.',
      { cause: failure },
    )
  }
  if (response.status === 204) return null
  const body = await response.json().catch(() => null)
  if (response.ok && body) return body

  const message =
    typeof body?.detail === 'string'
      ? body.detail
      : `The backend returned an error (${response.status}).`
  throw Object.assign(new Error(message), { status: response.status })
}
