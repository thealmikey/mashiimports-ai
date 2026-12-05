import { redirect } from 'next/navigation';

export default function DemoStationLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  if (process.env.NEXT_PUBLIC_MASHI_DEMO_VARIANT === 'live-lab') redirect('/lab');
  return children;
}
