'use client';

import { useTickerData } from "../hooks/useTickerData";

export default function MarketTicker() {
  const tickerData = useTickerData(['AAPL', 'MSFT', 'NVDA', 'BTC-USD', 'TSLA']);
  const items = Object.entries(tickerData);

  const renderTickerList = () => (
    items.map(([symbol, data]) => {
      const change = data.close - data.open;
      const changePercent = (change / data.open) * 100;
      const isPositive = change >= 0;

      return (
        <div key={symbol} className="flex gap-2 items-center text-sm font-mono">
          <span className="text-zinc-400 font-bold">{symbol}</span>
          <span className="text-white">${data.close.toFixed(2)}</span>
          <span className={isPositive ? "text-green-500" : "text-red-400"}>
            {isPositive ? '▲' : '▼'} {Math.abs(changePercent).toFixed(2)}%
          </span>
        </div>
      );
    })
  );

  return (
    <div className="bg-zinc-900 border-b border-zinc-800 py-2 overflow-hidden whitespace-nowrap mb-8">
      <div className="flex animate-marquee hover:[animation-play-state:paused] cursor-pointer gap-8">
        <div className="flex gap-8">{renderTickerList()}</div>
        <div className="flex gap-8">{renderTickerList()}</div>
      </div>
    </div>
  );
}