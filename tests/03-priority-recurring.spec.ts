import { expect, test } from '@playwright/test';
import { login } from './helpers';

test('priority and recurring behavior', async ({ page }) => {
  await login(page, 'priority-user');

  const title = `recurring-${Date.now()}`;
  const due = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
  const pad = (v: number) => String(v).padStart(2, '0');
  const value = `${due.getFullYear()}-${pad(due.getMonth() + 1)}-${pad(due.getDate())}T${pad(due.getHours())}:${pad(due.getMinutes())}`;

  await page.getByTestId('todo-title-input').fill(title);
  await page.getByTestId('todo-priority-select').selectOption('high');
  await page.getByTestId('todo-due-date-input').fill(value);
  await page.getByTestId('todo-recurring-checkbox').check();
  await page.getByTestId('todo-recurrence-select').selectOption('daily');
  await page.getByTestId('add-todo-button').click();

  const item = page.getByTestId('todo-item').filter({ has: page.getByTestId('todo-title').filter({ hasText: title }) }).first();
  await expect(item).toBeVisible();
  await expect(item.getByText('daily')).toBeVisible();

  await item.getByTestId('todo-complete-checkbox').click();
  await expect(page.getByText('Completed')).toBeVisible();

  await page.getByTestId('priority-filter-select').selectOption('high');
  await expect(page.getByTestId('todo-item').first()).toBeVisible();
});
