export type Priority = 'high' | 'medium' | 'low';
export type RecurrencePattern = 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface Subtask {
  id: number;
  title: string;
  completed: boolean;
  position: number;
}

export interface Tag {
  id: number;
  name: string;
  color: string;
}

export interface Todo {
  id: number;
  title: string;
  completed: boolean;
  priority: Priority;
  dueDate: string | null;
  isRecurring: boolean;
  recurrencePattern: RecurrencePattern | null;
  reminderMinutes: number | null;
  lastNotificationSent: string | null;
  tagIds: number[];
  subtasks: Subtask[];
  createdAt: string;
  updatedAt: string;
}

export interface Template {
  id: number;
  name: string;
  description: string;
  category: string;
  title: string;
  priority: Priority;
  isRecurring: boolean;
  recurrencePattern: RecurrencePattern | null;
  reminderMinutes: number | null;
  dueDateOffsetMinutes: number | null;
  tagIds: number[];
  subtasks: Array<Pick<Subtask, 'title' | 'position'>>;
  createdAt: string;
}

export interface Session {
  username: string;
  createdAt: string;
}
