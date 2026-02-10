'use client';

import { useState, useTransition, useEffect } from "react";
import FinancialChart from "./components/FinancialChart";
import SymbolSearch from "./components/SymbolSearch";
import { Candle } from "@fin/types";
import { getMarketHistory } from "./lib/actions";
import MarketTicker from "./components/MarketTicker";
import DelayedDataBadge from "./components/DelayedDataBadge";
import 'dotenv/config';
import MarketHeatmap from "./components/MarketHeatmap";
import RecommendationsChart from "./components/RecommendationsChart";

export default function Dashboard() {
  const [data, setData] = useState<Candle[]>([]);
  const [symbol, setSymbol] = useState<string>('AAPL');
  const [isPending, startTransition] = useTransition();

  function handleSearch(newSymbol: string) {
    setSymbol(newSymbol);

    // useTransition keeps the UI responsive while fetching
    startTransition(async () => {
      const marketHistory = await getMarketHistory(newSymbol);
      setData(marketHistory);
    });
  }

  async function loadInitialData() {
    const history = await getMarketHistory(symbol);
    setData(history);
  };

  useEffect(() => {
    loadInitialData();
  }, [symbol]);

  return (
    <main className="bg-zinc-950 dp-8 text-white">
      <div className="flex justify-center mb-4">
        <DelayedDataBadge />
      </div>

      <div className="flex flex-col gap-6">

        <div className="bg-zinc-900/30 justify-between items-center gap-4 text-center md:text-left">
          <SymbolSearch symbol={symbol} onSearch={handleSearch} />
        </div>

        <div className="relative border border-zinc-800 rounded-xl overflow-hidden bg-black shadow-2xl mb-8">
          {isPending && (
            <div className="absolute inset-0 z-10 bg-black/40 backdrop-blur-sm flex items-center justify-center">
              <div className="flex flex-col items-center gap-3">
                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-blue-500"></div>
                <span className="text-xs font-medium text-blue-400 uppercase tracking-widest">Fetching Massive Data</span>
              </div>
            </div>
          )}
          <FinancialChart data={data} symbol={symbol} />
        </div>

        <RecommendationsChart symbol={symbol} />
        <MarketHeatmap />

      </div>
      <footer className="fixed bottom-0 left-0 w-full overflow-hidden">
        <MarketTicker />
      </footer>
    </main>
  );
}

