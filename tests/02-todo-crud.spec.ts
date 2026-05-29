import { expect, test } from '@playwright/test';
import { createTodo, login } from './helpers';

test('todo CRUD flow works', async ({ page }) => {
  await login(page, 'crud-user');

  const title = `crud-${Date.now()}`;
  await createTodo(page, title, 'high');
  const todoItem = page.getByTestId('todo-item').filter({ has: page.getByTestId('todo-title').filter({ hasText: title }) }).first();
  await expect(todoItem).toBeVisible();

  page.once('dialog', (dialog) => dialog.accept('edited title'));
  await todoItem.getByTestId('edit-todo-button').click();
  await expect(page.getByTestId('todo-title').filter({ hasText: 'edited title' }).first()).toBeVisible();

  const editedItem = page.getByTestId('todo-item').filter({ has: page.getByTestId('todo-title').filter({ hasText: 'edited title' }) }).first();
  await editedItem.getByTestId('todo-complete-checkbox').click();
  await expect(page.getByText('Completed')).toBeVisible();

  page.once('dialog', (dialog) => dialog.accept());
  await editedItem.getByTestId('delete-todo-button').click();
});
