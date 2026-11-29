import { test, expect } from '@playwright/test';

test('an article opened before the app loads starts loading when the app is ready', async ({
  page,
}) => {
  const { promise, resolve } = Promise.withResolvers<void>();
  await page.route('**/Base.astro_astro_type_script_index_0_lang.*.js', async (route) => {
    await promise;
    await route.continue();
  });
  const card = page.locator('details[data-article]').first();
  try {
    await page.goto('categories/updates/', { waitUntil: 'commit' });
    await card.evaluate((article) => {
      article.addEventListener('toggle', () => (article.dataset.toggled = 'true'), { once: true });
    });
    await card.locator('summary').click();
    await expect(card).toHaveAttribute('open', '');
    await expect(card).toHaveAttribute('data-toggled', 'true');
  } finally {
    resolve();
  }
  await expect(card.locator('.prose')).toBeVisible();
});

test('reading progress reaches the end of both short and long articles', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  const progress = page.getByRole('progressbar', { name: '阅读进度' });

  await page.goto('posts/exam-2025-12-18/');
  await page.evaluate(() => document.fonts.ready);
  await expect(progress).toHaveAttribute('aria-valuenow', '100');

  await page.goto('posts/updates-2026-03-10/');
  await page.evaluate(() => document.fonts.ready);
  const initial = Number(await progress.getAttribute('aria-valuenow'));
  expect(initial).toBeGreaterThan(0);
  expect(initial).toBeLessThan(100);
  const barScale = () =>
    progress.evaluate((bar) => new DOMMatrixReadOnly(getComputedStyle(bar).transform).a);
  const initialScale = await barScale();

  await page.getByRole('button', { name: '阅读设置' }).click();
  await page.getByRole('button', { name: '增大字体' }).click();
  await expect.poll(barScale).toBeLessThan(initialScale);

  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(progress).toHaveAttribute('aria-valuenow', '100');
});

test('immersive reading opens a different article at its beginning', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 650 });
  await page.goto('categories/updates/');
  const dialog = page.getByRole('dialog');
  const openArticle = async (slug: string, title: string) => {
    const card = page.locator(`details[data-article="${slug}"]`);
    await card.locator('summary').click();
    await card.getByRole('button', { name: '沉浸阅读' }).click();
    await expect(dialog.getByRole('heading', { name: title, exact: true })).toBeInViewport();
  };

  await openArticle('updates-2026-03-10', '26-3-10 网站全面升级');
  expect(
    await dialog.evaluate((element) => {
      element.scrollTop = 700;
      return element.scrollTop;
    }),
  ).toBe(700);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();

  await openArticle('updates-2025-05-25', '近期博客主要更新纪要');
  expect(await dialog.evaluate((element) => element.scrollTop)).toBe(0);
});
