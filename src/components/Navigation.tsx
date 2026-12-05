'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Sun, Moon, Menu, X, Shield } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export function Navigation() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const deploymentVariant = process.env.NEXT_PUBLIC_MASHI_DEMO_VARIANT;
  const navigation = [
    { name: 'Home', href: '/' },
    ...(deploymentVariant === 'saved-examples' ? [{ name: 'Saved examples', href: '/demo-station' }] : []),
    ...(deploymentVariant === 'live-lab' ? [{ name: 'Live lab', href: '/lab' }] : []),
    ...(deploymentVariant ? [] : [{ name: 'Saved examples', href: '/demo-station' }, { name: 'Live lab', href: '/lab' }]),
    { name: 'Course path', href: '/learning' },
  ];

  return (
      <header className="fixed top-0 left-0 right-0 z-50 h-16 bg-white/95 dark:bg-navy-950/95 backdrop-blur-sm border-b border-gray-200 dark:border-navy-700">
        <div className="mx-auto flex h-full min-w-0 max-w-7xl items-center justify-between gap-2 px-3 sm:px-4">
          <div className="flex items-center gap-8">
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMobileMenuOpen(true)} aria-label="Open navigation menu">
              <Menu className="h-5 w-5" />
            </Button>
            
            <Link href="/" className="flex items-center gap-2 font-semibold text-lg text-navy-900 dark:text-white">
              <Shield className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              <span className="hidden sm:block">MashiImports AI</span>
            </Link>
            
            <nav className="hidden lg:flex items-center gap-1">
              {navigation.map((item) => {
                const isActive = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
                return (
                  <Link key={item.name} href={item.href} className={cn(
                    'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    isActive ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-navy-800 dark:hover:text-white'
                  )}>{item.name}</Link>
                );
              })}
            </nav>
          </div>
          
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle theme" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white">
              {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </Button>
          </div>
        </div>
        
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-40 overflow-y-auto bg-white dark:bg-navy-950 px-4 py-6">
            <div className="flex justify-end mb-6">
              <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(false)} aria-label="Close navigation menu">
                <X className="h-6 w-6" />
              </Button>
            </div>
            <nav className="flex flex-col gap-2">
              {navigation.map((item) => {
                const isActive = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      'flex items-center gap-3 px-3 py-3 rounded-lg text-base font-medium',
                      isActive
                        ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                        : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-navy-800'
                    )}
                  >
                    {item.name}
                  </Link>
                );
              })}
            </nav>
          </div>
        )}
      </header>
  );
}
