import React from 'react';
import PropertyManager from '../components/properties/PropertyManager';

export default function Properties() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-orange-50/30 p-6">
      <div className="max-w-6xl mx-auto">
        <PropertyManager />
      </div>
    </div>
  );
}