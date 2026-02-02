import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Activity, Zap, Clock, Database } from 'lucide-react';

export default function PerformanceMonitor() {
  const [metrics, setMetrics] = useState({
    fps: 0,
    memory: 0,
    loadTime: 0,
    cacheHits: 0
  });

  useEffect(() => {
    // FPS monitoring
    let frameCount = 0;
    let lastTime = performance.now();

    const measureFPS = () => {
      frameCount++;
      const currentTime = performance.now();
      
      if (currentTime >= lastTime + 1000) {
        setMetrics(prev => ({ ...prev, fps: frameCount }));
        frameCount = 0;
        lastTime = currentTime;
      }
      
      requestAnimationFrame(measureFPS);
    };
    
    measureFPS();

    // Memory monitoring
    if (performance.memory) {
      const memoryInterval = setInterval(() => {
        const memoryMB = (performance.memory.usedJSHeapSize / 1024 / 1024).toFixed(2);
        setMetrics(prev => ({ ...prev, memory: memoryMB }));
      }, 2000);
      
      return () => clearInterval(memoryInterval);
    }

    // Load time
    if (performance.timing) {
      const loadTime = performance.timing.loadEventEnd - performance.timing.navigationStart;
      setMetrics(prev => ({ ...prev, loadTime: (loadTime / 1000).toFixed(2) }));
    }
  }, []);

  return (
    <Card className="border-purple-200">
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Activity className="h-4 w-4" />
          Performance Monitor
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-green-600" />
            <span className="text-xs text-gray-600">FPS</span>
          </div>
          <Badge className={metrics.fps > 50 ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
            {metrics.fps}
          </Badge>
        </div>

        {metrics.memory > 0 && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4 text-blue-600" />
              <span className="text-xs text-gray-600">Memory</span>
            </div>
            <Badge className="bg-blue-100 text-blue-800">
              {metrics.memory} MB
            </Badge>
          </div>
        )}

        {metrics.loadTime > 0 && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-orange-600" />
              <span className="text-xs text-gray-600">Load Time</span>
            </div>
            <Badge className="bg-orange-100 text-orange-800">
              {metrics.loadTime}s
            </Badge>
          </div>
        )}
      </CardContent>
    </Card>
  );
}