import { NextRequest } from 'next/server';
import { forwardToBackend } from '@/lib/backend-proxy';

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  return forwardToBackend({ path: `/api/todos/${id}` });
}

export async function PUT(request: NextRequest, { params }: Params) {
  const { id } = await params;
  return forwardToBackend({ path: `/api/todos/${id}`, method: 'PUT', request });
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  return forwardToBackend({ path: `/api/todos/${id}`, method: 'DELETE' });
}
