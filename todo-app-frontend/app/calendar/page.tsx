'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { listHolidays, listTodos } from '@/lib/api-client';
import { buildCalendarGrid, formatMonthKey, formatMonthLabel, parseMonthKey, ymd } from '@/lib/calendar';
import { formatSingaporeDate, getSingaporeNow } from '@/lib/timezone';
import { Todo } from '@/lib/types';

export default function CalendarPage() {
  const now = getSingaporeNow();
  const [baseDate, setBaseDate] = useState(new Date(Date.UTC(now.getFullYear(), now.getMonth(), 1)));
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [holidays, setHolidays] = useState<Array<{ date: string; name: string }>>([]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const parsed = parseMonthKey(params.get('month'));
    if (parsed) {
      setBaseDate(parsed);
    }
  }, []);

  useEffect(() => {
    listTodos().then(setTodos).catch(() => setTodos([]));
    listHolidays().then(setHolidays).catch(() => setHolidays([]));
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const current = params.get('month') || '';
    const target = formatMonthKey(baseDate);
    if (current === target) {
      return;
    }
    params.set('month', target);
    const next = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState({}, '', next);
  }, [baseDate]);

  const days = useMemo(() => buildCalendarGrid(baseDate), [baseDate]);

  const dayMap = useMemo(() => {
    const map = new Map<string, Todo[]>();
    todos.forEach((todo) => {
      if (!todo.dueDate) return;
      const key = ymd(new Date(todo.dueDate));
      const current = map.get(key) ?? [];
      current.push(todo);
      map.set(key, current);
    });
    return map;
  }, [todos]);

  const selectedTodos = selectedDay ? dayMap.get(selectedDay) ?? [] : [];
  const holidayMap = useMemo(() => {
    return new Map(holidays.map((entry) => [entry.date, entry.name]));
  }, [holidays]);

  const todayKey = ymd(getSingaporeNow());

  return (
    <main className="shell stack">
      <section className="hero">
        <div>
          <h1>Calendar View</h1>
          <p>Monthly scheduling with due-date mapping.</p>
        </div>
        <Link className="chip" href="/">Back to Todos</Link>
      </section>

      <section className="card stack">
        <div className="row space-between">
          <div className="row" style={{ width: 'fit-content' }}>
            <button
              className="btn-alt"
              style={{ width: 'auto' }}
              onClick={() => setBaseDate((current) => new Date(Date.UTC(current.getUTCFullYear(), current.getUTCMonth() - 1, 1)))}
            >
              Prev
            </button>
            <button
              className="btn-alt"
              style={{ width: 'auto' }}
              onClick={() => setBaseDate((current) => new Date(Date.UTC(current.getUTCFullYear(), current.getUTCMonth() + 1, 1)))}
            >
              Next
            </button>
            <button
              className="btn"
              style={{ width: 'auto' }}
              onClick={() => {
                const nowDate = getSingaporeNow();
                setBaseDate(new Date(Date.UTC(nowDate.getFullYear(), nowDate.getMonth(), 1)));
              }}
            >
              Today
            </button>
          </div>
          <strong>{formatMonthLabel(baseDate)}</strong>
        </div>

        <div className="calendar-grid" style={{ fontWeight: 700, color: 'var(--muted)' }}>
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div key={day}>{day}</div>
          ))}
        </div>

        <div className="calendar-grid">
          {days.map((day) => {
            const key = ymd(day);
            const inMonth = day.getUTCMonth() === baseDate.getUTCMonth();
            const items = dayMap.get(key) ?? [];
            const holiday = holidayMap.get(key);
            return (
              <button
                key={key}
                className={`day ${key === todayKey ? 'today' : ''}`}
                style={{ opacity: inMonth ? 1 : 0.42, textAlign: 'left' }}
                onClick={() => setSelectedDay(key)}
              >
                <div className="num">{day.getUTCDate()}</div>
                <div className="chips" style={{ marginTop: 6 }}>
                  {holiday ? <span className="chip" style={{ borderColor: '#b45309' }}>{holiday}</span> : null}
                  {items.slice(0, 3).map((todo) => (
                    <span key={todo.id} className="chip">{todo.title}</span>
                  ))}
                </div>
                {items.length > 3 ? <p className="meta">+{items.length - 3} more</p> : null}
              </button>
            );
          })}
        </div>
      </section>

      {selectedDay ? (
        <section className="card stack">
          <div className="row space-between">
            <h2 style={{ margin: 0 }}>Todos on {selectedDay}</h2>
            <button className="btn-alt" style={{ width: 'auto' }} onClick={() => setSelectedDay(null)}>Close</button>
          </div>

          {selectedTodos.length === 0 ? <p className="muted" style={{ margin: 0 }}>No todos due on this day.</p> : null}
          {selectedTodos.map((todo) => (
            <article key={todo.id} className="todo-item">
              <strong>{todo.title}</strong>
              <p className="meta" style={{ marginBottom: 0 }}>Due: {formatSingaporeDate(todo.dueDate)}</p>
            </article>
          ))}
        </section>
      ) : null}
    </main>
  );
}
