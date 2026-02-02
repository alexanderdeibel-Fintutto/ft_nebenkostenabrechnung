import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '../../utils';

export default function RenditeChartWidget({ scenarios, loading }) {
  const navigate = useNavigate();
  const [hoveredIndex, setHoveredIndex] = useState(null);

  if (loading) {
    return <div className="h-64 bg-gray-100 rounded-lg animate-pulse" />;
  }

  const chartData = scenarios
    .slice(0, 10)
    .map(s => ({
      id: s.id,
      name: s.title?.substring(0, 15) + (s.title?.length > 15 ? '...' : ''),
      fullName: s.title,
      brutto: s.results?.bruttoRendite_gesamt || 0,
      netto: s.results?.nettoRendite || 0
    }))
    .reverse();

  const getBarColor = (value) => {
    if (value >= 4) return '#10b981'; // green
    if (value >= 2.5) return '#f59e0b'; // yellow
    return '#ef4444'; // red
  };

  const handleBarClick = (data) => {
    if (data?.id) {
      navigate(createPageUrl('SavedScenarios') + `?view=${data.id}`);
    }
  };

  return (
    <div>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData} onClick={(e) => e?.activePayload?.[0] && handleBarClick(e.activePayload[0].payload)}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis 
            dataKey="name" 
            tick={{ fontSize: 11, fill: '#6b7280' }}
            angle={-45}
            textAnchor="end"
            height={80}
          />
          <YAxis 
            tick={{ fontSize: 11, fill: '#6b7280' }}
            label={{ value: 'Rendite (%)', angle: -90, position: 'insideLeft', fontSize: 12 }}
          />
          <Tooltip 
            content={({ active, payload }) => {
              if (!active || !payload?.[0]) return null;
              const data = payload[0].payload;
              return (
                <div className="bg-white p-3 rounded-lg shadow-lg border border-gray-200">
                  <p className="font-semibold text-gray-900 mb-2">{data.fullName}</p>
                  <p className="text-sm text-green-600">Brutto: {data.brutto.toFixed(2)}%</p>
                  <p className="text-sm text-blue-600">Netto: {data.netto.toFixed(2)}%</p>
                  <p className="text-xs text-gray-500 mt-2">Klicken für Details</p>
                </div>
              );
            }}
          />
          <Bar 
            dataKey="netto" 
            radius={[8, 8, 0, 0]}
            cursor="pointer"
            onMouseEnter={(_, index) => setHoveredIndex(index)}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            {chartData.map((entry, index) => (
              <Cell 
                key={`cell-${index}`}
                fill={getBarColor(entry.netto)}
                opacity={hoveredIndex === null || hoveredIndex === index ? 1 : 0.5}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      <div className="flex items-center justify-center gap-4 mt-4 text-xs">
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 bg-green-500 rounded" />
          <span className="text-gray-600">Sehr gut (≥4%)</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 bg-yellow-500 rounded" />
          <span className="text-gray-600">Gut (2.5-4%)</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 bg-red-500 rounded" />
          <span className="text-gray-600">Kritisch (&lt;2.5%)</span>
        </div>
      </div>
    </div>
  );
}