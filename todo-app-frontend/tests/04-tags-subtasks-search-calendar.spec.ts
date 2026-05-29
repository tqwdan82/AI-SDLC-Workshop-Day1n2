import { expect, test } from '@playwright/test';
import { createTodo, login } from './helpers';

test('tags, subtasks, search, and calendar', async ({ page }) => {
  await login(page, 'feature-user');

  const tagName = `Tag${Date.now().toString().slice(-4)}`;
  await page.locator('#tag-name').fill(tagName);
  await page.getByTestId('add-tag-button').click();
  await expect(page.getByText(tagName).first()).toBeVisible();

  const title = `feature-${Date.now()}`;
  await createTodo(page, title, 'medium');
  const todo = page.getByTestId('todo-item').filter({ has: page.getByTestId('todo-title').filter({ hasText: title }) }).first();
  await expect(todo).toBeVisible();
  await expect(todo.getByTestId('todo-title')).toContainText(title);

  await todo.getByRole('button', { name: new RegExp(`Link ${tagName}`) }).click();
  await expect(todo.getByText(tagName)).toBeVisible();

  await todo.getByText('Subtasks').click();
  const subtaskInput = todo.locator('input[placeholder="New subtask"]');
  await subtaskInput.fill('subtask A');
  await subtaskInput.press('Enter');
  await expect(todo.getByText('subtask A')).toBeVisible();

  await page.getByTestId('search-input').fill(title);
  await page.waitForTimeout(350);
  await expect(page.getByTestId('todo-item').first()).toBeVisible();

  await page.getByRole('link', { name: 'Calendar' }).click();
  await expect(page).toHaveURL(/\/calendar\?month=\d{4}-\d{2}/);
  await expect(page.getByRole('heading', { name: 'Calendar View' })).toBeVisible();
});
