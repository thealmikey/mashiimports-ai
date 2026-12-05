import { redirect } from 'next/navigation';

export default function AgentLabLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  if (process.env.NEXT_PUBLIC_MASHI_DEMO_VARIANT === 'saved-examples') redirect('/demo-station');
  return children;
}
