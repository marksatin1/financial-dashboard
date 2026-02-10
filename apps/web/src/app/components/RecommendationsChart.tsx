'use client';

import { useState, useEffect } from "react";
import { AnalystRecommendation } from "@fin/types";
import { getAnalystRecommendations } from "../lib/actions";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";

export default function RecommendationsChart({ symbol }: { symbol: string }) {
  const [data, setData] = useState<AnalystRecommendation[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  async function fetchRecommendations() {
    try {
      setLoading(true);
      const recs = await getAnalystRecommendations(symbol);
      setData(recs);
    } catch (error) {
      console.error('Error loading Analyst Recommendations: ' + error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchRecommendations();
  }, [symbol]);

  if (loading) return <div className="h-64 w-full bg-zinc-900 animate-pulse rounded-xl" />;
  if (data.length === 0) return <div className="text-zinc-500 text-sm p-4">No analyst data available for {symbol}</div>;

  return (
    <div className="p-6 bg-zinc-950 rounded-xl border border-zinc-800">
      <h3 className="text-white font-bold mb-4 text-sm uppercase tracking-wider">Analyst Consensus</h3>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            {/* period is "YYYY-MM-DD", we'll just show "MM/YY" */}
            <XAxis
              dataKey="period"
              stroke="#52525b"
              fontSize={10}
              tickFormatter={(date) => date.substring(5, 7) + '/' + date.substring(2, 4)}
            />
            <YAxis hide />
            <Tooltip
              contentStyle={{ backgroundColor: '#09090b', border: '1px solid #27272a', borderRadius: '8px' }}
              itemStyle={{ fontSize: '12px' }}
              cursor={false}
            />
            <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />

            {/* Stacked Bars with Professional colors */}
            <Bar dataKey="strongBuy" name="Strong Buy" stackId="a" fill="#15803d" />
            <Bar dataKey="buy" name="Buy" stackId="a" fill="#22c55e" />
            <Bar dataKey="hold" name="Hold" stackId="a" fill="#71717a" />
            <Bar dataKey="sell" name="Sell" stackId="a" fill="#ef4444" />
            <Bar dataKey="strongSell" name="Strong Sell" stackId="a" fill="#b91c1c" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}