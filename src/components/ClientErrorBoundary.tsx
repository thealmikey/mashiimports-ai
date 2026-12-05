'use client';

import { useEffect, useState } from 'react';

export function ClientErrorBoundary({ children }: { children: React.ReactNode }) {
  const [hasError, setHasError] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      console.error('[ClientErrorBoundary] Window error:', event.error || event.message);
      setHasError(true);
      setError(event.error || new Error(event.message));
    };

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      console.error('[ClientErrorBoundary] Unhandled rejection:', event.reason);
      setHasError(true);
      setError(event.reason instanceof Error ? event.reason : new Error(String(event.reason)));
    };

    window.addEventListener('error', handleError);
    window.addEventListener('unhandledrejection', handleUnhandledRejection);

    return () => {
      window.removeEventListener('error', handleError);
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, []);

  if (hasError && error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-background">
        <div className="max-w-2xl rounded-lg border border-destructive bg-destructive/10 p-6 text-center">
          <h2 className="text-xl font-semibold text-destructive mb-2">Client-side Error Detected</h2>
          <pre className="text-left text-sm text-destructive/80 overflow-auto max-h-64 p-4 bg-background rounded">
            {error.message}
            {error.stack && '\n\n' + error.stack}
          </pre>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 rounded bg-primary text-primary-foreground hover:bg-primary/90"
          >
            Reload Page
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

export function HydrationLogger() {
  useEffect(() => {
    console.log('[HydrationLogger] Client-side hydration started');
    const startTime = performance.now();
    
    const checkResources = () => {
      const cssLinks = document.querySelectorAll('link[rel="stylesheet"]');
      const jsScripts = document.querySelectorAll('script[src]');
      
      console.log('[HydrationLogger] CSS links found:', cssLinks.length);
      console.log('[HydrationLogger] JS scripts found:', jsScripts.length);
      
      cssLinks.forEach((link, i) => {
        const href = link.getAttribute('href');
        console.log(`[HydrationLogger] CSS ${i}:`, href);
      });
      
      jsScripts.forEach((script, i) => {
        const src = script.getAttribute('src');
        console.log(`[HydrationLogger] JS ${i}:`, src);
      });
      
      const elapsed = performance.now() - startTime;
      console.log(`[HydrationLogger] Resource check completed in ${elapsed.toFixed(2)}ms`);
    };
    
    if (document.readyState === 'complete') {
      checkResources();
    } else {
      window.addEventListener('load', checkResources);
    }
    
    return () => {
      console.log('[HydrationLogger] Cleanup');
    };
  }, []);
  
  return null;
}