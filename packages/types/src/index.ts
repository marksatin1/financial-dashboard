// Matches TradingView Lightweight Charts CandlestickData interface
export interface Candle {
  time: string | number;   // YYYY-MM-DD (string) or UTCTimestamp (number)
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;    // for volume histograms
}

export interface Aggregate {
  symbol: string;     // Ticker symbol (e.g., 'AAPL')
  open: number;       // Open price
  high: number;       // High price
  low: number;       // Low price
  close: number;       // Close price (Use this as your "current" price)
  volume: number;       // Volume during the period
  start: number;       // Start timestamp of the aggregate window (Unix MS)
}

// Real-time trade data
// The tick that is streamed over WebSockets
export interface Trade {
  symbol: string;
  price: number;
  size: number;
  timestamp: number;    // Unix timestamp in ms
  side: 'buy' | 'sell' | 'unknown';
}

// Market Ticker Summary
// Ideal for Watchlists or Sidebars
export interface Ticker {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  lastUpdated: number;
}

export interface HeatmapData {
  name: string;      // Ticker symbol (e.g., "AAPL")
  size: number;      // Market Volume (determines box size)
  change: number;    // 24h Percentage Change (determines box color)
  [key: string]: string | number | boolean | undefined;    // This index signature satisfies Recharts' TreemapDataType
}

export interface AnalystRecommendation {
  symbol: string;      // The ticker (e.g., "AAPL")
  period: string;      // Date of report (e.g., "2026-02-01")
  strongBuy: number;   // Number of "Strong Buy" ratings
  buy: number;         // Number of "Buy" ratings
  hold: number;        // Number of "Hold" ratings
  sell: number;        // Number of "Sell" ratings
  strongSell: number;  // Number of "Strong Sell" ratings
}

// WebSocket Message Wrapper
// Helps frontend identify what kind of data is arriving
export interface ServerMessage {
  type: 'TRADE' | 'CANDLE_UPDATE' | 'TICKER';
  data: Trade | Candle | Ticker;
}