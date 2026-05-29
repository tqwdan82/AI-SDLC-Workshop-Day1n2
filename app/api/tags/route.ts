import { NextRequest } from 'next/server';
import { forwardToBackend } from '@/lib/backend-proxy';

export async function GET() {
  return forwardToBackend({ path: '/api/tags' });
}

export async function POST(request: NextRequest) {
  return forwardToBackend({ path: '/api/tags', method: 'POST', request });
}
