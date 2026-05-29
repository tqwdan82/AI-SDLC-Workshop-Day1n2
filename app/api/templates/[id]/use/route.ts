import { NextRequest } from 'next/server';
import { forwardToBackend } from '@/lib/backend-proxy';

type Params = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, { params }: Params) {
  const { id } = await params;
  return forwardToBackend({ path: `/api/templates/${id}/use`, method: 'POST', request });
}
