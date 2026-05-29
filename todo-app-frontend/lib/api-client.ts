import { Tag, Template, Todo } from '@/lib/types';

async function parseResponse<T>(response: Response): Promise<T> {
  const text = await response.text();
  const payload = text ? JSON.parse(text) : null;
  if (!response.ok) {
    const message = payload?.error || payload?.errors?.join(', ') || 'API request failed';
    throw new Error(message);
  }
  return payload as T;
}

export async function listTodos(params: { search?: string; priority?: string; tagId?: number } = {}): Promise<Todo[]> {
  const query = new URLSearchParams();
  if (params.search) query.set('search', params.search);
  if (params.priority) query.set('priority', params.priority);
  if (params.tagId) query.set('tagId', String(params.tagId));
  const response = await fetch(`/api/todos?${query.toString()}`, { cache: 'no-store' });
  return parseResponse<Todo[]>(response);
}

export async function createTodo(input: Partial<Todo>): Promise<Todo> {
  const response = await fetch('/api/todos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input)
  });
  return parseResponse<Todo>(response);
}

export async function updateTodo(id: number, input: Partial<Todo>): Promise<Todo> {
  const response = await fetch(`/api/todos/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input)
  });
  return parseResponse<Todo>(response);
}

export async function deleteTodo(id: number): Promise<void> {
  const response = await fetch(`/api/todos/${id}`, { method: 'DELETE' });
  await parseResponse<{ ok: boolean }>(response);
}

export async function createSubtask(todoId: number, title: string) {
  const response = await fetch(`/api/todos/${todoId}/subtasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title })
  });
  return parseResponse(response);
}

export async function updateSubtask(id: number, input: { title?: string; completed?: boolean }) {
  const response = await fetch(`/api/subtasks/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input)
  });
  return parseResponse(response);
}

export async function deleteSubtask(id: number): Promise<void> {
  const response = await fetch(`/api/subtasks/${id}`, { method: 'DELETE' });
  await parseResponse<{ ok: boolean }>(response);
}

export async function listTags(): Promise<Tag[]> {
  const response = await fetch('/api/tags', { cache: 'no-store' });
  return parseResponse<Tag[]>(response);
}

export async function createTag(input: { name: string; color: string }): Promise<Tag> {
  const response = await fetch('/api/tags', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input)
  });
  return parseResponse<Tag>(response);
}

export async function updateTag(id: number, input: { name: string; color: string }): Promise<Tag> {
  const response = await fetch(`/api/tags/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input)
  });
  return parseResponse<Tag>(response);
}

export async function deleteTag(id: number): Promise<void> {
  const response = await fetch(`/api/tags/${id}`, { method: 'DELETE' });
  await parseResponse<{ ok: boolean }>(response);
}

export async function attachTag(todoId: number, tagId: number): Promise<void> {
  const response = await fetch(`/api/todos/${todoId}/tags`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tagId })
  });
  await parseResponse<{ ok: boolean }>(response);
}

export async function detachTag(todoId: number, tagId: number): Promise<void> {
  const response = await fetch(`/api/todos/${todoId}/tags`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tagId })
  });
  await parseResponse<{ ok: boolean }>(response);
}

export async function listTemplates(params: { category?: string } = {}): Promise<Template[]> {
  const query = new URLSearchParams();
  if (params.category) {
    query.set('category', params.category);
  }
  const suffix = query.toString() ? `?${query.toString()}` : '';
  const response = await fetch(`/api/templates${suffix}`, { cache: 'no-store' });
  return parseResponse<Template[]>(response);
}

export async function createTemplate(input: Partial<Template>): Promise<Template> {
  const response = await fetch('/api/templates', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input)
  });
  return parseResponse<Template>(response);
}

export async function updateTemplate(
  id: number,
  input: { name?: string; description?: string; category?: string }
): Promise<Template> {
  const response = await fetch(`/api/templates/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input)
  });
  return parseResponse<Template>(response);
}

export async function deleteTemplate(id: number): Promise<void> {
  const response = await fetch(`/api/templates/${id}`, { method: 'DELETE' });
  await parseResponse<{ ok: boolean }>(response);
}

export async function useTemplate(templateId: number): Promise<Todo> {
  const response = await fetch(`/api/templates/${templateId}/use`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({})
  });
  return parseResponse<Todo>(response);
}

export async function exportTodos() {
  const response = await fetch('/api/todos/export', { cache: 'no-store' });
  return parseResponse<Record<string, unknown>>(response);
}

export async function importTodos(payload: unknown) {
  const response = await fetch('/api/todos/import', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return parseResponse<{ ok: boolean; imported: Record<string, number> }>(response);
}

export async function listHolidays(): Promise<Array<{ date: string; name: string }>> {
  const response = await fetch('/api/holidays', { cache: 'no-store' });
  return parseResponse<Array<{ date: string; name: string }>>(response);
}
