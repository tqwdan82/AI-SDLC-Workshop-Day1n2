import { forwardToBackend } from '@/lib/backend-proxy';

export async function GET() {
  return forwardToBackend({ path: '/api/notifications/check' });
}
