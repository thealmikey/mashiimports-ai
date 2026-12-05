import type { Metadata } from "next";
import "./globals.css";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppProvider } from "@/context/AppContext";
import { Navigation } from "@/components/Navigation";

export const metadata: Metadata = {
  title: "MashiImports AI – Agentic Procurement Intelligence Workspace",
  description: "AI-powered import/export procurement agent with learning environment for agentic workflows",
};

export default function RootLayout({ children }: React.PropsWithChildren) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <TooltipProvider>
          <AppProvider>
            <Navigation />
            <main className="flex-1 pt-16 pb-8">
              {children}
            </main>
          </AppProvider>
        </TooltipProvider>
      </body>
    </html>
  );
}
