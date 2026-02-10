import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { marketRouter } from './routes/market.js';
import { WebSocketServer } from 'ws';
import { websocketClient } from '@massive.com/client-js';
import { Aggregate } from '@fin/types';
import { createServer } from 'http';

// Create Server
const app = express();
const PORT = process.env.PORT || 3001;

// Configure Middleware
app.use(cors({
  origin: 'http://localhost:3000',    // Only allow your Next.js app
  methods: ['GET', 'POST'],
}));

app.use(express.json());

// Mount Routes
app.use('/api/market', marketRouter);

// NOTE: Express app is collection of middleware & functions - it is not a
// running network Server. It is a request handler that needs a host.

// Create the combined server for HTTP & WebSocket requests (2 diff protocols on same server)
const server = createServer(app);

// Initialize WebSocket Servers
const wss = new WebSocketServer({ server });
const massiveWS = websocketClient(process.env.MASSIVE_API_KEY!, 'wss://delayed.massive.com').stocks();

// Track Massive API connection status
let isMassiveAutheticated = false;
const subQueue: string[] = [];

// WebSocket Communication w/ frontend
wss.on('connection', ws => {
  console.log("Frontend Client connected to WebSocket live stream.");

  // Use Massive client to subscribe to actual trade feed for that symbol
  ws.on('message', message => {
    try {
      const { action, symbol } = JSON.parse(message.toString());

      if (action === 'subscribe') {
        const subscriptionMsg = JSON.stringify({ action: 'subscribe', params: `A.${symbol}` });

        if (massiveWS.readyState === 1 && isMassiveAutheticated) {
          massiveWS.send(subscriptionMsg);
          console.log(`Subscribed instantly to Massive API for A.${symbol}.`);
        } else {
          console.log(`⏳ Massive API not authenticated yet. Queuing sub for ${symbol}...`);
          subQueue.push(symbol);
        };
      }
    } catch (error: any) {
      console.error('Invalid WebSocket Message from Frontend: ' + error);
    }
  });
});

// Broadcast Massive Data to Frontend
massiveWS.onmessage = (event: any) => {
  if (!event) return;

  const rawData = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
  const messages = Array.isArray(rawData) ? rawData : [rawData];

  try {
    messages.forEach((msg: any) => {
      // ev = Event Type
      if (msg.ev === 'status') {
        console.log(`📡 STATUS: ${msg.message} - (${msg.status})`);

        if (msg.status === 'auth_success') {
          console.log('🔓 Massive Authenticated. Processing queued subscriptions...');
          isMassiveAutheticated = true;

          // Now that we are authed, send all subscriptions that were waiting
          while (subQueue.length > 0) {
            const symbol = subQueue.shift();
            massiveWS.send(JSON.stringify({ action: 'subscribe', params: `A.${symbol}` }));
            console.log(`✅ Queued subscription sent for A.${symbol}.`);
          }
        }

        if (msg.status === 'auth_failed' || msg.status === 'error') {
          console.error("Auth Error: " + msg.message);
        }

        // Don't process status as an aggregate
        return;
      }

      // A = Aggregate Second, AM = Aggregate Minute
      if (msg.ev === 'A' || msg.ev === 'AM') {
        console.log(`🔥 AGGREGATE RECEIVED: ${msg.sym} @ ${msg.c}`);

        const aggregate: Aggregate = {
          symbol: msg.sym,
          close: msg.c,
          open: msg.o,
          high: msg.h,
          low: msg.l,
          volume: msg.v,
          start: msg.s  // starting timestamp
        };

        // Send to all browser clients connected to Express server
        wss.clients.forEach(client => {
          if (client.readyState === 1) {
            client.send(JSON.stringify({ type: 'UPDATE', data: aggregate }));
          }
        });
      }
    });
  } catch (error: any) {
    console.error('Error parsing Massive WebSocket messages: ' + error);
  }
};

// Global Error Handler
app.use((error: any, req: Request, res: Response, next: NextFunction) => {
  console.error('Unhandled Error: ' + error);
  res.status(500).json({ error: 'Internal Server Error: ' + error });
});

// Start Unified Server:
// HTTP: Historical data @ :3001/api/market
// WS: Streamed data @ :3001
server.listen(PORT, () => {
  console.log(`Financial Server running at http://localhost:${PORT}`)
});