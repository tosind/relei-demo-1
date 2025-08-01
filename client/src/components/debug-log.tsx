import { useEffect } from 'react';

export function DebugLog({ label, data }: { label: string; data: any }) {
  useEffect(() => {
    console.log(`🐛 DEBUG [${label}]:`, data);
  }, [label, data]);
  
  return null;
}