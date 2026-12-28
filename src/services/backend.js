const BASE_URL = 'https://stock-pro-25tk.onrender.com'
const TIMEOUT = 90000 // the server can take about a minute to wake up

// Calls the backend and returns its JSON, or null if there is none to return. Throws an Error whose message can be
// shown to the user, with `status` set unless the backend couldn't be reached.
export async function request(path, { timeout = TIMEOUT, ...options } = {}) {
  let response
  try {
    response = await fetch(`${BASE_URL}/api${path}`, {
      signal: AbortSignal.timeout(timeout),
      ...options,
    })
  } catch (failure) {
    throw new Error(
      failure.name === 'TimeoutError'
        ? 'The backend took too long to answer.'
        : 'Could not reach the backend. Please try again.',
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
