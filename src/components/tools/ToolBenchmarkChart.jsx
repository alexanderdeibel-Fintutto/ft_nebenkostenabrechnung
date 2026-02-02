import React from 'react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, LabelList } from 'recharts';

export default function ToolBenchmarkChart({ results, benchmarks, color }) {
  const data = [
    {
      name: 'Deine Brutto-Rendite',
      value: results.bruttoRendite_gesamt,
      isUser: true
    },
    {
      name: benchmarks.bruttoRendite.label,
      value: benchmarks.bruttoRendite.value,
      isUser: false
    },
    {
      name: 'Deine Netto-Rendite',
      value: results.nettoRendite,
      isUser: true
    },
    {
      name: benchmarks.nettoRendite.label,
      value: benchmarks.nettoRendite.value,
      isUser: false
    },
    {
      name: benchmarks.tagesgeld.label,
      value: benchmarks.tagesgeld.value,
      isUser: false
    },
    {
      name: benchmarks.etf.label,
      value: benchmarks.etf.value,
      isUser: false
    }
  ];

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h3 className="font-semibold text-gray-800 mb-6">Rendite-Vergleich</h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 0, right: 60, left: 0, bottom: 0 }}
          >
            <XAxis type="number" domain={[0, 'auto']} hide />
            <YAxis 
              type="category" 
              dataKey="name" 
              width={140}
              tick={{ fontSize: 12, fill: '#6B7280' }}
              axisLine={false}
              tickLine={false}
            />
            <Bar 
              dataKey="value" 
              radius={[0, 4, 4, 0]}
              barSize={24}
            >
              {data.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={entry.isUser ? color : '#E5E7EB'} 
                />
              ))}
              <LabelList 
                dataKey="value" 
                position="right" 
                formatter={(v) => `${v.toFixed(1)}%`}
                style={{ fontSize: 12, fontWeight: 600, fill: '#374151' }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}