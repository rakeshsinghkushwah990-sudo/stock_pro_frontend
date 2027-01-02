# Stock Pro

A dark stock charting terminal built with React, Redux Toolkit, Vite, Tailwind
CSS and [Lightweight Charts](https://www.tradingview.com/lightweight-charts/).

```
npm install
npm run dev
```

## Data

Everything comes from `https://stock-pro-25tk.onrender.com`, set as `BASE_URL` in
`src/services/backend.js`.

- **Stock list:** `GET /api/stocks`. Select **+** in the stock list to add
  one (`POST /api/stocks`).
- **Prices and candles:** `GET /api/history` from ICICI Breeze. It needs a Breeze
  session: select **Session ID** in the top bar to save one.
- **Order book:** simulated. The API doesn't provide one.

The API has 1-minute, 5-minute, 30-minute and daily candles. The app builds the
others from them (`src/services/chartService.js`):

| API candles | Trading days | Used for |
| --- | --- | --- |
| 1minute | 10 | 1m, 3m |
| 5minute | 100 | 5m, 10m, 15m |
| 30minute | 250 | 30m, 1H, 2H, 4H |
| 1day | 1250, or 250 if the API refuses | 1D, 1W, 1M |

Between 9:15 AM and 3:30 PM on weekdays, the chart updates every 15 seconds.

## Pages

- **Chart** (`#/`): the chart, stock list and paper trading.
- **Quick Chart Viewer** (`#/quick-chart`): view charts for any NSE symbols. The
  list is only kept in memory, never in the database or browser storage.
- **Watchlist** (`#/watchlist`): add stocks from the stock list, remove them, and see when
  each was added and how many days ago. Saved in the backend with
  `GET`, `POST` and `DELETE /api/watchlist`.
- **Alerts** (`#/alerts`): get told when a stock goes above or below a price.
  Saved in the backend with `/api/alerts`. The app calls `POST /api/alerts/check`
  every minute during market hours, so alerts only trigger while it's open.

## Saved in the browser

Indicators, chart type, candle length and sidebar width are kept in
localStorage. Paper trading (`src/lib/terminal.js`) resets on refresh.
