import React, { useState, useEffect } from 'react';
import { useParams, useLocation } from 'wouter';
import { SlideDeckEditorNew } from '@/components/slide-deck-editor-new';
import { useQuery } from '@tanstack/react-query';

export default function SlideDeckEditorPage() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const [error, setError] = useState<string | null>(null);

  console.log('🎯 SlideDeckEditorPage: Loading with ID:', id);

  const { data: caseStudy, isLoading, error: queryError } = useQuery({
    queryKey: ['/api/case-studies', id],
    enabled: !!id,
    retry: 3
  });

  useEffect(() => {
    if (queryError) {
      console.error('❌ Error loading case study:', queryError);
      setError(queryError instanceof Error ? queryError.message : 'Failed to load case study');
    }
  }, [queryError]);

  useEffect(() => {
    console.log('📊 Case study data:', caseStudy);
    console.log('🔄 Loading state:', isLoading);
    console.log('❌ Query error:', queryError);
  }, [caseStudy, isLoading, queryError]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-[#7e55d6]"></div>
          <p className="mt-4 text-gray-600">Loading slide editor...</p>
        </div>
      </div>
    );
  }

  if (error || queryError) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="text-red-600 text-2xl mb-4">⚠️ Error Loading Editor</div>
          <p className="text-gray-600 mb-4">
            {error || (queryError instanceof Error ? queryError.message : 'Unknown error')}
          </p>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!caseStudy) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="text-yellow-600 text-2xl mb-4">⚠️ No Case Study Found</div>
          <p className="text-gray-600 mb-4">
            The case study with ID "{id}" could not be found.
          </p>
          <button 
            onClick={() => setLocation('/')}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  console.log('✅ Rendering SlideDeckEditorNew with case study:', caseStudy);

  return (
    <SlideDeckEditorNew
      caseStudyId={(caseStudy as any).id}
    />
  );
}