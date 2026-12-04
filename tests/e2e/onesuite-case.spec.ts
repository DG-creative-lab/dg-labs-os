import { expect, test } from '@playwright/test';

const casePath = '/@dessi/onesuite-programmatic';
const mobileUserAgent =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const ready = async (page: import('@playwright/test').Page) => {
  await expect(page.locator('.programmatic-exhibit')).toHaveClass(/is-live/);
};
const expectNamedSteps = async (page: import('@playwright/test').Page) => {
  const steps = page.getByRole('group', { name: 'Case story beats' });
  for (const name of ['See the signal', 'Check the playbook', 'Review the change']) {
    const label = steps.locator('.beat-name').filter({ hasText: name });
    await expect(label).toHaveText(name);
    await expect(label).toBeVisible();
    const bounds = await label.boundingBox();
    const button = await label.locator('..').boundingBox();
    expect(bounds!.x).toBeGreaterThanOrEqual(button!.x);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(button!.x + button!.width);
    expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(button!.y + button!.height);
  }
};

test('case content is visible before hydration while its demo remains locked', async ({ page }) => {
  for (const viewport of [
    { width: 1280, height: 720 },
    { width: 531, height: 693 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto('/@dessi/work');
    await expect(
      page.getByRole('link', { name: 'Read case study: OneSuite Programmatic', exact: true })
    ).toBeVisible();
    let release!: () => void;
    let held = false;
    const hydration = new Promise<void>((resolve) => {
      release = resolve;
    });
    const routePattern = /OneSuiteCaseDesktop/;
    await page.route(routePattern, async (route) => {
      held = true;
      await hydration;
      await route.continue();
    });
    const clicking = page
      .getByRole('link', { name: 'Read case study: OneSuite Programmatic', exact: true })
      .click();
    try {
      await page.waitForURL(casePath, { waitUntil: 'domcontentloaded' });
      await expect.poll(() => held).toBe(true);
      const browser = page.getByRole('dialog', { name: 'DG-OS Browser' });
      await expect(browser).toBeVisible();
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page.locator('.programmatic-exhibit')).toHaveClass(/is-pending/);
      await expect(
        page.getByRole('button', { name: 'Check the playbook', exact: true })
      ).toBeDisabled();
      await expect(page.locator('.scene-change')).toBeHidden();
      const before = await browser.boundingBox();
      expect(before!.x).toBeGreaterThanOrEqual(0);
      expect(before!.x + before!.width).toBeLessThanOrEqual(viewport.width);
      release();
      await clicking;
      await ready(page);
      const after = await browser.boundingBox();
      expect(Math.abs(after!.x - before!.x)).toBeLessThan(2);
      expect(Math.abs(after!.y - before!.y)).toBeLessThan(2);
      expect(Math.abs(after!.width - before!.width)).toBeLessThan(2);
    } finally {
      release();
      await clicking;
      await page.unroute(routePattern);
    }
  }
});

test('fresh profile to Selected work to case stays in Browser and preserves the CV shortcut', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/@dessi');
  const start = page.getByRole('navigation', { name: 'Start exploring' });
  await expect(start.getByRole('link', { name: 'Download CV' })).toHaveAttribute(
    'href',
    '/cv/Dessi_Georgieva_CV.pdf'
  );
  await start.getByRole('link', { name: 'Selected work' }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/@dessi/work');
  await expect(page.getByRole('dialog', { name: 'DG-OS Browser' })).toBeVisible();
  await expect(page.getByRole('dialog', { name: 'Workbench', exact: true })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Selected work', exact: true })).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Read case study: OneSuite Programmatic', exact: true })
  ).toHaveCount(1);
  const readCase = page.getByRole('link', {
    name: 'Read case study: OneSuite Programmatic',
    exact: true,
  });
  await expect(readCase).toBeInViewport({ ratio: 1 });
  await readCase.focus();
  await expect(readCase).toBeFocused();
  expect(await readCase.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('solid');
  await page.keyboard.press('Enter');
  await ready(page);
  await expect(page).toHaveURL(casePath);
  await expect(page.getByRole('dialog', { name: 'DG-OS Browser' })).toBeVisible();
  await expect(page.getByRole('menubar', { name: 'Application menu bar' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Dock' })).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('navigation', { name: 'Dock' }).getByRole('button')).toHaveCount(8);
  await expect(page.getByText('Dessi’s Work', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toBeInViewport({ ratio: 1 });
  await expect(page.locator('.case-ownership')).toBeInViewport({ ratio: 1 });
  await expect(page.locator('.case-proof')).toBeInViewport({ ratio: 1 });
  await expectNamedSteps(page);
  await expect(page.getByRole('dialog', { name: 'Workbench', exact: true })).toHaveCount(0);
  await page.goBack();
  await expect(page).toHaveURL('/@dessi/work');
  await expect(page.getByRole('heading', { name: 'Selected work', exact: true })).toBeVisible();
  await page.goForward();
  await ready(page);
  await page.getByRole('button', { name: 'Back to Selected work', exact: true }).click();
  await expect(page).toHaveURL('/@dessi/work');
  await expect(page.getByRole('dialog', { name: 'DG-OS Browser' })).toBeVisible();
});

test('direct Selected work keeps its Browser lifecycle and Workbench remains a separate app', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 640 });
  await page.goto('/@dessi/work');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://dg-os.com/@dessi/work'
  );
  await expect(page.getByRole('dialog', { name: 'DG-OS Browser' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Selected work', exact: true })).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Read case study: OneSuite Programmatic', exact: true })
  ).toBeInViewport({ ratio: 1 });
  await page.getByRole('button', { name: 'Close browser', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'DG-OS Browser' })).toHaveCount(0);
  await expect(page).toHaveURL('/@dessi/work');
  await page.getByRole('button', { name: 'Browser', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Selected work', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Workbench', exact: true }).click();
  await expect(page).toHaveURL('/@dessi/workbench');
  await expect(page.getByRole('dialog', { name: 'Workbench', exact: true })).toBeVisible();
  await expect(page.getByRole('dialog', { name: 'DG-OS Browser' })).toHaveCount(0);
});

test('direct case entry opens the real Browser; closing and reopening retains the case route', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto(casePath);
  await ready(page);
  await page.getByRole('button', { name: '3. Review the change' }).click();
  await page.getByRole('button', { name: 'Prepare demo preview' }).click();
  await page.getByRole('button', { name: 'Approve in demo' }).click();
  await page.getByRole('button', { name: 'Close browser', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'DG-OS Browser' })).toHaveCount(0);
  await expect(page).toHaveURL(casePath);
  await expect(page.getByRole('button', { name: 'Browser', exact: true })).toHaveAttribute(
    'aria-pressed',
    'false'
  );
  await page.getByRole('button', { name: 'Browser', exact: true }).click();
  await ready(page);
  await expect(page).toHaveURL(casePath);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('.programmatic-exhibit')).toHaveAttribute('data-beat', '1');
  await expect(page.locator('.programmatic-exhibit')).toHaveAttribute('data-phase', 'locked');
  await page.getByText('How it worked', { exact: true }).click();
  await expect(
    page.getByText('The warehouse coverage described here is DV360 only.', { exact: false })
  ).toBeVisible();
  await page.getByRole('button', { name: 'Close Dessi’s Work tab' }).click();
  await page.getByRole('menuitem', { name: 'File', exact: true }).click();
  await page.getByRole('menuitem', { name: 'Resume', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Resume', exact: true })).toBeVisible();
});

test('one continuous canvas carries the signal, ruled-out response, and exact preview', async ({
  page,
}) => {
  await page.goto(casePath);
  await ready(page);
  const plot = await page.locator('.pacing-figure svg').elementHandle();
  await expect(page.locator('.pacing-figure svg')).toHaveCount(1);
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(page.getByText('28 percentage points behind plan', { exact: true })).toBeVisible();
  expect(
    await page.locator('.pacing-lines').evaluate((el) => getComputedStyle(el).animationName)
  ).toBe('case-trace');
  await page.getByRole('button', { name: 'Check the playbook', exact: true }).click();
  await expect(page.locator('.programmatic-exhibit')).toHaveAttribute('data-beat', '2');
  await expect(page.getByText('Ruled out · exceeds +20%', { exact: true })).toBeVisible();
  await expect(
    page.getByText('Within this rule · trader judgement still required', { exact: true })
  ).toBeVisible();
  const card = await page.locator('.scene-playbook').boundingBox();
  const canvas = await page.locator('.case-canvas').boundingBox();
  expect(card!.y + card!.height).toBeLessThanOrEqual(canvas!.y + canvas!.height);
  await page.getByRole('button', { name: 'Prepare exact preview', exact: true }).click();
  await expect(page.locator('.programmatic-exhibit')).toHaveAttribute('data-beat', '3');
  await expect(page.getByLabel('Exact illustrative change')).toContainText('DEMO-LI-014');
  await expect(page.getByLabel('Exact illustrative change')).toContainText('£100');
  await expect(page.getByLabel('Exact illustrative change')).toContainText('£120');
  await expect(page.getByRole('status')).toContainText('Write locked');
  const previewStatus = await page.getByRole('status').boundingBox();
  expect(previewStatus!.y + previewStatus!.height).toBeLessThanOrEqual(canvas!.y + canvas!.height);
  expect(await plot!.evaluate((el) => el.isConnected)).toBe(true);
  await expect(page.locator('.pacing-figure svg')).toHaveCount(1);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('[data-desktop-background]')).toBeHidden();
  expect(
    await page.locator('.pacing-lines').evaluate((el) => getComputedStyle(el).animationName)
  ).toBe('none');
});

test('keyboard approval requires the exact preview; beat navigation never grants approval', async ({
  page,
}) => {
  const unexpected: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (
      request.method() !== 'GET' ||
      url.pathname.startsWith('/api/') ||
      url.pathname.includes('/insights/') ||
      !['127.0.0.1', 'localhost'].includes(url.hostname)
    )
      unexpected.push(request.url());
  });
  await page.goto(casePath);
  await ready(page);
  const exhibit = page.locator('.programmatic-exhibit');
  const secondStep = page.getByRole('button', { name: '2. Check the playbook' });
  await page.getByRole('button', { name: '1. See the signal' }).focus();
  await page.keyboard.press('Tab');
  await expect(secondStep).toBeFocused();
  expect(
    await secondStep.evaluate((el) => parseFloat(getComputedStyle(el).outlineWidth))
  ).toBeGreaterThanOrEqual(2);
  await page.keyboard.press('Enter');
  await expect(exhibit).toHaveAttribute('data-beat', '2');
  await expect(secondStep).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: '3. Review the change' }).focus();
  await page.keyboard.press('Space');
  await expect(exhibit).toHaveAttribute('data-phase', 'locked');
  const prepare = page.getByRole('button', { name: 'Prepare demo preview' });
  const approve = page.getByRole('button', { name: 'Approve in demo' });
  await expect(approve).toBeDisabled();
  await prepare.focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  await expect(prepare).toBeFocused();
  expect(
    await prepare.evaluate((el) => parseFloat(getComputedStyle(el).outlineWidth))
  ).toBeGreaterThanOrEqual(2);
  await page.keyboard.press('Enter');
  await expect(approve).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toBeFocused();
  await expect(page.getByRole('status')).toContainText(
    'Simulated outcome · Exact preview approved'
  );
  await expect(page.getByRole('status')).toContainText('No campaign was changed.');
  const approvedStatus = await page.getByRole('status').boundingBox();
  const canvas = await page.locator('.case-canvas').boundingBox();
  expect(approvedStatus!.y + approvedStatus!.height).toBeLessThanOrEqual(
    canvas!.y + canvas!.height
  );
  await page.getByRole('button', { name: '1. See the signal' }).click();
  await expect(exhibit).toHaveAttribute('data-phase', 'approved');
  await page.getByRole('button', { name: '3. Review the change' }).click();
  await page.getByRole('button', { name: 'Reset scene' }).click();
  await expect(exhibit).toHaveAttribute('data-beat', '1');
  await expect(exhibit).toHaveAttribute('data-phase', 'locked');
  await expect(page.getByRole('heading', { name: 'A gap worth investigating.' })).toBeFocused();
  await page.reload();
  await ready(page);
  await expect(exhibit).toHaveAttribute('data-phase', 'locked');
  expect(unexpected).toEqual([]);
});

test('narrow mobile keeps compact reading, three beats, and reduced-motion equivalents', async ({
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
    await page.goto('/@dessi');
    await page
      .getByRole('navigation', { name: 'Start exploring' })
      .getByRole('link', { name: 'Selected work' })
      .tap();
    await page
      .getByRole('link', { name: 'Read case study: OneSuite Programmatic', exact: true })
      .tap();
    await ready(page);
    await expectNamedSteps(page);
    await expect(page.getByRole('dialog', { name: 'DG-OS Browser' })).toHaveCount(0);
    await expect(page.getByRole('navigation', { name: 'Dock' })).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
    expect(
      await page.locator('.pacing-lines').evaluate((el) => getComputedStyle(el).animationName)
    ).toBe('none');
    expect(
      await page.locator('.scene-plot').evaluate((el) => getComputedStyle(el).transitionDuration)
    ).toBe('0s');
    await page.getByRole('button', { name: 'Check the playbook', exact: true }).tap();
    await expect(page.getByText('Ruled out · exceeds +20%', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Prepare exact preview' }).tap();
    await page.getByRole('button', { name: 'Approve in demo' }).tap();
    await expect(page.getByRole('status')).toContainText('Simulated outcome');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
    await page
      .locator('.case-local-nav')
      .getByRole('link', { name: 'Back to Selected work' })
      .tap();
    await expect(page).toHaveURL('/@dessi/work');
    await expect(page.getByRole('heading', { name: 'Selected work', exact: true })).toBeVisible();
  } finally {
    await context.close();
  }
});

test('no-JavaScript desktop and phone readers retain every beat and the full evidence account', async ({
  browser,
  baseURL,
}) => {
  for (const mobile of [false, true]) {
    const context = await browser.newContext({
      baseURL,
      viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 720 },
      userAgent: mobile ? mobileUserAgent : undefined,
      javaScriptEnabled: false,
    });
    try {
      const page = await context.newPage();
      await page.goto('/@dessi/work');
      await expect(page.getByRole('heading', { name: 'Selected work', exact: true })).toBeVisible();
      await page
        .getByRole('link', { name: 'Read case study: OneSuite Programmatic', exact: true })
        .click();
      const reading = page.locator('.programmatic-case:visible');
      await expect(reading).toHaveCount(1);
      await expect(reading.getByRole('heading', { level: 1 })).toBeVisible();
      for (const name of ['See the signal', 'Check the playbook', 'Review the change']) {
        await expect(reading.locator('.beat-name').filter({ hasText: name })).toBeVisible();
      }
      await expect(reading.getByText('Read the three beats', { exact: true })).toBeVisible();
      await expect(reading.getByText('Ruled out · exceeds +20%', { exact: true })).toBeVisible();
      await expect(reading.getByLabel('Exact illustrative change')).toContainText('£120');
      await expect(reading.getByRole('button', { name: 'Approve in demo' })).toBeDisabled();
      await reading.getByText('Read the fictional chart data', { exact: true }).click();
      await expect(reading.getByRole('row').last()).toContainText('70%');
      await expect(reading.getByRole('row').last()).toContainText('42%');
      await reading.getByText('How it worked', { exact: true }).click();
      await expect(
        reading.getByText('The warehouse coverage described here is DV360 only.', { exact: false })
      ).toBeVisible();
      await reading.getByText('The existing public record', { exact: true }).click();
      await expect(
        reading.getByText('Owner-reported / production-onboarding', { exact: true })
      ).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
        mobile ? 390 : 1280
      );
      const staticCanvas = await reading.locator('.case-canvas').boundingBox();
      const staticChange = await reading.locator('.scene-change').boundingBox();
      expect(staticChange!.y + staticChange!.height).toBeLessThanOrEqual(
        staticCanvas!.y + staticCanvas!.height
      );
      await reading
        .locator('.case-local-nav')
        .getByRole('link', { name: 'Back to Selected work' })
        .click();
      await expect(page).toHaveURL('/@dessi/work');
      await expect(page.getByRole('heading', { name: 'Selected work', exact: true })).toBeVisible();
    } finally {
      await context.close();
    }
  }
});

test('case metadata, scoped public wording, and existing dossier link remain intact', async ({
  page,
  request,
}) => {
  await page.goto(casePath);
  await ready(page);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://dg-os.com/@dessi/onesuite-programmatic'
  );
  await expect(page).toHaveTitle(/OneSuite Programmatic.*Dessi Georgieva/);
  await expect(page.getByLabel('Owner-reported outcomes')).toContainText(
    '3 global advertiser accounts'
  );
  await expect(
    page.getByRole('heading', { name: 'A business question. An executable request.' })
  ).toBeVisible();
  expect(
    (await request.get('/@another-profile/onesuite-programmatic', { maxRedirects: 0 })).status()
  ).toBe(404);
  expect((await request.get('/@another-profile/work', { maxRedirects: 0 })).status()).toBe(404);
  await page.goto('/systems');
  const claim = page
    .locator('.claims-list details')
    .filter({ hasText: 'I architected and evolved a production Programmatic agent platform' });
  await claim.locator('summary').click();
  await expect(claim.getByRole('link', { name: 'Read case study' })).toHaveAttribute(
    'href',
    casePath
  );
});
