import { advance, createHistory, getQuote, round } from './market.js'

export const STARTING_CASH = 1000000

export const initialState = {
  stocks: [],
  candles: {},
  cash: STARTING_CASH,
  realised: 0,
  positions: {}, // symbol -> { quantity, averagePrice }
  openOrders: [], // limit orders waiting for their price
  trades: [], // newest first
  nextId: 1,
}

// Cash not already set aside for open buy orders.
export function getAvailableCash(state) {
  const reserved = state.openOrders
    .filter((order) => order.side === 'buy')
    .reduce((sum, order) => sum + order.price * order.quantity, 0)
  return round(state.cash - reserved)
}

// Shares not already set aside for open sell orders.
export function getAvailableShares(state, symbol) {
  const held = state.positions[symbol]?.quantity ?? 0
  const reserved = state.openOrders
    .filter((order) => order.side === 'sell' && order.symbol === symbol)
    .reduce((sum, order) => sum + order.quantity, 0)
  return held - reserved
}

export function getHoldings(state) {
  return Object.entries(state.positions).map(([symbol, position]) => {
    const { last } = getQuote(state.candles[symbol])
    return {
      symbol,
      ...position,
      last,
      value: round(last * position.quantity),
      profit: round((last - position.averagePrice) * position.quantity),
    }
  })
}

// The price an order would trade at now, or null if a limit is not reached.
function getFillPrice(order, quote) {
  const market = order.side === 'buy' ? quote.ask : quote.bid
  if (order.type === 'market') return market
  const reached =
    order.side === 'buy' ? market <= order.price : market >= order.price
  return reached ? market : null
}

// Returns a message explaining why the order can't be placed, or null.
export function checkOrder(state, order) {
  if (!Number.isSafeInteger(order.quantity) || order.quantity < 1) {
    return 'Enter a whole number of shares, 1 or more.'
  }
  if (order.type === 'limit' && !(order.price > 0 && order.price < Infinity)) {
    return 'Enter a limit price above 0.'
  }
  if (order.side === 'sell') {
    const available = getAvailableShares(state, order.symbol)
    return order.quantity > available
      ? `You have ${available} ${order.symbol} shares available to sell.`
      : null
  }
  const price =
    order.type === 'limit'
      ? order.price
      : getQuote(state.candles[order.symbol]).ask
  return round(price * order.quantity) > getAvailableCash(state)
    ? 'Not enough cash for this order.'
    : null
}

function fill(state, order, price, time) {
  const { symbol, side, quantity } = order
  const held = state.positions[symbol] ?? { quantity: 0, averagePrice: 0 }
  const positions = { ...state.positions }
  const value = round(price * quantity)
  let { cash, realised } = state

  if (side === 'buy') {
    const total = held.quantity + quantity
    positions[symbol] = {
      quantity: total,
      averagePrice:
        (held.averagePrice * held.quantity + price * quantity) / total,
    }
    cash = round(cash - value)
  } else {
    realised = round(realised + (price - held.averagePrice) * quantity)
    cash = round(cash + value)
    if (held.quantity === quantity) delete positions[symbol]
    else positions[symbol] = { ...held, quantity: held.quantity - quantity }
  }

  const trade = { id: order.id, symbol, side, quantity, price, time }
  return {
    ...state,
    cash,
    realised,
    positions,
    trades: [trade, ...state.trades],
  }
}

export function reducer(state, action) {
  switch (action.type) {
    case 'loaded': {
      const candles = {}
      for (const { symbol } of action.stocks) {
        candles[symbol] = createHistory(symbol, action.now)
      }
      return { ...state, stocks: action.stocks, candles }
    }

    case 'tick': {
      const candles = {}
      for (const symbol of Object.keys(state.candles)) {
        candles[symbol] = advance(
          state.candles[symbol],
          symbol,
          action.now,
          action.seed,
        )
      }
      let next = { ...state, candles }
      for (const order of state.openOrders) {
        const price = getFillPrice(order, getQuote(candles[order.symbol]))
        if (price === null) continue
        next = fill(next, order, price, action.now)
        next.openOrders = next.openOrders.filter(({ id }) => id !== order.id)
      }
      return next
    }

    case 'order': {
      if (checkOrder(state, action.order)) return state
      const order = { ...action.order, id: state.nextId, time: action.now }
      const next = { ...state, nextId: state.nextId + 1 }
      const price = getFillPrice(order, getQuote(state.candles[order.symbol]))
      return price === null
        ? { ...next, openOrders: [order, ...state.openOrders] }
        : fill(next, order, price, action.now)
    }

    case 'cancel':
      return {
        ...state,
        openOrders: state.openOrders.filter(({ id }) => id !== action.id),
      }

    default:
      return state
  }
}
