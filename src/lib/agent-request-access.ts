const localHosts = new Set(['localhost', '127.0.0.1', '[::1]', '::1']);

export function isHostedLiveLab() {
  return process.env.NEXT_PUBLIC_MASHI_DEMO_VARIANT === 'live-lab';
}

export function isAgentRequestAllowed(request: Request) {
  const url = new URL(request.url);
  const host = request.headers.get('host')?.toLowerCase().replace(/:\d+$/, '');

  if (process.env.NODE_ENV !== 'production') return localHosts.has(host ?? '');
  if (!isHostedLiveLab() || url.protocol !== 'https:' || !host) return false;

  const origin = request.headers.get('origin');
  if (origin) {
    try {
      const parsedOrigin = new URL(origin);
      return parsedOrigin.protocol === 'https:' && parsedOrigin.hostname.toLowerCase() === host;
    } catch {
      return false;
    }
  }

  return request.method === 'GET' && request.headers.get('sec-fetch-site') === 'same-origin';
}
