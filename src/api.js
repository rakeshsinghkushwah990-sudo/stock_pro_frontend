const API_URL = 'https://stock-pro-25tk.onrender.com/api'

export async function fetchStocks(signal) {
  const response = await fetch(`${API_URL}/stocks`, { signal })
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`)
  }
  return response.json()
}
