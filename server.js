const path = require('path');
const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');

const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(express.static(path.join(__dirname, 'public')));

const db = new Database(path.join(__dirname, 'todos.db'));
db.pragma('foreign_keys = ON');

db.exec(`
CREATE TABLE IF NOT EXISTS todos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'medium',
  due_date TEXT,
  completed INTEGER NOT NULL DEFAULT 0,
  is_recurring INTEGER NOT NULL DEFAULT 0,
  recurrence_pattern TEXT,
  reminder_minutes INTEGER,
  last_notification_sent TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS subtasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  todo_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  completed INTEGER NOT NULL DEFAULT 0,
  position INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY(todo_id) REFERENCES todos(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS tags (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  color TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS todo_tags (
  todo_id INTEGER NOT NULL,
  tag_id INTEGER NOT NULL,
  PRIMARY KEY (todo_id, tag_id),
  FOREIGN KEY(todo_id) REFERENCES todos(id) ON DELETE CASCADE,
  FOREIGN KEY(tag_id) REFERENCES tags(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS templates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT,
  category TEXT,
  title TEXT NOT NULL,
  priority TEXT NOT NULL,
  is_recurring INTEGER NOT NULL DEFAULT 0,
  recurrence_pattern TEXT,
  reminder_minutes INTEGER,
  due_date_offset_minutes INTEGER,
  tag_ids_json TEXT,
  subtasks_json TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS holidays (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_todos_due_date ON todos(due_date);
CREATE INDEX IF NOT EXISTS idx_subtasks_todo_id ON subtasks(todo_id);
CREATE INDEX IF NOT EXISTS idx_todo_tags_todo_id ON todo_tags(todo_id);
CREATE INDEX IF NOT EXISTS idx_todo_tags_tag_id ON todo_tags(tag_id);
`);

try {
  db.exec('ALTER TABLE todos ADD COLUMN reminder_minutes INTEGER');
} catch {
  // Column already exists.
}

try {
  db.exec('ALTER TABLE todos ADD COLUMN last_notification_sent TEXT');
} catch {
  // Column already exists.
}

const holidayCount = db.prepare('SELECT COUNT(1) AS count FROM holidays').get();
if ((holidayCount?.count ?? 0) === 0) {
  const seedHoliday = db.prepare('INSERT INTO holidays (date, name) VALUES (?, ?)');
  const seeds = [
    ['2026-01-01', 'New Year\'s Day'],
    ['2026-02-17', 'Chinese New Year'],
    ['2026-05-01', 'Labour Day'],
    ['2026-08-09', 'National Day'],
    ['2026-12-25', 'Christmas Day']
  ];
  for (const entry of seeds) {
    try {
      seedHoliday.run(entry[0], entry[1]);
    } catch {
      // Ignore duplicate seed rows.
    }
  }
}

const PRIORITIES = new Set(['high', 'medium', 'low']);
const RECURRENCE = new Set(['daily', 'weekly', 'monthly', 'yearly']);

function getSingaporeNow() {
  const now = new Date();
  const sgDate = now.toLocaleString('en-US', { timeZone: 'Asia/Singapore' });
  return new Date(sgDate);
}

function toIsoMaybe(value) {
  if (!value) {
    return null;
  }
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) {
    return null;
  }
  return d.toISOString();
}

function nextRecurringDueDate(isoDueDate, pattern) {
  const date = new Date(isoDueDate);
  if (pattern === 'daily') {
    date.setUTCDate(date.getUTCDate() + 1);
  }
  if (pattern === 'weekly') {
    date.setUTCDate(date.getUTCDate() + 7);
  }
  if (pattern === 'monthly') {
    date.setUTCMonth(date.getUTCMonth() + 1);
  }
  if (pattern === 'yearly') {
    date.setUTCFullYear(date.getUTCFullYear() + 1);
  }
  return date.toISOString();
}

function mapTodoRow(row, subtaskMap, tagMap) {
  return {
    id: row.id,
    title: row.title,
    priority: row.priority,
    dueDate: row.due_date,
    completed: row.completed === 1,
    isRecurring: row.is_recurring === 1,
    recurrencePattern: row.recurrence_pattern,
    reminderMinutes: row.reminder_minutes,
    lastNotificationSent: row.last_notification_sent,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    subtasks: subtaskMap.get(row.id) || [],
    tagIds: tagMap.get(row.id) || []
  };
}

function getSubtasksByTodoIds(todoIds) {
  if (todoIds.length === 0) {
    return new Map();
  }
  const placeholders = todoIds.map(() => '?').join(',');
  const rows = db.prepare(`
    SELECT id, todo_id, title, completed, position
    FROM subtasks
    WHERE todo_id IN (${placeholders})
    ORDER BY todo_id ASC, position ASC, id ASC
  `).all(...todoIds);

  const map = new Map();
  for (const row of rows) {
    const list = map.get(row.todo_id) || [];
    list.push({
      id: row.id,
      title: row.title,
      completed: row.completed === 1,
      position: row.position
    });
    map.set(row.todo_id, list);
  }
  return map;
}

function getTagIdsByTodoIds(todoIds) {
  if (todoIds.length === 0) {
    return new Map();
  }
  const placeholders = todoIds.map(() => '?').join(',');
  const rows = db.prepare(`
    SELECT todo_id, tag_id
    FROM todo_tags
    WHERE todo_id IN (${placeholders})
    ORDER BY todo_id ASC, tag_id ASC
  `).all(...todoIds);

  const map = new Map();
  for (const row of rows) {
    const list = map.get(row.todo_id) || [];
    list.push(row.tag_id);
    map.set(row.todo_id, list);
  }
  return map;
}

function getTodoById(todoId) {
  const row = db.prepare('SELECT * FROM todos WHERE id = ?').get(todoId);
  if (!row) {
    return null;
  }
  const subtasks = getSubtasksByTodoIds([todoId]);
  const tags = getTagIdsByTodoIds([todoId]);
  return mapTodoRow(row, subtasks, tags);
}

function validateTodoInput(input, mode) {
  const errors = [];
  const payload = {
    title: input.title,
    priority: input.priority,
    dueDate: input.dueDate,
    completed: input.completed,
    isRecurring: input.isRecurring,
    recurrencePattern: input.recurrencePattern,
    reminderMinutes: input.reminderMinutes
  };

  if (mode === 'create' || payload.title !== undefined) {
    const title = String(payload.title || '').trim();
    if (!title) {
      errors.push('Title is required');
    }
    payload.title = title;
  }

  if (mode === 'create' || payload.priority !== undefined) {
    const priority = String(payload.priority || 'medium').toLowerCase();
    if (!PRIORITIES.has(priority)) {
      errors.push('Priority must be high, medium, or low');
    }
    payload.priority = priority;
  }

  if (payload.dueDate !== undefined) {
    if (payload.dueDate === null || payload.dueDate === '') {
      payload.dueDate = null;
    } else {
      const iso = toIsoMaybe(payload.dueDate);
      if (!iso) {
        errors.push('Invalid dueDate format');
      } else {
        payload.dueDate = iso;
        const now = getSingaporeNow();
        const due = new Date(iso);
        if (due.getTime() < now.getTime() + 60 * 1000) {
          errors.push('Due date must be at least 1 minute in the future (Singapore time)');
        }
      }
    }
  }

  if (mode === 'create' || payload.isRecurring !== undefined) {
    payload.isRecurring = payload.isRecurring ? 1 : 0;
  }

  if (payload.recurrencePattern !== undefined && payload.recurrencePattern !== null && payload.recurrencePattern !== '') {
    const recurrence = String(payload.recurrencePattern).toLowerCase();
    if (!RECURRENCE.has(recurrence)) {
      errors.push('recurrencePattern must be daily, weekly, monthly, or yearly');
    }
    payload.recurrencePattern = recurrence;
  } else if (payload.isRecurring) {
    payload.recurrencePattern = 'daily';
  } else if (payload.recurrencePattern !== undefined) {
    payload.recurrencePattern = null;
  }

  if (payload.reminderMinutes !== undefined && payload.reminderMinutes !== null && payload.reminderMinutes !== '') {
    const value = Number(payload.reminderMinutes);
    if (!Number.isFinite(value) || value <= 0) {
      errors.push('reminderMinutes must be a positive integer');
    }
    payload.reminderMinutes = Math.round(value);
  } else if (payload.reminderMinutes !== undefined) {
    payload.reminderMinutes = null;
  }

  if (payload.isRecurring && !payload.dueDate && mode === 'create') {
    errors.push('Recurring todos require a due date');
  }

  return { errors, payload };
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'todo-sqlite-backend' });
});

app.get('/api/todos', (req, res) => {
  const search = String(req.query.search || '').trim().toLowerCase();
  const priorityFilter = String(req.query.priority || '').trim().toLowerCase();
  const tagFilter = Number(req.query.tagId || 0);

  const rows = db.prepare(`
    SELECT id, title, priority, due_date, completed, is_recurring, recurrence_pattern, reminder_minutes, last_notification_sent, created_at, updated_at
    FROM todos
    ORDER BY
      completed ASC,
      CASE priority
        WHEN 'high' THEN 1
        WHEN 'medium' THEN 2
        WHEN 'low' THEN 3
        ELSE 4
      END,
      COALESCE(due_date, '9999-12-31T00:00:00.000Z') ASC,
      id DESC
  `).all();

  const todoIds = rows.map((row) => row.id);
  const subtaskMap = getSubtasksByTodoIds(todoIds);
  const tagMap = getTagIdsByTodoIds(todoIds);
  const tagsById = new Map(db.prepare('SELECT id, name FROM tags').all().map((row) => [row.id, row.name.toLowerCase()]));

  const todos = rows
    .map((row) => mapTodoRow(row, subtaskMap, tagMap))
    .filter((todo) => {
      if (priorityFilter && todo.priority !== priorityFilter) {
        return false;
      }
      if (tagFilter && !todo.tagIds.includes(tagFilter)) {
        return false;
      }
      if (!search) {
        return true;
      }

      const hasTitle = todo.title.toLowerCase().includes(search);
      const hasSubtask = todo.subtasks.some((subtask) => subtask.title.toLowerCase().includes(search));
      const hasTag = todo.tagIds.some((id) => (tagsById.get(id) || '').includes(search));
      return hasTitle || hasSubtask || hasTag;
    });

  res.json(todos);
});

app.get('/api/todos/:id', (req, res) => {
  const id = Number(req.params.id);
  const todo = getTodoById(id);
  if (!todo) {
    res.status(404).json({ error: 'Todo not found' });
    return;
  }
  res.json(todo);
});

app.post('/api/todos', (req, res) => {
  const { errors, payload } = validateTodoInput(req.body, 'create');
  if (errors.length > 0) {
    res.status(400).json({ errors });
    return;
  }

  const now = new Date().toISOString();
  const result = db.prepare(`
    INSERT INTO todos (
      title, priority, due_date, completed, is_recurring, recurrence_pattern,
      reminder_minutes, last_notification_sent, created_at, updated_at
    )
    VALUES (?, ?, ?, 0, ?, ?, ?, NULL, ?, ?)
  `).run(
    payload.title,
    payload.priority,
    payload.dueDate || null,
    payload.isRecurring,
    payload.isRecurring ? payload.recurrencePattern : null,
    payload.reminderMinutes ?? null,
    now,
    now
  );

  const todo = getTodoById(result.lastInsertRowid);
  res.status(201).json(todo);
});

app.put('/api/todos/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM todos WHERE id = ?').get(id);
  if (!existing) {
    res.status(404).json({ error: 'Todo not found' });
    return;
  }

  const { errors, payload } = validateTodoInput(req.body, 'update');
  if (errors.length > 0) {
    res.status(400).json({ errors });
    return;
  }

  const updated = {
    title: payload.title !== undefined ? payload.title : existing.title,
    priority: payload.priority !== undefined ? payload.priority : existing.priority,
    dueDate: payload.dueDate !== undefined ? payload.dueDate : existing.due_date,
    completed: payload.completed !== undefined ? (payload.completed ? 1 : 0) : existing.completed,
    isRecurring: payload.isRecurring !== undefined ? payload.isRecurring : existing.is_recurring,
    recurrencePattern: payload.recurrencePattern !== undefined ? payload.recurrencePattern : existing.recurrence_pattern,
    reminderMinutes: payload.reminderMinutes !== undefined ? payload.reminderMinutes : existing.reminder_minutes
  };

  if (updated.isRecurring && !updated.dueDate) {
    res.status(400).json({ errors: ['Recurring todos require a due date'] });
    return;
  }

  const now = new Date().toISOString();
  db.prepare(`
    UPDATE todos
    SET title = ?, priority = ?, due_date = ?, completed = ?, is_recurring = ?, recurrence_pattern = ?, reminder_minutes = ?, updated_at = ?
    WHERE id = ?
  `).run(
    updated.title,
    updated.priority,
    updated.dueDate,
    updated.completed,
    updated.isRecurring,
    updated.isRecurring ? updated.recurrencePattern : null,
    updated.reminderMinutes ?? null,
    now,
    id
  );

  const transitionedToComplete = existing.completed === 0 && updated.completed === 1;
  if (transitionedToComplete && updated.isRecurring && updated.dueDate && updated.recurrencePattern) {
    const nextDue = nextRecurringDueDate(updated.dueDate, updated.recurrencePattern);
    const nextResult = db.prepare(`
      INSERT INTO todos (
        title, priority, due_date, completed, is_recurring, recurrence_pattern,
        reminder_minutes, last_notification_sent, created_at, updated_at
      )
      VALUES (?, ?, ?, 0, 1, ?, ?, NULL, ?, ?)
    `).run(
      updated.title,
      updated.priority,
      nextDue,
      updated.recurrencePattern,
      updated.reminderMinutes ?? null,
      now,
      now
    );

    const tagRows = db.prepare('SELECT tag_id FROM todo_tags WHERE todo_id = ?').all(id);
    const linkStmt = db.prepare('INSERT OR IGNORE INTO todo_tags (todo_id, tag_id) VALUES (?, ?)');
    for (const row of tagRows) {
      linkStmt.run(nextResult.lastInsertRowid, row.tag_id);
    }
  }

  const todo = getTodoById(id);
  res.json(todo);
});

app.delete('/api/todos/:id', (req, res) => {
  const id = Number(req.params.id);
  const result = db.prepare('DELETE FROM todos WHERE id = ?').run(id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Todo not found' });
    return;
  }
  res.json({ ok: true });
});

app.post('/api/todos/:id/subtasks', (req, res) => {
  const todoId = Number(req.params.id);
  const todo = db.prepare('SELECT id FROM todos WHERE id = ?').get(todoId);
  if (!todo) {
    res.status(404).json({ error: 'Todo not found' });
    return;
  }

  const title = String(req.body.title || '').trim();
  if (!title) {
    res.status(400).json({ error: 'Subtask title is required' });
    return;
  }

  const posRow = db.prepare('SELECT COALESCE(MAX(position), -1) AS maxPos FROM subtasks WHERE todo_id = ?').get(todoId);
  const nextPos = (posRow?.maxPos ?? -1) + 1;
  const now = new Date().toISOString();

  const result = db.prepare(`
    INSERT INTO subtasks (todo_id, title, completed, position, created_at, updated_at)
    VALUES (?, ?, 0, ?, ?, ?)
  `).run(todoId, title, nextPos, now, now);

  const subtask = db.prepare('SELECT id, title, completed, position FROM subtasks WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({
    id: subtask.id,
    title: subtask.title,
    completed: subtask.completed === 1,
    position: subtask.position
  });
});

app.put('/api/subtasks/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT id, title, completed, position FROM subtasks WHERE id = ?').get(id);
  if (!existing) {
    res.status(404).json({ error: 'Subtask not found' });
    return;
  }

  const title = req.body.title !== undefined ? String(req.body.title).trim() : existing.title;
  const completed = req.body.completed !== undefined ? (req.body.completed ? 1 : 0) : existing.completed;
  if (!title) {
    res.status(400).json({ error: 'Subtask title is required' });
    return;
  }

  db.prepare('UPDATE subtasks SET title = ?, completed = ?, updated_at = ? WHERE id = ?')
    .run(title, completed, new Date().toISOString(), id);

  const row = db.prepare('SELECT id, title, completed, position FROM subtasks WHERE id = ?').get(id);
  res.json({ id: row.id, title: row.title, completed: row.completed === 1, position: row.position });
});

app.delete('/api/subtasks/:id', (req, res) => {
  const id = Number(req.params.id);
  const result = db.prepare('DELETE FROM subtasks WHERE id = ?').run(id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Subtask not found' });
    return;
  }
  res.json({ ok: true });
});

app.get('/api/tags', (_req, res) => {
  const rows = db.prepare('SELECT id, name, color FROM tags ORDER BY LOWER(name) ASC').all();
  res.json(rows);
});

app.post('/api/tags', (req, res) => {
  const name = String(req.body.name || '').trim();
  const color = String(req.body.color || '#0f766e').trim();
  if (!name) {
    res.status(400).json({ error: 'Tag name is required' });
    return;
  }

  const now = new Date().toISOString();
  try {
    const result = db.prepare('INSERT INTO tags (name, color, created_at, updated_at) VALUES (?, ?, ?, ?)')
      .run(name, color, now, now);
    const tag = db.prepare('SELECT id, name, color FROM tags WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(tag);
  } catch {
    res.status(409).json({ error: 'Tag name must be unique' });
  }
});

app.put('/api/tags/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT id FROM tags WHERE id = ?').get(id);
  if (!existing) {
    res.status(404).json({ error: 'Tag not found' });
    return;
  }
  const name = String(req.body.name || '').trim();
  const color = String(req.body.color || '#0f766e').trim();
  if (!name) {
    res.status(400).json({ error: 'Tag name is required' });
    return;
  }
  try {
    db.prepare('UPDATE tags SET name = ?, color = ?, updated_at = ? WHERE id = ?')
      .run(name, color, new Date().toISOString(), id);
    const tag = db.prepare('SELECT id, name, color FROM tags WHERE id = ?').get(id);
    res.json(tag);
  } catch {
    res.status(409).json({ error: 'Tag name must be unique' });
  }
});

app.delete('/api/tags/:id', (req, res) => {
  const id = Number(req.params.id);
  const result = db.prepare('DELETE FROM tags WHERE id = ?').run(id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Tag not found' });
    return;
  }
  res.json({ ok: true });
});

app.post('/api/todos/:id/tags', (req, res) => {
  const todoId = Number(req.params.id);
  const tagId = Number(req.body.tagId);
  const todo = db.prepare('SELECT id FROM todos WHERE id = ?').get(todoId);
  const tag = db.prepare('SELECT id FROM tags WHERE id = ?').get(tagId);
  if (!todo || !tag) {
    res.status(404).json({ error: 'Todo or tag not found' });
    return;
  }
  db.prepare('INSERT OR IGNORE INTO todo_tags (todo_id, tag_id) VALUES (?, ?)').run(todoId, tagId);
  res.json({ ok: true });
});

app.delete('/api/todos/:id/tags', (req, res) => {
  const todoId = Number(req.params.id);
  const tagId = Number(req.body.tagId);
  db.prepare('DELETE FROM todo_tags WHERE todo_id = ? AND tag_id = ?').run(todoId, tagId);
  res.json({ ok: true });
});

app.get('/api/templates', (req, res) => {
  const category = String(req.query.category || '').trim().toLowerCase();
  const rows = db.prepare(`
    SELECT id, name, description, category, title, priority, is_recurring, recurrence_pattern,
      reminder_minutes, due_date_offset_minutes, tag_ids_json, subtasks_json, created_at
    FROM templates
    ORDER BY id DESC
  `).all();

  const templates = rows
    .map((row) => ({
      id: row.id,
      name: row.name,
      description: row.description || '',
      category: row.category || 'general',
      title: row.title,
      priority: row.priority,
      isRecurring: row.is_recurring === 1,
      recurrencePattern: row.recurrence_pattern,
      reminderMinutes: row.reminder_minutes,
      dueDateOffsetMinutes: row.due_date_offset_minutes,
      tagIds: row.tag_ids_json ? JSON.parse(row.tag_ids_json) : [],
      subtasks: row.subtasks_json ? JSON.parse(row.subtasks_json) : [],
      createdAt: row.created_at
    }))
    .filter((template) => !category || template.category.toLowerCase() === category);

  res.json(templates);
});

app.post('/api/templates', (req, res) => {
  const name = String(req.body.name || '').trim();
  const title = String(req.body.title || '').trim();
  const priority = String(req.body.priority || 'medium').trim();
  const description = String(req.body.description || '');
  const category = String(req.body.category || 'general');
  const isRecurring = req.body.isRecurring ? 1 : 0;
  const recurrencePattern = req.body.recurrencePattern || null;
  const reminderMinutes = req.body.reminderMinutes ?? null;
  const dueDateOffsetMinutes = req.body.dueDateOffsetMinutes ?? null;
  const tagIds = Array.isArray(req.body.tagIds) ? req.body.tagIds : [];
  const subtasks = Array.isArray(req.body.subtasks) ? req.body.subtasks : [];

  if (!name || !title || !PRIORITIES.has(priority)) {
    res.status(400).json({ error: 'Invalid template payload' });
    return;
  }

  const now = new Date().toISOString();
  const result = db.prepare(`
    INSERT INTO templates (
      name, description, category, title, priority, is_recurring, recurrence_pattern,
      reminder_minutes, due_date_offset_minutes, tag_ids_json, subtasks_json, created_at, updated_at
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    name,
    description,
    category,
    title,
    priority,
    isRecurring,
    recurrencePattern,
    reminderMinutes,
    dueDateOffsetMinutes,
    JSON.stringify(tagIds),
    JSON.stringify(subtasks),
    now,
    now
  );

  const row = db.prepare('SELECT * FROM templates WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({
    id: row.id,
    name: row.name,
    description: row.description || '',
    category: row.category || 'general',
    title: row.title,
    priority: row.priority,
    isRecurring: row.is_recurring === 1,
    recurrencePattern: row.recurrence_pattern,
    reminderMinutes: row.reminder_minutes,
    dueDateOffsetMinutes: row.due_date_offset_minutes,
    tagIds: row.tag_ids_json ? JSON.parse(row.tag_ids_json) : [],
    subtasks: row.subtasks_json ? JSON.parse(row.subtasks_json) : [],
    createdAt: row.created_at
  });
});

app.put('/api/templates/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM templates WHERE id = ?').get(id);
  if (!existing) {
    res.status(404).json({ error: 'Template not found' });
    return;
  }

  const name = String(req.body.name || existing.name).trim();
  const description = String(req.body.description ?? existing.description ?? '');
  const category = String(req.body.category || existing.category || 'general');

  if (!name) {
    res.status(400).json({ error: 'Template name is required' });
    return;
  }

  db.prepare('UPDATE templates SET name = ?, description = ?, category = ?, updated_at = ? WHERE id = ?')
    .run(name, description, category, new Date().toISOString(), id);

  const row = db.prepare('SELECT * FROM templates WHERE id = ?').get(id);
  res.json({
    id: row.id,
    name: row.name,
    description: row.description || '',
    category: row.category || 'general',
    title: row.title,
    priority: row.priority,
    isRecurring: row.is_recurring === 1,
    recurrencePattern: row.recurrence_pattern,
    reminderMinutes: row.reminder_minutes,
    dueDateOffsetMinutes: row.due_date_offset_minutes,
    tagIds: row.tag_ids_json ? JSON.parse(row.tag_ids_json) : [],
    subtasks: row.subtasks_json ? JSON.parse(row.subtasks_json) : [],
    createdAt: row.created_at
  });
});

app.delete('/api/templates/:id', (req, res) => {
  const id = Number(req.params.id);
  const result = db.prepare('DELETE FROM templates WHERE id = ?').run(id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Template not found' });
    return;
  }
  res.json({ ok: true });
});

app.post('/api/templates/:id/use', (req, res) => {
  const id = Number(req.params.id);
  const template = db.prepare('SELECT * FROM templates WHERE id = ?').get(id);
  if (!template) {
    res.status(404).json({ error: 'Template not found' });
    return;
  }

  const now = getSingaporeNow();
  const nowIso = new Date().toISOString();
  const dueOffset = template.due_date_offset_minutes;
  const dueDate = dueOffset ? new Date(now.getTime() + dueOffset * 60000).toISOString() : null;

  const result = db.prepare(`
    INSERT INTO todos (
      title, priority, due_date, completed, is_recurring, recurrence_pattern,
      reminder_minutes, last_notification_sent, created_at, updated_at
    )
    VALUES (?, ?, ?, 0, ?, ?, ?, NULL, ?, ?)
  `).run(
    template.title,
    template.priority,
    dueDate,
    template.is_recurring,
    template.recurrence_pattern,
    template.reminder_minutes,
    nowIso,
    nowIso
  );

  const todoId = result.lastInsertRowid;
  const tagIds = template.tag_ids_json ? JSON.parse(template.tag_ids_json) : [];
  const subtasks = template.subtasks_json ? JSON.parse(template.subtasks_json) : [];

  const linkTagStmt = db.prepare('INSERT OR IGNORE INTO todo_tags (todo_id, tag_id) VALUES (?, ?)');
  for (const tagId of tagIds) {
    linkTagStmt.run(todoId, Number(tagId));
  }

  const insertSubtaskStmt = db.prepare(`
    INSERT INTO subtasks (todo_id, title, completed, position, created_at, updated_at)
    VALUES (?, ?, 0, ?, ?, ?)
  `);
  for (const subtask of subtasks) {
    insertSubtaskStmt.run(todoId, subtask.title, subtask.position || 0, nowIso, nowIso);
  }

  const todo = getTodoById(todoId);
  res.status(201).json(todo);
});

app.get('/api/notifications/check', (_req, res) => {
  const now = new Date().toISOString();
  const rows = db.prepare(`
    SELECT id, title, due_date, reminder_minutes, last_notification_sent
    FROM todos
    WHERE completed = 0
      AND due_date IS NOT NULL
      AND reminder_minutes IS NOT NULL
      AND (last_notification_sent IS NULL)
  `).all();

  const due = rows.filter((row) => {
    const dueMs = new Date(row.due_date).getTime();
    const reminderAt = dueMs - Number(row.reminder_minutes) * 60000;
    return Date.now() >= reminderAt;
  });

  res.json({ now, due });
});

app.get('/api/todos/export', (_req, res) => {
  const todos = db.prepare('SELECT * FROM todos ORDER BY id ASC').all();
  const subtasks = db.prepare('SELECT * FROM subtasks ORDER BY id ASC').all();
  const tags = db.prepare('SELECT * FROM tags ORDER BY id ASC').all();
  const todoTags = db.prepare('SELECT * FROM todo_tags ORDER BY todo_id ASC, tag_id ASC').all();
  const templates = db.prepare('SELECT * FROM templates ORDER BY id ASC').all();

  res.json({
    version: 1,
    exportedAt: new Date().toISOString(),
    todos,
    subtasks,
    tags,
    todoTags,
    templates
  });
});

app.post('/api/todos/import', (req, res) => {
  const payload = req.body;
  if (!payload || payload.version !== 1) {
    res.status(400).json({ error: 'Invalid import payload' });
    return;
  }

  const todos = Array.isArray(payload.todos) ? payload.todos : [];
  const subtasks = Array.isArray(payload.subtasks) ? payload.subtasks : [];
  const tags = Array.isArray(payload.tags) ? payload.tags : [];
  const todoTags = Array.isArray(payload.todoTags) ? payload.todoTags : [];
  const templates = Array.isArray(payload.templates) ? payload.templates : [];

  const now = new Date().toISOString();
  const todoIdMap = new Map();
  const tagIdMap = new Map();

  const insertTodo = db.prepare(`
    INSERT INTO todos (
      title, priority, due_date, completed, is_recurring, recurrence_pattern,
      reminder_minutes, last_notification_sent, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertTag = db.prepare('INSERT OR IGNORE INTO tags (name, color, created_at, updated_at) VALUES (?, ?, ?, ?)');
  const getTagByName = db.prepare('SELECT id FROM tags WHERE name = ?');
  const insertSubtask = db.prepare(`
    INSERT INTO subtasks (todo_id, title, completed, position, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const linkStmt = db.prepare('INSERT OR IGNORE INTO todo_tags (todo_id, tag_id) VALUES (?, ?)');
  const insertTemplate = db.prepare(`
    INSERT INTO templates (
      name, description, category, title, priority, is_recurring, recurrence_pattern,
      reminder_minutes, due_date_offset_minutes, tag_ids_json, subtasks_json, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const transaction = db.transaction(() => {
    for (const todo of todos) {
      const result = insertTodo.run(
        String(todo.title || '').trim() || 'Imported Todo',
        PRIORITIES.has(todo.priority) ? todo.priority : 'medium',
        todo.due_date || null,
        todo.completed ? 1 : 0,
        todo.is_recurring ? 1 : 0,
        todo.recurrence_pattern || null,
        todo.reminder_minutes ?? null,
        todo.last_notification_sent ?? null,
        now,
        now
      );
      todoIdMap.set(todo.id, result.lastInsertRowid);
    }

    for (const tag of tags) {
      insertTag.run(String(tag.name || '').trim() || `tag-${tag.id}`, tag.color || '#0f766e', now, now);
      const found = getTagByName.get(String(tag.name || '').trim() || `tag-${tag.id}`);
      if (found) {
        tagIdMap.set(tag.id, found.id);
      }
    }

    for (const subtask of subtasks) {
      const mappedTodoId = todoIdMap.get(subtask.todo_id);
      if (!mappedTodoId) continue;
      insertSubtask.run(
        mappedTodoId,
        String(subtask.title || '').trim() || 'Imported subtask',
        subtask.completed ? 1 : 0,
        subtask.position || 0,
        now,
        now
      );
    }

    for (const row of todoTags) {
      const mappedTodoId = todoIdMap.get(row.todo_id);
      const mappedTagId = tagIdMap.get(row.tag_id);
      if (!mappedTodoId || !mappedTagId) continue;
      linkStmt.run(mappedTodoId, mappedTagId);
    }

    for (const template of templates) {
      insertTemplate.run(
        String(template.name || '').trim() || 'Imported Template',
        template.description || '',
        template.category || 'general',
        template.title || 'Imported Todo',
        PRIORITIES.has(template.priority) ? template.priority : 'medium',
        template.is_recurring ? 1 : 0,
        template.recurrence_pattern || null,
        template.reminder_minutes ?? null,
        template.due_date_offset_minutes ?? null,
        template.tag_ids_json || '[]',
        template.subtasks_json || '[]',
        now,
        now
      );
    }
  });

  transaction();
  res.json({
    ok: true,
    imported: {
      todos: todos.length,
      subtasks: subtasks.length,
      tags: tags.length,
      todoTags: todoTags.length,
      templates: templates.length
    }
  });
});

app.get('/api/holidays', (_req, res) => {
  const rows = db.prepare('SELECT date, name FROM holidays ORDER BY date ASC').all();
  res.json(rows);
});

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Todo app backend running at http://localhost:${PORT}`);
});
