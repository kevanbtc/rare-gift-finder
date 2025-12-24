'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface PricePoint {
  price: number;
  timestamp: Date | string;
}

export function PriceHistoryChart({ data }: { data: PricePoint[] }) {
  if (!data || data.length === 0) {
    return (
      <div className="h-64 w-full flex items-center justify-center text-gray-500 font-mono text-sm">
        NO_HISTORY_DATA_AVAILABLE
      </div>
    );
  }

  const formattedData = data.map(d => ({
    price: d.price,
    date: new Date(d.timestamp).toLocaleDateString()
  }));

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={formattedData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis 
            dataKey="date" 
            stroke="#9CA3AF" 
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis 
            stroke="#9CA3AF" 
            fontSize={12}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => `$${value}`}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '0.5rem' }}
            itemStyle={{ color: '#4ADE80' }}
            labelStyle={{ color: '#9CA3AF' }}
            formatter={(value: number | undefined) => [`$${value ?? 0}`, 'Price']}
          />
          <Line 
            type="monotone" 
            dataKey="price" 
            stroke="#4ADE80" 
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 6, fill: '#4ADE80' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
