import { expect, test, type Page } from '@playwright/test';

const casePath = '/@dessi/learning-foundry';
const caseTitle = 'When AI helps you learn, what counts as understanding?';
const mobileUserAgent =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';

async function assertRowsFit(page: Page, count: number) {
  const model = page.locator('.foundry-case:visible .foundry-model');
  await expect(model.locator('tbody tr')).toHaveCount(count);
  expect(
    await model.evaluate((el) => {
      const canvas = el.getBoundingClientRect();
      return [...el.querySelectorAll('tbody tr')].every((row) => {
        const rect = row.getBoundingClientRect();
        return (
          rect.bottom <= canvas.bottom &&
          rect.top >= canvas.top &&
          row.scrollWidth <= row.clientWidth
        );
      });
    })
  ).toBe(true);
}

async function explore(page: Page) {
  const exhibit = page.getByRole('region', { name: 'Interactive learning example' });
  const prediction = exhibit.getByLabel('01 / Predict: what will a denser layout change?');
  await expect(prediction).toBeEnabled();
  await assertRowsFit(page, 4);
  await prediction.selectOption('tradeoff');
  const record = exhibit.getByRole('button', { name: 'Record prediction', exact: true });
  await prediction.focus();
  await page.keyboard.press('Tab');
  await expect(record).toBeFocused();
  expect(await record.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('solid');
  await page.keyboard.press('Enter');
  await expect(exhibit.getByRole('button', { name: 'Comfortable', exact: true })).toBeFocused();
  await exhibit.getByRole('button', { name: 'Compact', exact: true }).click();
  await exhibit.getByRole('button', { name: 'Clear priority', exact: true }).click();
  await assertRowsFit(page, 7);
  await exhibit.getByRole('button', { name: 'Record observation', exact: true }).click();
  const reflection = exhibit.getByRole('textbox');
  await expect(reflection).toBeFocused();
  await expect(exhibit.locator('.foundry-observation')).toContainText(
    '7 visible rows. Urgent items emphasised.'
  );
  await reflection.fill('I would test whether priority cues help in a different queue.');
  await exhibit.getByRole('button', { name: 'Record reflection', exact: true }).click();
  await expect(exhibit.getByRole('status')).toBeFocused();
  await expect(exhibit.getByRole('status')).toContainText('not a mastery score');
  await expect(exhibit.locator('blockquote')).toContainText('different queue');
  return exhibit;
}

test('fresh profile leads to Foundry inside Browser with separate Workbench and unchanged PDF', async ({
  page,
  request,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/@dessi');
  await page
    .getByRole('navigation', { name: 'Start exploring' })
    .getByRole('link', { name: 'Selected work' })
    .click();
  await expect(page.locator('.work-case-link').first()).toHaveAttribute(
    'href',
    '/@dessi/onesuite-programmatic'
  );
  await expect(page.locator('.work-case-link')).toHaveCount(3);
  await page.getByRole('link', { name: 'Read case study: Learning Foundry', exact: true }).click();
  await expect(page).toHaveURL(casePath);
  await expect(page.getByRole('dialog', { name: 'DG-OS Browser' })).toBeVisible();
  await expect(page.getByRole('dialog', { name: 'Workbench', exact: true })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: caseTitle })).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('button', { name: 'Record prediction', exact: true })).toBeInViewport(
    { ratio: 1 }
  );
  await expect(page.locator('.foundry-case:visible .foundry-scope')).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('navigation', { name: 'Dock' })).toBeInViewport({ ratio: 1 });
  await page.getByRole('button', { name: 'Close browser', exact: true }).click();
  await page.getByRole('button', { name: 'Browser', exact: true }).click();
  await expect(page.getByRole('heading', { name: caseTitle })).toBeVisible();
  await page.getByRole('button', { name: 'Back to Selected work', exact: true }).click();
  await expect(page).toHaveURL('/@dessi/work');
  const cv = page.getByRole('link', { name: 'Download CV PDF' });
  const response = await request.get((await cv.getAttribute('href'))!);
  expect((await response.body()).subarray(0, 5).toString()).toBe('%PDF-');
});

test('Foundry opening fits fallback sans-serif metrics at 1280 by 720', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto(casePath);
  await expect(page.getByRole('combobox')).toBeEnabled();
  // Linux's generic sans-serif wraps differently from macOS's system UI font.
  // Keep the full visibility contract under either set of font metrics.
  await page.addStyleTag({ content: '.foundry-case { font-family: Arial, sans-serif; }' });
  await expect(page.getByRole('heading', { name: caseTitle })).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('button', { name: 'Record prediction', exact: true })).toBeInViewport(
    { ratio: 1 }
  );
  await expect(page.locator('.foundry-case:visible .foundry-scope')).toBeInViewport({ ratio: 1 });
  await assertRowsFit(page, 4);
});

test('direct Foundry records separate local evidence and invalidates stale records', async ({
  page,
  request,
}) => {
  const effects: string[] = [];
  page.on('request', (req) => {
    const url = new URL(req.url());
    if (
      req.method() !== 'GET' ||
      url.pathname.startsWith('/api/') ||
      /youtube|youtu\.be/.test(url.hostname)
    )
      effects.push(req.url());
  });
  await page.goto(casePath);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    `https://dg-os.com${casePath}`
  );
  const exhibit = await explore(page);
  await exhibit.getByRole('button', { name: 'Flat', exact: true }).click();
  await expect(exhibit.locator('.foundry-observation, blockquote, textarea')).toHaveCount(0);
  await expect(exhibit).toContainText('Your prediction: There may be a trade-off');
  await expect(
    exhibit.getByRole('button', { name: 'Record observation', exact: true })
  ).toBeEnabled();
  await exhibit.getByRole('button', { name: 'Reset example', exact: true }).click();
  await expect(exhibit.getByRole('combobox')).toBeFocused();
  await expect(exhibit).toHaveAttribute('data-phase', 'predict');
  await explore(page);
  await page.getByRole('button', { name: 'Close browser', exact: true }).click();
  await page.getByRole('button', { name: 'Browser', exact: true }).click();
  await expect(page.locator('.foundry-case:visible .foundry-exhibit')).toHaveAttribute(
    'data-phase',
    'predict'
  );
  await explore(page);
  await page.reload();
  await expect(page.locator('.foundry-case:visible .foundry-exhibit')).toHaveAttribute(
    'data-phase',
    'predict'
  );
  await page
    .locator('.foundry-case:visible')
    .getByText('Sources and original hackathon demonstration', { exact: true })
    .click();
  await expect(
    page.getByRole('link', { name: 'Watch the original hackathon demonstration' })
  ).toHaveAttribute('href', 'https://youtu.be/oChkrpML01U');
  await expect(page.getByRole('region', { name: 'Proposed future work' })).toContainText(
    'not implemented features of this prototype'
  );
  expect(
    (await request.get('/@another-profile/learning-foundry', { maxRedirects: 0 })).status()
  ).toBe(404);
  expect(effects).toEqual([]);
});

test('narrow phone supports the full loop and reduced motion without desktop chrome', async ({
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
    await page.getByRole('link', { name: 'Read case study: Learning Foundry', exact: true }).tap();
    await expect(page.getByRole('heading', { name: caseTitle })).toBeVisible();
    await expect(page.getByRole('dialog', { name: 'DG-OS Browser' })).toHaveCount(0);
    const exhibit = await explore(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
    expect(
      await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)
    ).toBe('auto');
    expect(
      await exhibit
        .locator('.foundry-model tr')
        .first()
        .evaluate((el) => getComputedStyle(el).transitionDuration)
    ).toBe('0s');
    await page.locator('.foundry-nav').getByRole('link', { name: 'Back to Selected work' }).tap();
    await expect(page).toHaveURL('/@dessi/work');
  } finally {
    await context.close();
  }
});

test('without JavaScript the complete worked example and future boundary remain readable', async ({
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
      await page.goto(casePath);
      const reading = page.locator('.foundry-case:visible');
      await expect(reading).toHaveCount(1);
      await expect(reading.getByRole('heading', { name: caseTitle })).toBeVisible();
      await expect(reading.getByRole('combobox')).toBeDisabled();
      await expect(
        reading.getByRole('button', { name: 'Record prediction', exact: true })
      ).toBeDisabled();
      const worked = reading.locator('.foundry-worked-example');
      await worked
        .getByText('Read a worked example without interactive controls', { exact: true })
        .click();
      await expect(worked.locator('tbody tr')).toHaveCount(4);
      await expect(worked).toContainText('Reflection:');
      await expect(reading.getByRole('region', { name: 'Proposed future work' })).toContainText(
        'not implemented features of this prototype'
      );
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
        mobile ? 360 : 1280
      );
      const ids = await page
        .locator('[id]')
        .evaluateAll((elements) =>
          elements.map((el) => el.id).filter((id) => id.includes('foundry'))
        );
      expect(new Set(ids).size).toBe(ids.length);
    } finally {
      await context.close();
    }
  }
});
