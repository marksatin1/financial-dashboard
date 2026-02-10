import { Router, Request, Response } from "express";
import { Candle } from "@fin/types";
import { GetStocksAggregatesSortEnum, GetStocksAggregatesTimespanEnum, restClient } from "@massive.com/client-js";
import 'dotenv/config';

// Scaffolding to use a module.exports package with ESM
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const finnhub = require('finnhub');

export const marketRouter = Router();

const massiveRestApi = restClient(process.env.MASSIVE_API_KEY!);
const finnhubRestApi = new finnhub.DefaultApi(process.env.FINNHUB_API_KEY!);

marketRouter.get('/history/:symbol', async (req: Request, res: Response) => {
  const { symbol } = req.params;

  if (typeof symbol !== 'string' || symbol.trim().length === 0) {
    return res.status(400).json({ error: 'Invalid symbol provided.' });
  }

  try {
    const response = await massiveRestApi.getStocksAggregates({
      stocksTicker: symbol,
      multiplier: 1,
      timespan: GetStocksAggregatesTimespanEnum.Day,
      from: '2021-01-01',
      to: new Date().toISOString().split('T')[0],
      adjusted: true,
      sort: GetStocksAggregatesSortEnum.Asc,
    });

    if (!response.results || response.results.length === 0) {
      return res.status(404).json({ error: 'Market data not found.' });
    }

    const candles: Candle[] = response.results.map((bar: any) => ({
      time: bar.t / 1000,   // convert ms to seconds
      open: bar.o,
      high: bar.h,
      low: bar.l,
      close: bar.c,
      volume: bar.v,
    }));

    res.json(candles);

  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch market data from Massive API.' });
  }
});

marketRouter.get('/heatmap', async (req: Request, res: Response) => {
  try {
    const response = await massiveRestApi.getStocksSnapshotTickers({
      tickers: [],
    });

    if (response.tickers && response.tickers?.length > 0) {
      const data = response.tickers
        .filter((t: any) => t.market_cap === undefined || t.market_cap > 0)
        .map((t: any) => ({
          name: t.ticker,
          size: t.day?.v || 0,
          marketCap: t.market_cap || 1,
          change: t.todaysChangePerc || 0,
        }))
        .sort((a, b) => b.size - a.size)    // Sort by volume: biggest boxes first
        .slice(0, 100);     // Limit to top 100 results

      return res.json(data);
    }
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch Massive API snapshots.' });
  }
});

marketRouter.get('/recommendations/:symbol', async (req: Request, res: Response) => {
  const { symbol } = req.params

  if (typeof symbol !== 'string' || symbol.trim().length === 0) {
    return res.status(400).json({ error: 'Invalid symbol provided.' });
  }

  // Finnhub uses Callback Pattern rather than Promises
  // Try-Catch not needed bc it can't look inside the finnhubRestApi call
  finnhubRestApi.recommendationTrends(symbol, (error: any, data: any, response: any) => {
    if (error) {
      console.error('Finnhub Error: ' + error);
      return res.status(500).json({ error: `Failed to fetch recommendations for ${symbol}.` });
    }

    res.json(data);
  });
});