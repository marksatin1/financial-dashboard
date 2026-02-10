'use client';

import { Candle } from "@fin/types";
import { useEffect, useRef } from "react";
import { createChart, ColorType, CandlestickSeries, Time } from "lightweight-charts";

const PORT = process.env.NEXT_PUBLIC_WS_PORT || 3001;

export default function FinancialChart({ data, symbol }: { data: Candle[], symbol: string }) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const seriesRef = useRef<any>(null);

  useEffect(() => {
    const container = chartContainerRef.current;
    if (!container) return;

    // 1. Initialize Chart
    const chart = createChart(container, {
      layout: {
        background: { type: ColorType.Solid, color: '#000000' },
        textColor: '#d1d4dc',
      },
      width: container.clientWidth,
      height: 400,
      grid: {
        vertLines: { color: '#1f2937' },
        horzLines: { color: '#1f2937' },
      },
    });

    // 2. Add candlestick series
    const candlestickSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#26a69a', downColor: '#ef5350',
      borderVisible: false,
      wickUpColor: '#26a69a', wickDownColor: '#ef5350',
    });

    // 3. Set Initial Data
    candlestickSeries.setData(data as any);
    seriesRef.current = candlestickSeries;    // Stores the series for updates

    // 4. Handle resizing of canvas chart element (debounce)
    let resizeTimer: ReturnType<typeof setTimeout>;

    const handleResize = () => {
      // Clear the previous timer every time the window moves
      clearTimeout(resizeTimer);

      resizeTimer = setTimeout(() => {
        if (container && chart) {
          chart.applyOptions({ width: container?.clientWidth });
        }
      }, 100);
    };

    window.addEventListener('resize', handleResize);

    // Initialize WS Connection to Express Server @ :3001
    const ws = new WebSocket(`ws://localhost:${PORT}`);

    ws.onopen = () => {
      if (ws.readyState === WebSocket.OPEN) {
        console.log(`Connected to stream. Subscribing to ${symbol}`);

        // Tell Express what symbol to watch
        ws.send(JSON.stringify({ action: 'subscribe', symbol }));

      }
    };

    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.type === 'TRADE' && seriesRef.current) {
        const trade = message.data;

        //Update the current candle with the latest price tick
        seriesRef.current.update({
          time: Math.floor(trade.timestamp / 1000) as Time,
          open: trade.price,
          hight: trade.price,
          low: trade.price,
          close: trade.price,
        });
      }
    };

    return () => {
      ws.close();
      clearTimeout(resizeTimer);
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };

  }, [data, symbol]);

  return <div ref={chartContainerRef} className="w-full h-90 md:h-100 relative"/>
}