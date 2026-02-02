import React from 'react';
import { Link } from 'react-router-dom';
import { File, Calculator, TrendingUp, ArrowRight } from 'lucide-react';
import { createPageUrl } from '../../utils';

const iconMap = {
  File,
  Calculator,
  TrendingUp
};

export default function ToolRelatedTools({ tools }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h3 className="font-semibold text-gray-800 mb-4">Weitere Rechner für dich</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {tools.map(tool => {
          const IconComponent = iconMap[tool.icon] || Calculator;
          
          return (
            <div 
              key={tool.id}
              className="border border-gray-200 rounded-lg p-4 hover:border-indigo-300 hover:shadow-sm transition-all cursor-pointer group"
            >
              <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center mb-3 group-hover:bg-indigo-200 transition-colors">
                <IconComponent className="w-5 h-5 text-indigo-600" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-1">{tool.name}</h4>
              <p className="text-sm text-gray-600 mb-3">{tool.description}</p>
              <span className="text-indigo-600 text-sm font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
                Jetzt starten <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}