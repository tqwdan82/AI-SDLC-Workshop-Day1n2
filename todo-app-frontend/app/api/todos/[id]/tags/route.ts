import { NextRequest } from 'next/server';
import { forwardToBackend } from '@/lib/backend-proxy';

type Params = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, { params }: Params) {
  const { id } = await params;
  return forwardToBackend({ path: `/api/todos/${id}/tags`, method: 'POST', request });
}

export async function DELETE(request: NextRequest, { params }: Params) {
  const { id } = await params;
  return forwardToBackend({ path: `/api/todos/${id}/tags`, method: 'DELETE', request });
}
