import { request } from './backend.js'

const toAlert = (row) => ({
  id: row.id,
  stockId: row.stock_id,
  symbol: row.symbol,
  name: row.company_name,
  price: row.price,
  type: row.alert_type, // ABOVE or BELOW
  triggered: row.is_triggered,
  active: row.is_active,
  createdAt: row.created_at,
  updatedAt: row.updated_at, // when it triggered, if it has
})

const send = (path, method, body) =>
  request(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

// Newest first.
export async function fetchAlerts() {
  return (await request('/alerts')).map(toAlert)
}

export async function createAlert({ stockId, price, type }) {
  return toAlert(
    await send('/alerts', 'POST', {
      stock_id: stockId,
      price,
      alert_type: type,
    }),
  )
}

// Changing the condition of a triggered alert makes it active again.
export async function updateAlert(id, { stockId, price, type, active }) {
  return toAlert(
    await send(`/alerts/${id}`, 'PATCH', {
      stock_id: stockId,
      price,
      alert_type: type,
      is_active: active,
    }),
  )
}

export async function deleteAlert(id) {
  try {
    await request(`/alerts/${id}`, { method: 'DELETE' })
  } catch (failure) {
    // Not found means it was already deleted, perhaps on another device.
    if (failure.status !== 404) throw failure
  }
}

// The backend compares active alerts with the latest prices only when asked.
export async function checkAlerts() {
  const result = await request('/alerts/check', { method: 'POST' })
  return { triggered: result.triggered.map(toAlert), failed: result.failed }
}
