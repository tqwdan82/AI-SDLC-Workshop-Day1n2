import { NextRequest } from 'next/server';
import { forwardToBackend } from '@/lib/backend-proxy';

export async function GET(request: NextRequest) {
  const query = request.nextUrl.search || '';
  return forwardToBackend({ path: `/api/templates${query}` });
}

export async function POST(request: NextRequest) {
  return forwardToBackend({ path: '/api/templates', method: 'POST', request });
}
