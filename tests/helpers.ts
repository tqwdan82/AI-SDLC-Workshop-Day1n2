import { Page } from '@playwright/test';

export async function login(page: Page, username = 'tester') {
  await page.goto('/login');
  await page.getByTestId('username-input').fill(username);
  await page.getByTestId('login-submit').click();
  await page.waitForURL('/');
}

export async function createTodo(page: Page, title: string, priority = 'medium') {
  await page.getByTestId('todo-title-input').fill(title);
  await page.getByTestId('todo-priority-select').selectOption(priority);
  await page.getByTestId('add-todo-button').click();
}
