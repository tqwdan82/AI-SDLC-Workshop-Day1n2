import { NextRequest } from 'next/server';
import { forwardToBackend } from '@/lib/backend-proxy';

export async function GET(request: NextRequest) {
  const query = request.nextUrl.search || '';
  return forwardToBackend({ path: `/api/todos${query}` });
}

export async function POST(request: NextRequest) {
  return forwardToBackend({ path: '/api/todos', method: 'POST', request });
}
