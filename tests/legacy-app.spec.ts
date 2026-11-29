import { expect, test } from '@playwright/test';
import { load } from 'cheerio';

test.use({ colorScheme: 'light' });

function useLegacyModule($: ReturnType<typeof load>, component: string, hash: string) {
  const entry = `${component}.astro_astro_type_script_index_0_lang.`;
  const script = $(`script[src*="/${entry}"]`);
  expect(script).toHaveLength(1);
  const src = script.attr('src')!;
  script.attr('src', `${src.slice(0, src.lastIndexOf('/') + 1)}${entry}${hash}.js`);
}

test('a cached homepage still initializes the toolbar from its older app URL', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  for (const hash of ['CBCfftZi', 'CoC6AqVE', 'CcmrGv-a', 'DWmBzEqv']) {
    await page.route(/\?cached-app$/, async (route) => {
      const response = await route.fetch();
      const $ = load(await response.text());
      useLegacyModule($, 'Base', hash);
      if (hash === 'CBCfftZi') $('#page-reading-controls').remove();
      await route.fulfill({ response, body: $.html() });
    });
    await page.goto('./?cached-app');
    await page.getByRole('button', { name: '切换为暗夜主题' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.getByRole('button', { name: '搜索文章' }).click();
    await expect(page.getByRole('dialog', { name: '搜索文章' })).toBeVisible();
    await page.getByRole('button', { name: '关闭搜索' }).click();
    await page.getByRole('button', { name: '切换为白天主题' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.unroute(/\?cached-app$/);
  }
  expect(errors).toEqual([]);
});

test('a cached About page keeps its toolbar and section navigation with older module URLs', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  for (const hash of ['BF_GsXzy', 'Ces7WOlP', 'CBnQ3owV', 'BdrikKgr']) {
    await page.route(/\?cached-section$/, async (route) => {
      const response = await route.fetch();
      const $ = load(await response.text());
      useLegacyModule($, 'Base', 'CcmrGv-a');
      useLegacyModule($, 'SectionRouter', hash);
      await route.fulfill({ response, body: $.html() });
    });
    await page.goto('about/?cached-section');
    const theme = page.locator('#theme-toggle');
    const originalThemeButton = await theme.elementHandle();
    await theme.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    await page.getByRole('link', { name: '干了啥' }).click();
    await expect(page.getByRole('heading', { name: '干了啥', exact: true })).toBeVisible();
    expect(await originalThemeButton!.evaluate((button) => button.isConnected)).toBe(true);
    await theme.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.getByRole('button', { name: '搜索文章' }).click();
    await expect(page.getByRole('dialog', { name: '搜索文章' })).toBeVisible();
    await page.unroute(/\?cached-section$/);
  }
  expect(errors).toEqual([]);
});
