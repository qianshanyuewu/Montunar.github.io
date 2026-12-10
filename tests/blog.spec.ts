import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { load } from 'cheerio';
const base = '/Montunar.github.io/';
test('the project plan opens with the keyboard and closes from the same milestone', async ({ page }) => {
  await page.goto('who-i-am/');
  const toggle = page.locator('.plan-disclosure > summary');
  const plan = page.locator('#scene-guard-plan');
  await expect(plan).toBeHidden();
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(plan.getByRole('heading', { name: '文献依据' })).toBeVisible();
  await toggle.click();
  await expect(plan).toBeHidden();
});

test('the cover has no navigation menu and opens the journal with all four section links', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('./');
  const navigation = page.getByRole('navigation', { name: '主导航' });
  const links = ['慢慢谈说', '干了啥', 'Who i am', '关于'];
  await expect(page.locator('.site-header')).toHaveCount(0);
  await expect(navigation).toHaveCount(0);
  await page.getByRole('link', { name: /进入博客/ }).click();
  await expect(page).toHaveURL(/\/journal\/$/);
  await expect(navigation.getByRole('link')).toHaveText(links);
  await navigation.getByRole('link', { name: 'Who i am' }).click();
  await expect(page.locator('main h2')).toHaveText(['Projects', 'Technical Skills']);
  await navigation.getByRole('link', { name: '慢慢谈说' }).click();
  await expect(page.locator('.notebook-label')).toHaveText(['艺术与创意', '思考与探索']);
  await expect(navigation.getByRole('link')).toHaveText(links);
  await expect(page.getByRole('contentinfo')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('section changes restore the destination menu without outlining the reading area', async ({
  page,
}) => {
  await page.goto('journal/');
  const navigation = page.getByRole('navigation', { name: '主导航' });
  // A tab with older navigation must pick up the menu from the incoming page.
  await navigation.getByRole('link', { name: 'Who i am' }).evaluate((link) => link.remove());
  await navigation.getByRole('link', { name: '慢慢谈说' }).click();
  const resume = navigation.getByRole('link', { name: 'Who i am' });
  await expect(resume).toBeVisible();
  const main = page.getByRole('main');
  await expect(main).toBeFocused();
  await expect(main).toHaveCSS('outline-style', 'none');

  await page.keyboard.press('Shift+Tab');
  const about = navigation.getByRole('link', { name: '关于' });
  await expect(about).toBeFocused();
  await expect(about).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Shift+Tab');
  await expect(resume).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main h2')).toHaveText(['Projects', 'Technical Skills']);
  await expect(main).toBeFocused();
  await expect(main).toHaveCSS('outline-style', 'none');
});

test('About keeps its layout on direct entry and when a cached page references retired assets', async ({
  page,
  request,
}) => {
  for (const file of [
    'Base.BsOCHANE.css',
    'Base.PlhS-_lW.css',
    'Base.SNl5_Mcb.css',
    'Base.jnesQTg_.css',
  ]) {
    const response = await request.get(`_astro/${file}`);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('text/css');
    expect(await response.text()).toContain('.about-card');
  }
  await page.route('**/*.css', (route) => route.abort());
  const author = page.getByRole('heading', { name: '关于作者' });
  const checkLayout = async () => {
    await expect(author).toBeInViewport();
    await expect(page.locator('#background-canvas')).toHaveCSS('position', 'fixed');
    await expect(page.locator('.skip-link')).not.toBeInViewport();
    await expect(page.getByRole('navigation', { name: '主导航' })).toBeInViewport();
  };
  await page.goto('about/');
  await checkLayout();

  await page.goto('who-i-am/');
  const staleModule = `${base}_astro/SectionRouter.astro.retired.js`;
  const staleRequests: string[] = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname === staleModule) staleRequests.push(request.url());
  });
  await page.route('**/about/', async (route) => {
    const response = await route.fetch();
    const $ = load(await response.text());
    $('style[data-site-styles]').replaceWith('<link rel="stylesheet" href="retired.css">');
    $('head script[src*="/SectionRouter.astro"]').attr('src', staleModule);
    await route.fulfill({ response, body: $.html() });
  });
  const link = page.getByRole('navigation', { name: '主导航' }).getByRole('link', { name: '关于' });
  await link.click();
  await expect(link).toHaveAttribute('aria-current', 'page');
  await checkLayout();
  await page.goBack();
  await expect(page.locator('main h2')).toHaveText(['Projects', 'Technical Skills']);
  await page.goForward();
  await checkLayout();
  expect(staleRequests).toEqual([]);
});

test('section switches keep the document, playback and reading position', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('who-i-am/');
  const documentRequests: string[] = [];
  page.on('request', (request) => {
    if (request.isNavigationRequest()) documentRequests.push(request.url());
  });
  const navigation = page.getByRole('navigation', { name: '主导航' });
  const player = await page.locator('audio').elementHandle();
  await page.locator('#music-toggle').click();
  await expect(page.locator('#music-toggle')).toHaveAttribute('aria-pressed', 'true');
  await navigation.getByRole('link', { name: '干了啥' }).click();
  const card = page.locator('details[data-article]').first();
  await card.locator('summary').click();
  await expect(card.locator('.prose')).toBeVisible();
  const position = await page.evaluate(() => {
    window.scrollTo(0, 420);
    return window.scrollY;
  });
  expect(position).toBeGreaterThan(0);
  // Activate the link without the test driver scrolling the header back into view.
  await navigation
    .getByRole('link', { name: '关于' })
    .evaluate((link) => (link as HTMLElement).click());
  await expect(page.getByRole('heading', { name: '关于', exact: true })).toBeVisible();
  await expect(page).toHaveTitle(/^关于/);
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', /\/about\/$/);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await page.goBack();
  await expect(card.locator('.prose')).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(position);
  await page.goForward();
  await expect(navigation.getByRole('link', { name: '关于' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await navigation.getByRole('link', { name: '慢慢谈说' }).click();
  await expect(page.locator('.notebook-cover')).toHaveCount(2);
  await expect(page.locator('#music-toggle')).toHaveAttribute('aria-pressed', 'true');
  expect(
    await player!.evaluate((audio) => audio === document.querySelector('audio') && !audio.paused),
  ).toBe(true);
  expect(documentRequests).toEqual([]);
  expect(errors).toEqual([]);
});

test('Back and Forward restore each visit to the same section independently', async ({ page }) => {
  await page.goto('categories/updates/');
  const navigation = page.getByRole('navigation', { name: '主导航' });
  const card = page.locator('details[data-article]').first();
  await card.locator('summary').click();
  await expect(card.locator('.prose')).toBeVisible();
  await navigation.getByRole('link', { name: '关于' }).click();
  await expect(page).toHaveTitle(/^关于/);
  await navigation.getByRole('link', { name: '干了啥' }).click();
  await expect(card).not.toHaveAttribute('open');

  await page.goBack();
  await expect(page).toHaveTitle(/^关于/);
  await page.goBack();
  await expect(card.locator('.prose')).toBeVisible();
  await page.goForward();
  await expect(page).toHaveTitle(/^关于/);
  await page.goForward();
  await expect(card).not.toHaveAttribute('open');
});

test('the retired technology category is gone and its article remains searchable', async ({
  page,
  request,
}) => {
  expect((await request.get('categories/technology/')).status()).toBe(404);
  const sitemap = await (await request.get('sitemap-0.xml')).text();
  expect(sitemap).not.toContain('/categories/technology/');
  const index = await (await request.get('search-index.json')).json();
  expect(index.map((item: { category: string }) => item.category)).not.toContain('科技与未来');
  await page.goto('posts/technology-2025-05-23/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('智慧控制理论简谈');
  await expect(page.locator('.article-header .eyebrow')).toHaveAttribute('href', base + 'talking/');
  await expect(page.locator('.technical-entry-meta')).toContainText('研究记录');
  await expect(page.locator('.technical-tags')).toContainText('智能控制');
  await expect(page.locator('.article-toc')).toHaveCount(0);
  await expect(page.getByRole('link', { name: '点击查看完整研究报告 (PDF)' })).toHaveAttribute(
    'href',
    base + 'assets/documents/research_report.pdf',
  );
  await page.locator('#search-toggle').click();
  await page.locator('#search-input').fill('控制理论');
  await expect(
    page.locator('#search-results').getByRole('heading', { name: '智慧控制理论简谈' }),
  ).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  ).toBeTruthy();
});
test('the cover invitation works and the cover loads no music or original photography', async ({
  page,
}) => {
  const requests: string[] = [];
  const errors: string[] = [];
  page.on('request', (request) => requests.push(request.url()));
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('思考地方');
  await page.waitForLoadState('networkidle');
  expect(requests.filter((url) => url.includes('/audio/') || url.includes('/images/'))).toEqual([]);
  expect(requests.filter((url) => /home-(light|dark)\.webp/.test(url))).toHaveLength(1);
  expect(requests.filter((url) => !url.startsWith('http://127.0.0.1:4322/'))).toEqual([]);
  expect(errors).toEqual([]);
  await expect(page.locator('audio')).not.toHaveAttribute('src');
  await page.getByRole('link', { name: /进入博客/ }).click();
  await expect(page).toHaveURL(/\/journal\/$/);
  await page.getByRole('link', { name: '慢慢谈说', exact: true }).click();
  await expect(page.locator('.notebook-cover')).toHaveCount(2);
  await page.getByRole('link', { name: /思考与探索/ }).click();
  await expect(page).toHaveURL(/\/categories\/thinking\/$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/talking\/$/);
  await page.goForward();
  await expect(page).toHaveURL(/\/categories\/thinking\/$/);
});

test('every migrated article has a rendered direct page, metadata, search text and a valid fragment', async ({
  request,
}) => {
  const manifest = JSON.parse(await readFile('docs/migration-manifest.json', 'utf8'));
  const response = await request.get('search-index.json');
  expect(response.ok()).toBeTruthy();
  const index = await response.json();
  expect(index.length).toBeGreaterThanOrEqual(manifest.originalArticleCount);
  const results = await Promise.all(
    manifest.articles.map(async (entry: { slug: string; title: string; source: string }) => {
      const [page, fragment] = await Promise.all([
        request.get(`posts/${entry.slug}/`),
        request.get(`content/${entry.slug}.json`),
      ]);
      const html = await page.text();
      const payload = await fragment.json();
      const source = await readFile(entry.source, 'utf8');
      const phrases = Array.from(source.matchAll(/[\u4e00-\u9fff]{5,12}/g), (match) => match[0]);
      const samples = [phrases[0], phrases[Math.floor(phrases.length / 2)], phrases.at(-1)].filter(
        Boolean,
      );
      const renderedText = load(payload.html).text();
      return {
        slug: entry.slug,
        status: page.status(),
        fragmentStatus: fragment.status(),
        title: payload.title,
        expected: entry.title,
        canonical: html.includes(`https://qianshanyuewu.github.io${base}posts/${entry.slug}/`),
        prose: html.includes('id="article-prose"'),
        structured: html.includes('BlogPosting'),
        fragment: typeof payload.html === 'string' && payload.html.length > 10,
        sourceText:
          samples.length > 0 &&
          samples.every(
            (sample) =>
              renderedText.includes(sample) && load(html)('#article-prose').text().includes(sample),
          ),
        indexed: index.some(
          (x: { url: string; body: string }) =>
            x.url === `${base}posts/${entry.slug}/` && x.body.trim().length > 0,
        ),
      };
    }),
  );
  expect(
    results.filter(
      (r) =>
        r.status !== 200 ||
        r.fragmentStatus !== 200 ||
        r.title !== r.expected ||
        !r.canonical ||
        !r.prose ||
        !r.structured ||
        !r.fragment ||
        !r.sourceText ||
        !r.indexed,
    ),
  ).toEqual([]);
  expect(
    manifest.articles.find((x: { originalFilename: string }) =>
      x.originalFilename.includes('20251127_第七十八天'),
    ).slug,
  ).toBe('exam-2025-11-27');
  const report = await request.get('posts/technology-2025-05-23/');
  expect(await report.text()).toContain(`${base}assets/documents/research_report.pdf`);
  expect((await request.get('assets/documents/research_report.pdf')).status()).toBe(200);
  expect((await request.get('favicon.ico')).status()).toBe(200);
});

test('direct article refresh, adjacent articles, theme, font sizing and immersive reading', async ({
  page,
}) => {
  await page.goto('posts/thinking-2025-09-27/');
  const text = await page.locator('#article-prose').textContent();
  expect(text!.length).toBeGreaterThan(100);
  await page.reload();
  await expect(page.locator('#article-prose')).toHaveText(text!);
  const before = await page.locator('html').getAttribute('data-theme');
  await page.locator('#theme-toggle').click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute(
    'data-theme',
    before === 'dark' ? 'light' : 'dark',
  );
  await page.locator('#settings-toggle').click();
  const original = await page
    .locator('#article-prose')
    .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  await page.locator('#reading-settings [data-font="10"]').click();
  expect(
    await page
      .locator('#article-prose')
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize)),
  ).toBeGreaterThan(original);
  await page.locator('[data-immersive-page]').click();
  await expect(page.locator('#immersive-dialog')).toBeVisible();
  await expect(page.locator('#immersive-heading')).toHaveText('致某个网友');
  await expect(page.locator('#immersive-body')).toHaveText(text!);
  await page.keyboard.press('Escape');
  await expect(page.locator('#immersive-dialog')).not.toBeVisible();
  await expect(page.locator('html')).not.toHaveCSS('overflow', 'hidden');
  await page.locator('.article-pagination a').first().click();
  await expect(page.locator('#article-prose')).toBeVisible();
  expect(
    await page.locator('html').evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
  ).toBeTruthy();
});

test('full-text search updates after slow loading, navigates directly, and escapes input', async ({
  page,
  request,
}) => {
  const index = await (await request.get('search-index.json')).json();
  const entry = index.find((x: { body: string }) => x.body.length > 1000);
  const keyword = (entry.body.slice(200).match(/[\u4e00-\u9fff]{4,8}/g) as string[]).find(
    (word) => !entry.title.includes(word) && !entry.description.includes(word),
  )!;
  expect(keyword).toBeTruthy();
  await page.route('**/search-index.json', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 800));
    await route.continue();
  });
  await page.goto('./');
  await page.locator('#search-toggle').click();
  await page.locator('#search-input').fill(keyword);
  await expect(page.locator('#search-status')).toHaveText('正在加载搜索内容…');
  await expect(
    page.locator('#search-results').getByRole('heading', { name: entry.title, exact: true }),
  ).toBeVisible();
  await page
    .locator('#search-results')
    .getByRole('link')
    .filter({ has: page.getByRole('heading', { name: entry.title, exact: true }) })
    .click();
  await expect(page).toHaveURL(new RegExp(entry.url + '$'));
  await page.locator('#search-toggle').click();
  await page.locator('#search-input').fill('<img src=x onerror=alert(1)>');
  await expect(page.locator('#search-status')).toContainText('<img src=x onerror=alert(1)>');
  await expect(page.locator('#search-dialog img')).toHaveCount(0);
  await page.locator('#search-input').fill('99');
  await expect(
    page.locator('#search-results').getByRole('heading', { name: '第九十九天', exact: true }),
  ).toBeVisible();
  await page.locator('#search-input').fill('第99天');
  await expect(
    page.locator('#search-results').getByRole('heading', { name: '第九十九天', exact: true }),
  ).toBeVisible();
  for (const query of ['90', '第 ９０ 天']) {
    await page.locator('#search-input').fill(query);
    await expect(page.locator('#search-results h3').first()).toHaveText('第九十天');
  }
});

test('failed search indexing can be retried', async ({ page }) => {
  let attempts = 0;
  await page.route('**/search-index.json', async (route) => {
    attempts++;
    if (attempts <= 3) await route.fulfill({ status: 503, body: 'Unavailable' });
    else await route.continue();
  });
  await page.goto('./');
  await page.locator('#search-toggle').click();
  await page.locator('#search-input').fill('第七十八天');
  await expect(page.locator('#search-retry')).toBeVisible();
  expect(attempts).toBe(3);
  await page.locator('#search-retry').click();
  await expect(
    page.locator('#search-results').getByRole('heading', { name: '第七十八天', exact: true }),
  ).toBeVisible();
  expect(attempts).toBe(4);
});

test('failed article loading retries and does not cache an error', async ({ page }) => {
  let attempts = 0;
  await page.route('**/content/thinking-2025-09-27.json', async (route) => {
    attempts++;
    if (attempts <= 3) await route.fulfill({ status: 503, body: 'Unavailable' });
    else await route.continue();
  });
  await page.goto('categories/thinking/');
  const card = page.locator('[data-article="thinking-2025-09-27"]');
  await card.locator('summary').click();
  await expect(card.getByRole('button', { name: '重试加载' })).toBeVisible();
  expect(attempts).toBe(3);
  await card.getByRole('button', { name: '重试加载' }).click();
  await expect(card.locator('.prose')).toBeVisible();
  expect(attempts).toBe(4);
  await card.locator('summary').click();
  await card.locator('summary').click();
  await expect(card.locator('.prose')).toBeVisible();
  expect(attempts).toBe(4);
});

test('expand all loads every exam article with bounded concurrency', async ({ page, request }) => {
  const index = await (await request.get('search-index.json')).json();
  const count = index.filter(
    (entry: { category: string }) => entry.category === '考研100天记录',
  ).length;
  let pending = 0,
    maxPending = 0;
  const requests = new Set<string>();
  await page.route('**/content/exam-*.json', async (route) => {
    pending++;
    maxPending = Math.max(maxPending, pending);
    requests.add(route.request().url());
    const response = await route.fetch();
    await new Promise((resolve) => setTimeout(resolve, 100));
    await route.fulfill({ response });
    pending--;
  });
  await page.goto('categories/exam/');
  await expect(page.locator('details[data-article]')).toHaveCount(count);
  await page.locator('#settings-toggle').click();
  await page.locator('#expand-all-articles').click();
  await expect.poll(() => pending).toBeGreaterThan(0);
  await page.locator('#expand-all-articles').click();
  await expect(page.locator('details[open]')).toHaveCount(0);
  await expect.poll(() => pending).toBe(0);
  expect(requests.size).toBeLessThan(count);
  await page.locator('#expand-all-articles').click();
  await expect(page.locator('details[data-state="ready"]')).toHaveCount(count, { timeout: 20000 });
  expect(requests.size).toBe(count);
  expect(maxPending).toBeLessThanOrEqual(4);
  await expect(page.locator('details[open]')).toHaveCount(count);
  await page.locator('#expand-all-articles').click();
  await expect(page.locator('details[open]')).toHaveCount(0);
});

test('music is opt-in, playable and can recover after a failed request', async ({ page }) => {
  let fail = true;
  let requests = 0;
  await page.route('**/audio/canon.mp3', async (route) => {
    requests++;
    if (fail) await route.abort();
    else await route.continue();
  });
  await page.goto('./');
  expect(requests).toBe(0);
  await page.locator('#music-toggle').click();
  await expect(page.locator('#tool-status')).toContainText('重试');
  fail = false;
  await page.locator('#music-toggle').click();
  await expect(page.locator('#music-toggle')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#music-toggle').click();
  await expect(page.locator('#music-toggle')).toHaveAttribute('aria-pressed', 'false');
  expect(requests).toBeGreaterThanOrEqual(2);
});

test('music resumes its position after same-tab navigation', async ({ page }) => {
  await page.goto('./');
  await page.locator('#music-toggle').click();
  await expect(page.locator('#music-toggle')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#music-toggle')).toBeEnabled();
  await page.locator('audio').evaluate(
    (audio: HTMLAudioElement) =>
      new Promise<void>((resolve) => {
        audio.addEventListener('seeked', () => resolve(), { once: true });
        audio.currentTime = 3;
      }),
  );
  await page.getByRole('link', { name: /进入博客/ }).click();
  await expect(page.locator('#music-toggle')).toHaveAttribute('aria-pressed', 'true');
  await expect
    .poll(() => page.locator('audio').evaluate((audio: HTMLAudioElement) => audio.currentTime))
    .toBeGreaterThanOrEqual(3);
});

test('system dark theme loads only its matching homepage animation', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  const requests: string[] = [];
  page.on('request', (request) => requests.push(request.url()));
  await page.goto('./');
  await page.waitForLoadState('networkidle');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(requests.filter((url) => /home-(light|dark)\.webp/.test(url))).toHaveLength(1);
  expect(requests.some((url) => url.includes('/home-dark.webp'))).toBeTruthy();
});

test('photographs preserve descriptions and original image links; reduced motion and layout work', async ({
  page,
  request,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  await page.waitForLoadState('networkidle');
  expect(
    await page.locator('.home-visual').evaluate((el) => getComputedStyle(el).backgroundImage),
  ).toContain('home-poster.webp');
  await page.goto('photography/');
  await expect(page.locator('.photo-grid img')).toHaveCount(6);
  await expect(page.locator('.photo-grid figcaption').first()).toContainText('白云');
  expect((await request.get('images/a.jpg')).ok()).toBeTruthy();
  await expect(page.locator('.photo-grid a').first()).toHaveAttribute(
    'href',
    `${base}images/a.jpg`,
  );
  for (const path of ['talking/', 'categories/updates/', 'categories/art/', 'about/']) {
    await page.goto(path);
    expect(
      await page.locator('html').evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
    ).toBeTruthy();
  }
  await page.goto('missing-page/');
  expect(await page.locator('h1').textContent()).toContain('暂时不在这里');
});
