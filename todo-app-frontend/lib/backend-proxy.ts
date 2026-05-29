import { NextRequest, NextResponse } from 'next/server';

const BACKEND_BASE = process.env.TODO_BACKEND_URL || 'http://localhost:3001';

type ForwardOptions = {
  path: string;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  request?: NextRequest;
  body?: unknown;
};

export async function forwardToBackend(options: ForwardOptions): Promise<NextResponse> {
  const method = options.method || 'GET';
  const url = `${BACKEND_BASE}${options.path}`;

  let payload: string | undefined;
  if (options.body !== undefined) {
    payload = JSON.stringify(options.body);
  } else if (options.request && method !== 'GET') {
    const text = await options.request.text();
    payload = text || undefined;
  }

  const response = await fetch(url, {
    method,
    headers: {
      'Content-Type': 'application/json'
    },
    body: payload,
    cache: 'no-store'
  });

  const text = await response.text();
  return new NextResponse(text, {
    status: response.status,
    headers: {
      'Content-Type': response.headers.get('content-type') || 'application/json'
    }
  });
}
