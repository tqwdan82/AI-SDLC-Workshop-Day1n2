import { NextRequest } from 'next/server';
import { forwardToBackend } from '@/lib/backend-proxy';

type Params = { params: Promise<{ id: string }> };

export async function PUT(request: NextRequest, { params }: Params) {
  const { id } = await params;
  return forwardToBackend({ path: `/api/subtasks/${id}`, method: 'PUT', request });
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  return forwardToBackend({ path: `/api/subtasks/${id}`, method: 'DELETE' });
}
