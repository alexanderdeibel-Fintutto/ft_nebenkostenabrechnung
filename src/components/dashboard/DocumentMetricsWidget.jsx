import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { FileText } from 'lucide-react';

const COLORS = ['#8B5CF6', '#F97316', '#06B6D4', '#10B981', '#F59E0B', '#EF4444'];
const DOCUMENT_TYPES = {
  lease_contract: 'Mietverträge',
  inspection_report: 'Inspektionsberichte',
  maintenance_log: 'Wartungslogs',
  certificate: 'Zertifikate',
  invoice: 'Rechnungen',
  insurance: 'Versicherungen',
  permit: 'Genehmigungen',
  other: 'Sonstige'
};

export default function DocumentMetricsWidget() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    loadMetrics();
  }, []);

  const loadMetrics = async () => {
    try {
      const docs = await base44.entities.PropertyDocument.list();
      
      const counts = {};
      Object.keys(DOCUMENT_TYPES).forEach(type => {
        counts[type] = 0;
      });

      docs.forEach(doc => {
        if (counts.hasOwnProperty(doc.document_type)) {
          counts[doc.document_type]++;
        } else {
          counts.other = (counts.other || 0) + 1;
        }
      });

      const chartData = Object.entries(counts)
        .filter(([_, count]) => count > 0)
        .map(([type, count]) => ({
          name: DOCUMENT_TYPES[type] || type,
          value: count
        }));

      setData(chartData);
      setTotal(docs.length);
    } catch (error) {
      console.error('Error loading metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Card><CardContent className="py-6 text-center text-gray-500 text-sm">Wird geladen...</CardContent></Card>;
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Dokumente nach Typ
          </CardTitle>
          <span className="text-2xl font-bold text-purple-600">{total}</span>
        </div>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <div className="text-center text-gray-500 text-sm py-8">Keine Dokumente vorhanden</div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `${value} Dokumente`} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}