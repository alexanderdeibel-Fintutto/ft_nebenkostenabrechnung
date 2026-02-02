import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { motion } from 'framer-motion';

export default function TrendAnalysisWidget() {
  const [trends, setTrends] = useState([
    { region: 'Berlin', rent: 15.2, price: -2.1, trend: 'up' },
    { region: 'München', rent: 8.5, price: 3.2, trend: 'up' },
    { region: 'Hamburg', rent: -1.2, price: 5.1, trend: 'down' },
    { region: 'Köln', rent: 12.3, price: 1.5, trend: 'up' }
  ]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
      <Card className="glass">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            📊 Markttrends
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {trends.map((item) => (
              <div key={item.region} className="flex items-center justify-between p-2 hover:bg-purple-50 rounded">
                <div>
                  <p className="font-medium text-gray-900">{item.region}</p>
                  <p className="text-xs text-gray-600">Mieten: {item.rent > 0 ? '+' : ''}{item.rent}%</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-gray-900">{item.price > 0 ? '+' : ''}{item.price}%</span>
                  {item.trend === 'up' ? (
                    <TrendingUp className="w-4 h-4 text-green-600" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-red-600" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}