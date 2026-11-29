import { expect, test, type Locator } from '@playwright/test';

const classicTest = test.extend({
  launchOptions: async ({ launchOptions }, use) => {
    await use({
      ...launchOptions,
      ignoreDefaultArgs: ['--hide-scrollbars'],
      args: ['--disable-features=OverlayScrollbar,FluentOverlayScrollbar'],
    });
  },
});

async function expectCentered(locator: Locator) {
  const offset = await locator.evaluate((element) => {
    const { left, width } = element.getBoundingClientRect();
    return Math.abs(left + width / 2 - window.innerWidth / 2);
  });
  expect(offset).toBeLessThan(1);
}

test('the header stays centered where its width reaches the desktop limit', async ({ page }) => {
  await page.setViewportSize({ width: 1300, height: 805 });
  for (const path of ['./', 'about/']) {
    await page.goto(path);
    await expectCentered(page.locator('.site-header'));
  }
});

classicTest.describe('with classic scrollbars', () => {
  classicTest.use({ isMobile: false });

  classicTest(
    'the header and cover title stay centered with a wide scrollbar gutter',
    async ({ page }) => {
      await page.setViewportSize({ width: 1400, height: 805 });
      await page.goto('./');
      await page.addStyleTag({ content: '::-webkit-scrollbar { width: 54px; }' });
      const reservedWidth = await page
        .locator('body')
        .evaluate((body) => innerWidth - body.clientWidth);
      expect(reservedWidth).toBeGreaterThanOrEqual(54);
      await expectCentered(page.locator('.site-header'));
      await expectCentered(page.getByRole('heading', { level: 1 }));
    },
  );
});

test('the photography cover keeps its landscape aspect ratio on a narrow screen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 805 });
  await page.goto('categories/art/');
  const cover = page.locator('.photo-frame img');
  await expect(cover).toBeVisible();
  const ratio = await cover.evaluate((image) => image.clientWidth / image.clientHeight);
  expect(ratio).toBeCloseTo(1.5, 1);
});

test('article summaries display the focus outline inside the card', async ({ page }) => {
  await page.goto('categories/updates/');
  await page.keyboard.press('Tab');
  const summary = page.locator('.article-card summary').first();
  await summary.focus();
  await expect(summary).toBeFocused();
  await expect(summary).toHaveCSS('outline-style', 'solid');
  await expect(summary).toHaveCSS('outline-offset', '-4px');
});
