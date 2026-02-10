'use server';

import { Candle, HeatmapData, AnalystRecommendation } from "@fin/types";

// NOTE: Frontend server actions talking to backend server: fast and secure

export async function getMarketHistory(symbol: string): Promise<Candle[]> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_SERVER_ROOT_URL!}/api/market/history/${symbol}`, {
      next: { revalidate: 60 }    // Cache for 60 seconds
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch market data for ${symbol}.`);
    }

    return await res.json();

  } catch (error: any) {
    console.error(`Error retrieving market data for ${symbol}: ${error}`);
    return [];
  }
}

export async function getMarketHeatmap(): Promise<HeatmapData[]> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_SERVER_ROOT_URL!}/api/market/heatmap`, {
      next: { revalidate: 300 }
    });

    if (!res.ok) {
      throw new Error('Failed to fetch heatmap data.');
    }

    return await res.json();

  } catch (error: any) {
    console.error('Error retrieving heatmap: ' + error);
    return [];
  }
}

export async function getAnalystRecommendations(symbol: string): Promise<AnalystRecommendation[]> {
 try {

   const res = await fetch(`${process.env.NEXT_PUBLIC_SERVER_ROOT_URL}/api/market/recommendations/${symbol}`, {
     next: { revalidate: 3600 }  // Recs are monthly - cache for 1 hour
    });
    
    if (!res.ok) {
      throw new Error(`Failed to fetch analyst recommendations for ${symbol}.`);
    }
    
    const recsData = await res.json();
    
    // Ensure recsData is a list, make a shallow copy, reverse copy, send
    return Array.isArray(recsData) ? [...recsData].reverse() : [];
  } catch (error: any) {
    console.error("Failed to fetch recommendations: " + error);
    return [];
  }


}