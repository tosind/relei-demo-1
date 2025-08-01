import React from 'react';
import { UntitledDemo } from '@/components/ui/untitled-demo';

export default function UntitledDemoPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-8">
        <div className="bg-white rounded-lg shadow-sm">
          <div className="px-6 py-4 border-b border-gray-200">
            <h1 className="text-2xl font-bold text-gray-900">Untitled UI Components Demo</h1>
            <p className="text-gray-600 mt-2">
              Showcasing Untitled UI button components with different colors, sizes, and variants
            </p>
          </div>
          <UntitledDemo />
        </div>
      </div>
    </div>
  );
} 