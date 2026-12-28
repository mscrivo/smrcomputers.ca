import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from '@playwright/test';
import { site } from '../src/data/site';

const email = `${site.emailUser}@${new URL(site.url).hostname}`;

test.describe('home page smoke tests', () => {
  test('renders the hero, brand, and every service card', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle(/SMR Computer Services/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Computer & network help');

    // Logo loads in the header.
    await expect(page.locator('.brand img')).toBeVisible();

    // Every service from src/data/site.ts is rendered.
    for (const title of [
      'Custom PC Builds',
      'Network Installations & Upgrades',
      'Home & Business Surveillance',
      'Remote Support',
      'Website Creation & Maintenance',
      'Custom Small Business Software',
    ]) {
      await expect(page.getByRole('heading', { name: title })).toBeVisible();
    }
  });

  test('links through to the UniFi service page', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('link', { name: 'More about UniFi network installs' }).click();
    await expect(page).toHaveURL(/\/unifi-network-installation$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'UniFi network installation'
    );
  });

  test('service card links through to the custom PC builds page', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('link', { name: 'Learn more about Custom PC Builds' }).click();
    await expect(page).toHaveURL(/\/custom-pc-builds$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Custom PC builds');
  });

  test('service card links through to the websites page with client work', async ({ page }) => {
    await page.goto('/');

    await page
      .getByRole('link', { name: 'Learn more about Website Creation & Maintenance' })
      .click();
    await expect(page).toHaveURL(/\/website-design$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Small business websites');
    for (const client of ['Firenze Shoes', 'Whimsy Street Treats']) {
      await expect(page.getByRole('heading', { name: client })).toBeVisible();
    }
  });

  test('service card links through to the custom software page', async ({ page }) => {
    await page.goto('/');

    await page
      .getByRole('link', { name: 'Learn more about Custom Small Business Software' })
      .click();
    await expect(page).toHaveURL(/\/custom-software$/);
    await expect(page.getByRole('heading', { name: 'Outlook on the Desktop' })).toBeVisible();
  });

  test('custom software page links through to photo-cull and its install commands', async ({
    page,
  }) => {
    await page.goto('/custom-software');

    await page.getByRole('link', { name: 'More about photo-cull' }).click();
    await expect(page).toHaveURL(/\/photo-cull$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('duplicate and blurry');

    await page.getByRole('link', { name: 'Install photo-cull' }).click();
    await expect(page).toHaveURL(/#install$/);
    for (const script of ['install.ps1', 'install.sh']) {
      await expect(page.locator('pre', { hasText: script })).toBeVisible();
    }
  });

  test('never ships the email address in the built output', () => {
    const files = readdirSync('dist', { recursive: true, withFileTypes: true }).filter((f) =>
      f.isFile()
    );
    expect(files.length).toBeGreaterThan(0);
    const leaks = files
      .map((f) => join(f.parentPath, f.name))
      .filter((path) => readFileSync(path, 'utf8').includes(email));
    expect(leaks).toEqual([]);
  });

  test('reveals the email address only when the contact button is clicked', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { name: 'Have a project in mind?' })).toBeVisible();
    expect(await page.content()).not.toContain(email);

    await page.getByRole('link', { name: 'Email me' }).click();
    await expect(page.getByRole('link', { name: `Email ${email}` })).toHaveAttribute(
      'href',
      `mailto:${email}`
    );
  });
});
