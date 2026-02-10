import { Treemap, ResponsiveContainer, Tooltip } from "recharts";
import { useState, useEffect } from "react";
import { getMarketHeatmap } from "../lib/actions";
import { HeatmapData } from "@fin/types";

function HeatmapContent(props: any) {
  const { x, y, width, height, name, change } = props;

  // Determine box heat color based on percentage change
  const fill = change > 3 ? '#15803d' : change > 0 ? '#22c55e' : change < -3 ? '#b91c1c' : change < 0 ? '#ef4444' : '#404040';

  return (
    <g>
      <rect x={x} y={y} width={width} height={height} style={{ fill, stroke: '#09090b', strokeWidth: 2 }} />
      {width > 40 && height > 25 && (
        <text x={x + width / 2} y={y + height / 2} textAnchor="middle" fill="#fff" fontSize={12} fontWeight="bold">
          {name}
        </text>
      )}
    </g>
  );
}

export default function MarketHeatmap() {
  const [data, setData] = useState<HeatmapData[]>([]);
  const [metric, setMetric] = useState<'size' | 'marketCap'>('size');   // size = volume, marketCap = company value
  const [loading, setLoading] = useState<boolean>(true);

  async function fetchHeatmap() {
    try {
      setLoading(true);
      const heatmapData = await getMarketHeatmap();
      setData(heatmapData);
    } catch (error: any) {
      console.error('Heatmap Load Error: ' + error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHeatmap();
  }, []);

  if (loading) {
    return <div className="h-125 w-full bg-zinc-900 animate-pulse rounded-xl" />
  };

  return (
    <div className="w-full p-4 bg-zinc-950 rounded-xl border border-zinc-800">
      <h2 className="text-sm font-semibold mb-4 text-zinc-400 uppercase tracking-wider">Market Overview</h2>

      {/* Toggle UI */}
      <div className="flex bg-zinc-900 p-1 rounded-md border border-zinc-800">
        <button
          onClick={() => setMetric('size')}
          className={`px-3 py-1 text-[10px] uppercase font-bold rounded transition-all ${metric === 'size' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'
            }`}
        >
          Volume
        </button>
        <button
          onClick={() => setMetric('marketCap')}
          className={`px-3 py-1 text-[10px] uppercase font-bold rounded transition-all ${metric === 'marketCap' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'
            }`}
        >
          Market Cap
        </button>
      </div>

      <div className="w-full h-125">
        <ResponsiveContainer width='100%' height='100%'>
          <Treemap
            data={data}
            dataKey={metric}
            aspectRatio={4 / 3}
            content={<HeatmapContent />}
          >
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload?.length) {
                  const item = payload[0].payload;
                  return (
                    <div className="bg-zinc-900 border border-zinc-800 p-3 rounded-lg shadow-2xl">
                      <p className="text-white font-bold text-lg border-b border-zinc-800 pb-1 mb-1">{item.name}</p>
                      <p className={item.change >= 0 ? "text-green-500" : "text-red-500"}>
                        {item.change >= 0 ? '▲' : '▼'} {Math.abs(item.change).toFixed(2)}%
                      </p>
                      <p className="text-zinc-500 text-[10px] mt-1 italic">Vol: {item.size.toLocaleString()}</p>
                    </div>
                  );
                }
                return null;
              }}
            />
          </Treemap>
        </ResponsiveContainer>
      </div>
    </div>
  )
}