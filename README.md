# Stock Pro

A black-themed paper trading terminal built with React, Vite, Tailwind CSS and
[Lightweight Charts](https://www.tradingview.com/lightweight-charts/).

```
npm install
npm run dev
```

- The stock list comes from `GET https://stock-pro-25tk.onrender.com/api/stocks` (`src/api.js`).
- Prices, volume and the order book are **simulated** (`src/lib/market.js`), because the API doesn't provide them.
- Orders, positions and cash are kept in memory (`src/lib/terminal.js`) and reset on refresh.
