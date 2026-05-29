'use client';

import Link from 'next/link';
import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  attachTag,
  createSubtask,
  createTag,
  createTemplate,
  createTodo,
  deleteTemplate,
  deleteSubtask,
  deleteTag,
  deleteTodo,
  detachTag,
  exportTodos,
  importTodos,
  listTags,
  listTemplates,
  listTodos,
  updateTag,
  updateTemplate,
  updateSubtask,
  updateTodo,
  useTemplate
} from '@/lib/api-client';
import { readSession, writeSession } from '@/lib/storage';
import { Priority, RecurrencePattern, Subtask, Tag, Template, Todo } from '@/lib/types';
import { dateToIso, formatSingaporeDate, getSingaporeNow, minutesUntilDue } from '@/lib/timezone';

const reminderOptions = [15, 30, 60, 120, 1440, 2880, 10080];

function sortTodos(a: Todo, b: Todo): number {
  const order: Record<Priority, number> = { high: 1, medium: 2, low: 3 };
  if (a.completed !== b.completed) {
    return Number(a.completed) - Number(b.completed);
  }
  if (order[a.priority] !== order[b.priority]) {
    return order[a.priority] - order[b.priority];
  }
  const ad = a.dueDate ? new Date(a.dueDate).getTime() : Number.MAX_SAFE_INTEGER;
  const bd = b.dueDate ? new Date(b.dueDate).getTime() : Number.MAX_SAFE_INTEGER;
  return ad - bd;
}

function priorityClass(priority: Priority): string {
  if (priority === 'high') return 'b-high';
  if (priority === 'low') return 'b-low';
  return 'b-medium';
}

function isOverdue(todo: Todo): boolean {
  if (todo.completed || !todo.dueDate) return false;
  return new Date(todo.dueDate).getTime() < getSingaporeNow().getTime();
}

function calcProgress(subtasks: Subtask[]): number {
  if (subtasks.length === 0) {
    return 0;
  }
  const done = subtasks.filter((s) => s.completed).length;
  return Math.round((done / subtasks.length) * 100);
}

export default function HomePage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [username, setUsername] = useState('');

  const [todos, setTodos] = useState<Todo[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [tagFilter, setTagFilter] = useState<number | ''>('');
  const [templateCategoryFilter, setTemplateCategoryFilter] = useState('all');

  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrencePattern, setRecurrencePattern] = useState<RecurrencePattern>('daily');
  const [reminderMinutes, setReminderMinutes] = useState<number | ''>('');
  const [selectedTagIds, setSelectedTagIds] = useState<number[]>([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState('#0f766e');

  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  async function refreshData() {
    const [todoRows, tagRows, templateRows] = await Promise.all([
      listTodos(),
      listTags(),
      listTemplates()
    ]);
    setTodos(todoRows);
    setTags(tagRows);
    setTemplates(templateRows);
  }

  useEffect(() => {
    const session = readSession();
    if (!session) {
      router.replace('/login');
      return;
    }
    setUsername(session.username);
    refreshData()
      .then(() => setReady(true))
      .catch((e: Error) => setError(e.message));
  }, [router]);

  useEffect(() => {
    if (!ready) return;
    const timer = window.setInterval(() => {
      if (Notification.permission !== 'granted') return;
      const now = getSingaporeNow();

      todos.forEach((todo) => {
        if (todo.completed || !todo.dueDate || !todo.reminderMinutes || todo.lastNotificationSent) {
          return;
        }
        const due = new Date(todo.dueDate).getTime();
        const reminderAt = due - todo.reminderMinutes * 60000;
        if (now.getTime() < reminderAt) {
          return;
        }
        new Notification(`Reminder: ${todo.title}`, {
          body: `Due at ${formatSingaporeDate(todo.dueDate)}`
        });
        updateTodo(todo.id, { lastNotificationSent: new Date().toISOString() }).catch(() => {
          // ignore transient notification write failures
        });
      });
    }, 30000);

    return () => window.clearInterval(timer);
  }, [ready, todos]);

  useEffect(() => {
    const timer = window.setTimeout(() => setSearch(searchInput), 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const filteredTodos = useMemo(() => {
    const query = search.trim().toLowerCase();
    return [...todos]
      .sort(sortTodos)
      .filter((todo) => {
        if (priorityFilter && todo.priority !== priorityFilter) {
          return false;
        }
        if (tagFilter && !todo.tagIds.includes(tagFilter)) {
          return false;
        }
        if (!query) {
          return true;
        }

        const tagNames = todo.tagIds
          .map((id) => tags.find((tag) => tag.id === id)?.name ?? '')
          .join(' ')
          .toLowerCase();

        const subtaskText = todo.subtasks.map((s) => s.title).join(' ').toLowerCase();

        return (
          todo.title.toLowerCase().includes(query) ||
          tagNames.includes(query) ||
          subtaskText.includes(query)
        );
      });
  }, [priorityFilter, search, tagFilter, tags, todos]);

  const overdueTodos = filteredTodos.filter((t) => !t.completed && isOverdue(t));
  const activeTodos = filteredTodos.filter((t) => !t.completed && !isOverdue(t));
  const completedTodos = filteredTodos.filter((t) => t.completed);
  const sections: Array<{ label: string; items: Todo[] }> = [
    { label: 'Overdue', items: overdueTodos },
    { label: 'Active', items: activeTodos },
    { label: 'Completed', items: completedTodos }
  ];

  const templateCategories = useMemo(() => {
    return Array.from(new Set(templates.map((template) => template.category).filter(Boolean))).sort((a, b) =>
      a.localeCompare(b)
    );
  }, [templates]);

  const filteredTemplates = useMemo(() => {
    if (templateCategoryFilter === 'all') {
      return templates;
    }
    return templates.filter((template) => template.category === templateCategoryFilter);
  }, [templateCategoryFilter, templates]);

  function resetForm() {
    setTitle('');
    setPriority('medium');
    setDueDate('');
    setIsRecurring(false);
    setRecurrencePattern('daily');
    setReminderMinutes('');
    setSelectedTagIds([]);
    setNewSubtaskTitle('');
  }

  function validateForm(): { ok: boolean; message?: string } {
    if (!title.trim()) {
      return { ok: false, message: 'Title is required' };
    }

    const iso = dateToIso(dueDate);
    if (dueDate && !iso) {
      return { ok: false, message: 'Invalid due date' };
    }

    if (iso) {
      const minTime = getSingaporeNow().getTime() + 60000;
      if (new Date(iso).getTime() < minTime) {
        return { ok: false, message: 'Due date must be at least 1 minute in the future (Singapore timezone)' };
      }
    }

    if (isRecurring && !iso) {
      return { ok: false, message: 'Recurring todo requires a due date' };
    }

    return { ok: true };
  }

  async function handleCreateTodo(event: FormEvent) {
    event.preventDefault();
    setError('');
    setInfo('');

    const validation = validateForm();
    if (!validation.ok) {
      setError(validation.message ?? 'Invalid form');
      return;
    }

    setLoading(true);
    try {
      const created = await createTodo({
        title: title.trim(),
        priority,
        dueDate: dateToIso(dueDate),
        isRecurring,
        recurrencePattern: isRecurring ? recurrencePattern : null,
        reminderMinutes: reminderMinutes === '' ? null : Number(reminderMinutes)
      });

      for (const tagId of selectedTagIds) {
        await attachTag(created.id, tagId);
      }
      if (newSubtaskTitle.trim()) {
        await createSubtask(created.id, newSubtaskTitle.trim());
      }

      await refreshData();
      resetForm();
      setInfo('Todo created');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function toggleComplete(todoId: number) {
    const target = todos.find((todo) => todo.id === todoId);
    if (!target) return;
    try {
      await updateTodo(todoId, { completed: !target.completed });
      await refreshData();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function removeTodo(todoId: number) {
    if (!window.confirm('Delete this todo and all subtasks?')) {
      return;
    }
    try {
      await deleteTodo(todoId);
      await refreshData();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function editTodo(todoId: number) {
    const value = window.prompt('New title');
    if (!value || !value.trim()) return;
    try {
      await updateTodo(todoId, { title: value.trim() });
      await refreshData();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function addSubtask(todoId: number, subtaskTitle: string) {
    const trimmed = subtaskTitle.trim();
    if (!trimmed) return;
    try {
      await createSubtask(todoId, trimmed);
      await refreshData();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function toggleSubtask(subtask: Subtask) {
    try {
      await updateSubtask(subtask.id, { completed: !subtask.completed });
      await refreshData();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function removeSubtask(subtaskId: number) {
    try {
      await deleteSubtask(subtaskId);
      await refreshData();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function handleCreateTag() {
    setError('');
    const name = newTagName.trim();
    if (!name) {
      setError('Tag name is required');
      return;
    }
    try {
      await createTag({ name, color: newTagColor });
      await refreshData();
      setNewTagName('');
      setInfo(`Tag "${name}" created`);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function removeTag(tagId: number) {
    try {
      await deleteTag(tagId);
      if (tagFilter === tagId) {
        setTagFilter('');
      }
      await refreshData();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function editTag(tag: Tag) {
    const nextName = window.prompt('Tag name', tag.name);
    if (!nextName || !nextName.trim()) {
      return;
    }
    const nextColor = window.prompt('Tag color (hex)', tag.color) || tag.color;

    try {
      await updateTag(tag.id, { name: nextName.trim(), color: nextColor.trim() || tag.color });
      await refreshData();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function toggleTodoTag(todoId: number, tagId: number, attached: boolean) {
    try {
      if (attached) {
        await detachTag(todoId, tagId);
      } else {
        await attachTag(todoId, tagId);
      }
      await refreshData();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function saveTemplate(todo: Todo) {
    const name = window.prompt('Template name');
    if (!name || !name.trim()) return;
    const category = window.prompt('Category', 'general') || 'general';
    const description = window.prompt('Description', '') || '';

    try {
      const dueDateOffsetMinutes = todo.dueDate ? minutesUntilDue(todo.dueDate) : null;
      await createTemplate({
        name: name.trim(),
        description,
        category: category.trim() || 'general',
        title: todo.title,
        priority: todo.priority,
        isRecurring: todo.isRecurring,
        recurrencePattern: todo.recurrencePattern,
        reminderMinutes: todo.reminderMinutes,
        dueDateOffsetMinutes,
        tagIds: todo.tagIds,
        subtasks: todo.subtasks.map((subtask) => ({ title: subtask.title, position: subtask.position }))
      });
      await refreshData();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function handleUseTemplate(templateId: number) {
    if (!templateId) return;
    try {
      await useTemplate(templateId);
      await refreshData();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function editTemplateMeta(template: Template) {
    const nextName = window.prompt('Template name', template.name);
    if (!nextName || !nextName.trim()) {
      return;
    }
    const nextCategory = window.prompt('Template category', template.category) || template.category;
    const nextDescription = window.prompt('Template description', template.description) || template.description;

    try {
      await updateTemplate(template.id, {
        name: nextName.trim(),
        category: nextCategory.trim() || 'general',
        description: nextDescription
      });
      await refreshData();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function removeTemplate(templateId: number) {
    if (!window.confirm('Delete this template?')) {
      return;
    }
    try {
      await deleteTemplate(templateId);
      await refreshData();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  function clearFilters() {
    setSearchInput('');
    setSearch('');
    setPriorityFilter('');
    setTagFilter('');
    setTemplateCategoryFilter('all');
  }

  async function enableNotifications() {
    if (!('Notification' in window)) {
      setError('This browser does not support notifications');
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      setError('Notification permission was not granted');
      return;
    }
    setInfo('Notifications enabled');
  }

  async function downloadExport() {
    const payload = await exportTodos();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `todos-export-${Date.now()}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function onImportClick() {
    fileInputRef.current?.click();
  }

  async function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const payload = JSON.parse(text);
      const result = await importTodos(payload);
      await refreshData();
      setInfo(`Imported ${result.imported.todos || 0} todos`);
      setError('');
    } catch {
      setError('Invalid JSON file');
    }
  }

  function logout() {
    writeSession(null);
    document.cookie = 'qw_session=; path=/; max-age=0; samesite=lax';
    router.replace('/login');
  }

  if (!ready) {
    return <main className="shell"><p className="muted">Loading...</p></main>;
  }

  return (
    <main className="shell stack">
      <section className="hero">
        <div>
          <h1>QW Todo Board</h1>
          <p>PRP-driven frontend with Singapore-time handling and all core feature surfaces.</p>
        </div>
        <div className="row" style={{ gap: 6 }}>
          <span className="chip">User: {username}</span>
          <Link href="/calendar" className="chip">Calendar</Link>
          <button onClick={logout} className="btn-alt" style={{ width: 'auto' }}>Logout</button>
        </div>
      </section>

      <section className="card stack">
        <form onSubmit={handleCreateTodo} className="stack">
          <div className="grid-4">
            <div>
              <label htmlFor="title">Title</label>
              <input data-testid="todo-title-input" id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Prepare sprint notes" />
            </div>
            <div>
              <label htmlFor="priority">Priority</label>
              <select data-testid="todo-priority-select" id="priority" value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
            <div>
              <label htmlFor="due-date">Due Date</label>
              <input data-testid="todo-due-date-input" id="due-date" type="datetime-local" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </div>
            <div>
              <label>&nbsp;</label>
              <button data-testid="add-todo-button" className="btn" type="submit" disabled={loading}>Add Todo</button>
            </div>
          </div>

          <div className="grid-2">
            <div className="row" style={{ alignItems: 'flex-end' }}>
              <label style={{ margin: 0 }}>
                <input
                  data-testid="todo-recurring-checkbox"
                  type="checkbox"
                  checked={isRecurring}
                  onChange={(e) => setIsRecurring(e.target.checked)}
                  style={{ width: 'auto', marginRight: 6 }}
                />
                Repeat
              </label>
              <select
                data-testid="todo-recurrence-select"
                value={recurrencePattern}
                disabled={!isRecurring}
                onChange={(e) => setRecurrencePattern(e.target.value as RecurrencePattern)}
                style={{ width: 170 }}
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>

            <div>
              <label htmlFor="reminder">Reminder</label>
              <select
                data-testid="todo-reminder-select"
                id="reminder"
                value={String(reminderMinutes)}
                disabled={!dueDate}
                onChange={(e) => {
                  const value = e.target.value;
                  setReminderMinutes(value ? Number(value) : '');
                }}
              >
                <option value="">None</option>
                {reminderOptions.map((option) => (
                  <option key={option} value={option}>{option} min before</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="subtask-seed">Initial Subtask (optional)</label>
            <input
              id="subtask-seed"
              value={newSubtaskTitle}
              onChange={(e) => setNewSubtaskTitle(e.target.value)}
              placeholder="First checklist item"
            />
          </div>

          <div>
            <label>Assign Tags</label>
            <div className="chips">
              {tags.length === 0 ? <span className="muted">No tags yet</span> : null}
              {tags.map((tag) => (
                <label key={tag.id} className="chip" style={{ borderColor: tag.color }}>
                  <input
                    type="checkbox"
                    checked={selectedTagIds.includes(tag.id)}
                    style={{ width: 'auto', marginRight: 6 }}
                    onChange={() => {
                      setSelectedTagIds((current) =>
                        current.includes(tag.id)
                          ? current.filter((id) => id !== tag.id)
                          : [...current, tag.id]
                      );
                    }}
                  />
                  {tag.name}
                </label>
              ))}
            </div>
          </div>
        </form>

        <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <div className="row" style={{ width: 280 }}>
            <button data-testid="enable-notifications-button" onClick={enableNotifications} className="btn-alt">Enable Notifications</button>
            <button data-testid="export-json-button" onClick={downloadExport} className="btn-alt">Export JSON</button>
            <button data-testid="import-json-button" onClick={onImportClick} className="btn-alt">Import JSON</button>
            <input ref={fileInputRef} type="file" accept="application/json" onChange={onFileChange} hidden />
          </div>

          <div className="row" style={{ width: 380 }}>
            <select
              data-testid="use-template-select"
              value=""
              onChange={(e) => {
                handleUseTemplate(Number(e.target.value || 0));
                e.currentTarget.value = '';
              }}
            >
              <option value="">Use Template...</option>
              {filteredTemplates.map((template) => (
                <option key={template.id} value={template.id}>{template.name} ({template.category})</option>
              ))}
            </select>
          </div>
        </div>

        {error ? <p className="danger" style={{ margin: 0 }}>{error}</p> : null}
        {info ? <p style={{ margin: 0, color: 'var(--ok)', fontWeight: 700 }}>{info}</p> : null}
      </section>

      <section className="card stack">
        <h2 style={{ margin: '0 0 4px' }}>Tag Manager</h2>
        <div className="grid-4" style={{ gridTemplateColumns: '2fr 1fr auto auto' }}>
          <div>
            <label htmlFor="tag-name">Name</label>
            <input id="tag-name" value={newTagName} onChange={(e) => setNewTagName(e.target.value)} placeholder="Work" />
          </div>
          <div>
            <label htmlFor="tag-color">Color</label>
            <input id="tag-color" type="color" value={newTagColor} onChange={(e) => setNewTagColor(e.target.value)} />
          </div>
          <div>
            <label>&nbsp;</label>
            <button data-testid="add-tag-button" onClick={handleCreateTag} className="btn">Add Tag</button>
          </div>
          <div>
            <label>&nbsp;</label>
            <button onClick={clearFilters} className="btn-alt">Clear Filters</button>
          </div>
        </div>

        <div className="chips">
          {tags.map((tag) => (
            <span key={tag.id} className="chip" style={{ borderColor: tag.color }}>
              <button
                onClick={() => setTagFilter(tag.id)}
                style={{ border: 'none', background: 'transparent', padding: 0, cursor: 'pointer' }}
              >
                {tag.name}
              </button>
              <button
                data-testid={`edit-tag-${tag.id}`}
                onClick={() => editTag(tag)}
                style={{ width: 'auto', border: 'none', background: 'transparent', marginLeft: 8 }}
              >
                edit
              </button>
              <button
                onClick={() => removeTag(tag.id)}
                style={{ width: 'auto', border: 'none', background: 'transparent', marginLeft: 8, color: 'var(--danger)' }}
              >
                x
              </button>
            </span>
          ))}
        </div>
      </section>

      <section className="card stack">
        <div className="row space-between" style={{ alignItems: 'center' }}>
          <h2 style={{ margin: 0 }}>Template Manager</h2>
          <select
            data-testid="template-category-filter"
            value={templateCategoryFilter}
            onChange={(e) => setTemplateCategoryFilter(e.target.value)}
            style={{ width: 220 }}
          >
            <option value="all">All categories</option>
            {templateCategories.map((category) => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>

        {filteredTemplates.length === 0 ? <p className="muted" style={{ margin: 0 }}>No templates in this category.</p> : null}
        {filteredTemplates.map((template) => (
          <article key={template.id} className="todo-item">
            <div className="row space-between" style={{ alignItems: 'center' }}>
              <div>
                <strong>{template.name}</strong>
                <p className="meta" style={{ margin: 0 }}>Category: {template.category} | Priority: {template.priority}</p>
              </div>
              <div className="row">
                <button
                  data-testid={`use-template-${template.id}`}
                  className="btn-alt"
                  style={{ width: 'auto' }}
                  onClick={() => handleUseTemplate(template.id)}
                >
                  Use
                </button>
                <button
                  data-testid={`edit-template-${template.id}`}
                  className="btn-alt"
                  style={{ width: 'auto' }}
                  onClick={() => editTemplateMeta(template)}
                >
                  Edit
                </button>
                <button
                  data-testid={`delete-template-${template.id}`}
                  className="btn-danger"
                  style={{ width: 'auto' }}
                  onClick={() => removeTemplate(template.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          </article>
        ))}
      </section>

      <section className="card stack">
        <div className="grid-2">
          <div>
            <label htmlFor="search">Search</label>
            <input
              data-testid="search-input"
              id="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search title, tag, subtask"
            />
          </div>
          <div>
            <label htmlFor="priority-filter">Priority Filter</label>
            <select data-testid="priority-filter-select" id="priority-filter" value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
              <option value="">All priorities</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>

        {sections.map(({ label, items }) => (
          <div key={label} className="stack">
            <h3 className="section-title">{label} ({items.length})</h3>
            <div className="todo-list">
              {items.length === 0 ? <p className="muted" style={{ margin: 0 }}>No todos</p> : null}
              {items.map((todo) => {
                const todoTags = todo.tagIds
                  .map((id) => tags.find((tag) => tag.id === id))
                  .filter((item): item is Tag => Boolean(item));
                const progress = calcProgress(todo.subtasks);

                return (
                  <article key={todo.id} className="todo-item" data-testid="todo-item">
                    <div className="todo-head">
                      <div className="todo-main">
                        <input
                          data-testid="todo-complete-checkbox"
                          type="checkbox"
                          checked={todo.completed}
                          onChange={() => toggleComplete(todo.id)}
                          style={{ width: 'auto' }}
                        />
                        <strong data-testid="todo-title" style={{ textDecoration: todo.completed ? 'line-through' : 'none' }}>{todo.title}</strong>
                        <span className={`badge ${priorityClass(todo.priority)}`}>{todo.priority}</span>
                        {todo.isRecurring ? <span className="badge b-recurring">{todo.recurrencePattern}</span> : null}
                        {todo.reminderMinutes ? <span className="badge b-reminder">{todo.reminderMinutes}m</span> : null}
                      </div>

                      <div className="row">
                        <button data-testid="edit-todo-button" onClick={() => editTodo(todo.id)} className="btn-alt" style={{ width: 'auto' }}>Edit</button>
                        <button data-testid="save-template-button" onClick={() => saveTemplate(todo)} className="btn-alt" style={{ width: 'auto' }}>Save Template</button>
                        <button data-testid="delete-todo-button" onClick={() => removeTodo(todo.id)} className="btn-danger" style={{ width: 'auto' }}>Delete</button>
                      </div>
                    </div>

                    <p className="meta" style={{ marginBottom: 6 }}>
                      Due: {formatSingaporeDate(todo.dueDate)}
                    </p>

                    <div className="chips" style={{ marginBottom: 6 }}>
                      {tags.map((tag) => {
                        const attached = todo.tagIds.includes(tag.id);
                        return (
                          <button
                            key={`${todo.id}-${tag.id}`}
                            onClick={() => toggleTodoTag(todo.id, tag.id, attached)}
                            className="chip"
                            style={{ borderColor: attached ? tag.color : 'var(--line)' }}
                          >
                            {attached ? 'Unlink' : 'Link'} {tag.name}
                          </button>
                        );
                      })}
                    </div>

                    {todoTags.length > 0 ? (
                      <div className="chips" style={{ marginBottom: 6 }}>
                        {todoTags.map((tag) => (
                          <span key={tag.id} className="chip" style={{ borderColor: tag.color }}>{tag.name}</span>
                        ))}
                      </div>
                    ) : null}

                    <details>
                      <summary>Subtasks ({todo.subtasks.filter((s) => s.completed).length}/{todo.subtasks.length})</summary>
                      <div className="stack" style={{ marginTop: 8 }}>
                        <div style={{ height: 8, background: '#ece5d6', borderRadius: 999 }}>
                          <div
                            style={{
                              width: `${progress}%`,
                              height: '100%',
                              borderRadius: 999,
                              background: progress === 100 ? 'var(--ok)' : 'var(--brand)'
                            }}
                          />
                        </div>

                        {todo.subtasks.map((subtask) => (
                          <div key={subtask.id} className="row space-between">
                            <label>
                              <input
                                type="checkbox"
                                checked={subtask.completed}
                                onChange={() => toggleSubtask(subtask)}
                                style={{ width: 'auto', marginRight: 6 }}
                              />
                              <span style={{ textDecoration: subtask.completed ? 'line-through' : 'none' }}>{subtask.title}</span>
                            </label>
                            <button
                              onClick={() => removeSubtask(subtask.id)}
                              className="btn-danger"
                              style={{ width: 'auto' }}
                            >
                              Remove
                            </button>
                          </div>
                        ))}

                        <div className="row">
                          <input
                            placeholder="New subtask"
                            onKeyDown={(event) => {
                              if (event.key === 'Enter') {
                                event.preventDefault();
                                addSubtask(todo.id, (event.target as HTMLInputElement).value);
                                (event.target as HTMLInputElement).value = '';
                              }
                            }}
                          />
                        </div>
                      </div>
                    </details>
                  </article>
                );
              })}
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}
