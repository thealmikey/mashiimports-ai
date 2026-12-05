'use client';

import "./globals.css";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppProvider } from "@/context/AppContext";
import { Navigation } from "@/components/Navigation";
import { ClientErrorBoundary, HydrationLogger } from "@/components/ClientErrorBoundary";

export default function RootLayout({ children }: React.PropsWithChildren) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.__MASHI_IMPORTS_DEBUG__ = {
                startTime: performance.now(),
                resources: { css: 0, js: 0 },
                errors: []
              };
              window.addEventListener('error', (e) => {
                window.__MASHI_IMPORTS_DEBUG__.errors.push({ type: 'error', message: e.message, filename: e.filename, lineno: e.lineno, colno: e.colno });
                console.error('[GlobalError]', e.message, e.filename, e.lineno);
              });
              window.addEventListener('unhandledrejection', (e) => {
                window.__MASHI_IMPORTS_DEBUG__.errors.push({ type: 'unhandledrejection', reason: String(e.reason) });
                console.error('[GlobalError] Unhandled rejection:', e.reason);
              });
            `
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <ClientErrorBoundary>
          <HydrationLogger />
          <TooltipProvider>
            <AppProvider>
              <Navigation />
              <main className="flex-1 pt-16 pb-8">
                {children}
              </main>
            </AppProvider>
          </TooltipProvider>
        </ClientErrorBoundary>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                const debug = window.__MASHI_IMPORTS_DEBUG__;
                const cssLinks = document.querySelectorAll('link[rel="stylesheet"]');
                const jsScripts = document.querySelectorAll('script[src]');
                debug.resources.css = cssLinks.length;
                debug.resources.js = jsScripts.length;
                debug.hydrationTime = performance.now() - debug.startTime;
                console.log('[MashiImports] Page loaded:', {
                  cssCount: debug.resources.css,
                  jsCount: debug.resources.js,
                  hydrationTimeMs: debug.hydrationTime.toFixed(2),
                  errors: debug.errors
                });
                if (debug.errors.length > 0) {
                  console.error('[MashiImports] Errors detected:', debug.errors);
                }
              })();
            `
          }}
        />
      </body>
    </html>
  );
}
