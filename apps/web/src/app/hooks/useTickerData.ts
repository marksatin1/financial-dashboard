'use client';

import { useState, useEffect } from "react";
import { Aggregate } from "@fin/types";
import 'dotenv/config';

export function useTickerData(symbols: string[]) {
  const [tickerData, setTickerData] = useState<Record<string, Aggregate>>({});

  useEffect(() => {
    const ws = new WebSocket(`ws://localhost:${process.env.NEXT_PUBLIC_WS_PORT}`);

    ws.onopen = () => {
      console.log('Ticker Stream Connected.');

      symbols.forEach((symbol) => {
        ws.send(JSON.stringify({ action: 'subscribe', symbol }));
      });
    };

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.type === 'UPDATE') {
        const aggregate: Aggregate = msg.data;

        // Update only the price for the specific symbol that just ticked
        setTickerData((prev) => ({
          ...prev,
          [aggregate.symbol]: aggregate,
        }));
      }
    };

    ws.onerror = (error: any) => {
      console.error('Ticker WebSocket Error: ' + error);
    };

    return () => {
      ws.close();
    };
  }, [symbols.join(',')]);

  return tickerData;
}