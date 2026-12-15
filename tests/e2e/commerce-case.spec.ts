import { expect, test, type Page } from '@playwright/test';

const casePath = '/@dessi/agentic-commerce';
const caseTitle = 'Can a shopping agent find and understand your product?';
const scoreDisclosure =
  'Learning scores are heuristic. They do not estimate the probability of commercial success.';
const mobileUserAgent =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';

async function followLearningFlow(page: Page, activate: 'keyboard' | 'tap' = 'keyboard') {
  const link = page
    .locator('.commerce-case:visible')
    .getByRole('link', { name: 'Follow the learning flow' });
  const href = await link.getAttribute('href');
  expect(href).toMatch(/^#[\w-]+$/);
  const target = page.locator(href!);
  // Include hidden DOM: a duplicate fallback ID can steal native fragment navigation.
  await expect(target).toHaveCount(1);
  if (activate === 'tap') {
    await link.tap();
  } else {
    await link.focus();
    await page.keyboard.press('Enter');
  }
  await expect(page).toHaveURL(`${casePath}${href}`);
  const top = () =>
    target.evaluate((el) => {
      const scroller = el.closest('.commerce-case.is-in-browser');
      return Math.round(
        el.getBoundingClientRect().top - (scroller?.getBoundingClientRect().top ?? 0)
      );
    });
  await expect.poll(top).toBeGreaterThanOrEqual(0);
  await expect.poll(top).toBeLessThanOrEqual(24);
  await expect(
    target.getByRole('heading', { name: 'Find a gap. Test an idea. Carry the learning forward.' })
  ).toBeInViewport({ ratio: 1 });
}

test('Selected work leads with enterprise work and opens commerce inside the Browser', async ({
  page,
  request,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/@dessi');
  await page
    .getByRole('navigation', { name: 'Start exploring' })
    .getByRole('link', { name: 'Selected work' })
    .click();
  const cases = page.locator('.work-case-link');
  await expect(cases).toHaveCount(3);
  await expect(cases.first()).toHaveAttribute('href', '/@dessi/onesuite-programmatic');
  const commerce = page.getByRole('link', {
    name: 'Read case study: Agentic Commerce',
    exact: true,
  });
  await commerce.focus();
  await expect(commerce).toBeFocused();
  expect(await commerce.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('solid');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(casePath);
  await expect(page.getByRole('dialog', { name: 'DG-OS Browser' })).toBeVisible();
  await expect(page.getByRole('heading', { name: caseTitle })).toBeInViewport({ ratio: 1 });
  await expect(page.locator('.commerce-context')).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('navigation', { name: 'Dock' })).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('dialog', { name: 'Workbench', exact: true })).toHaveCount(0);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    `https://dg-os.com${casePath}`
  );
  await followLearningFlow(page);
  await page.getByRole('button', { name: 'Close browser', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'DG-OS Browser' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Browser', exact: true }).click();
  await expect(page.getByRole('heading', { name: caseTitle })).toBeVisible();
  await page.getByRole('button', { name: 'Back to Selected work', exact: true }).click();
  await expect(page).toHaveURL('/@dessi/work');
  const cv = page.getByRole('link', { name: 'Download CV PDF' });
  const download = await request.get((await cv.getAttribute('href'))!);
  expect(download.status()).toBe(200);
  expect((await download.body()).subarray(0, 5).toString()).toBe('%PDF-');
});

test('direct case entry retains keyboard disclosures, reduced motion and evidence boundaries', async ({
  page,
  request,
}) => {
  const unexpected: string[] = [];
  page.on('request', (req) => {
    const url = new URL(req.url());
    if (req.method() !== 'GET' || url.pathname.startsWith('/api/')) unexpected.push(req.url());
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(casePath);
  await expect(page.getByRole('heading', { name: caseTitle })).toBeVisible();
  const comparison = page.locator('.commerce-case:visible .commerce-example');
  await expect(comparison).toContainText('six responses, one pair per question');
  await expect(comparison).toContainText(
    'None of the three pairs had evidence for all five stages'
  );
  await expect(comparison).toContainText('couldn’t tell whether the rewrite helped');
  await expect(page.getByRole('img', { name: /From a shopper’s need/ })).toBeVisible();
  expect(
    await page.locator('.commerce-loop-traces').evaluate((el) => getComputedStyle(el).animationName)
  ).toBe('none');
  const technical = page.getByText('How the learning and agent workflow work', { exact: true });
  await technical.focus();
  expect(await technical.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('solid');
  await page.keyboard.press('Enter');
  await expect(page.getByText(scoreDisclosure)).toBeVisible();
  await expect(
    page.getByText(/The current runtime runs reviewed steps sequentially/)
  ).toBeVisible();
  await expect(page.getByText('Cart, checkout, payment execution', { exact: false })).toBeVisible();
  const savedRun = page.locator('.commerce-case:visible details[open]');
  await expect(savedRun).toContainText('a copy of a separate simulation');
  await expect(savedRun).toContainText('receipts for all nine actions');
  await page.getByText('Sources and current evidence', { exact: true }).click();
  await expect(
    page.getByRole('link', { name: 'TV comparison and evidence limits' })
  ).toHaveAttribute('href', /\/docs\/merchant-diagnostic-pilot\.md#/);
  await expect(
    page.getByRole('link', { name: 'Saved experiment and execution receipts' })
  ).toHaveAttribute('href', /\/docs\/debug\/2026-12-13-saved-run-acceptance\.md#/);
  await expect(page.getByRole('link', { name: 'Explore the public repository' })).toHaveAttribute(
    'href',
    'https://github.com/ai-knowledge-hub/deep-dive-analysis-agentic-commerce-augmentation'
  );
  expect(
    (await request.get('/@another-profile/agentic-commerce', { maxRedirects: 0 })).status()
  ).toBe(404);
  expect(unexpected).toEqual([]);
});

test('narrow mobile reads the case directly and returns to Selected work', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 360, height: 800 },
    userAgent: mobileUserAgent,
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  try {
    const page = await context.newPage();
    await page.goto('/@dessi/work');
    await page.getByRole('link', { name: 'Read case study: Agentic Commerce', exact: true }).tap();
    await expect(page.getByRole('heading', { name: caseTitle })).toBeVisible();
    await expect(page.getByRole('dialog', { name: 'DG-OS Browser' })).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
    expect(
      await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)
    ).toBe('auto');
    await followLearningFlow(page, 'tap');
    await expect(
      page.getByRole('heading', { name: 'Start with what a shopper needs.' })
    ).toBeVisible();
    await page.getByText('How the learning and agent workflow work', { exact: true }).tap();
    await expect(page.getByText(scoreDisclosure)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
    await page.locator('.commerce-nav').getByRole('link', { name: 'Back to Selected work' }).tap();
    await expect(page).toHaveURL('/@dessi/work');
  } finally {
    await context.close();
  }
});

test('no-JavaScript readers retain the complete learning flow and source disclosures', async ({
  browser,
  baseURL,
}) => {
  for (const mobile of [false, true]) {
    const context = await browser.newContext({
      baseURL,
      javaScriptEnabled: false,
      viewport: mobile ? { width: 360, height: 800 } : { width: 1280, height: 720 },
      userAgent: mobile ? mobileUserAgent : undefined,
    });
    try {
      const page = await context.newPage();
      await page.goto('/@dessi/work');
      await page
        .getByRole('link', { name: 'Read case study: Agentic Commerce', exact: true })
        .click();
      const reading = page.locator('.commerce-case:visible');
      await expect(reading).toHaveCount(1);
      await expect(reading.getByRole('heading', { name: caseTitle })).toBeVisible();
      await expect(reading.locator('.commerce-steps > li')).toHaveCount(4);
      expect(
        await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)
      ).toBe('auto');
      await followLearningFlow(page);
      await reading.getByText('Sources and current evidence', { exact: true }).click();
      await expect(reading.getByText(/No merchant participated/)).toBeVisible();
      await expect(reading.getByRole('link', { name: 'Read Dessi’s build account' })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
        mobile ? 360 : 1280
      );
    } finally {
      await context.close();
    }
  }
});
