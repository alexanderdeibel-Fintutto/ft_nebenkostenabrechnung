import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const data = [
  { month: 'Jan', costs: 4200 },
  { month: 'Feb', costs: 4500 },
  { month: 'Mär', costs: 4100 },
  { month: 'Apr', costs: 4800 },
  { month: 'Mai', costs: 5200 },
  { month: 'Jun', costs: 4900 }
];

export default function CostsChart() {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis dataKey="month" stroke="#9ca3af" style={{ fontSize: 12 }} />
        <YAxis stroke="#9ca3af" style={{ fontSize: 12 }} />
        <Tooltip
          contentStyle={{
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            border: 'none',
            borderRadius: '8px'
          }}
        />
        <Line
          type="monotone"
          dataKey="costs"
          stroke="#a855f7"
          strokeWidth={2}
          dot={false}
          isAnimationActive
        />
      </LineChart>
    </ResponsiveContainer>
  );
}