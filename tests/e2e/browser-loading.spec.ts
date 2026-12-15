import { expect, test } from '@playwright/test';

const landings = [
  {
    path: '/',
    name: 'Platform home',
    heading: 'A professional profile you can explore.',
    animation: '.platform-enter',
    animationName: 'platform-enter',
  },
  {
    path: '/@dessi',
    name: 'Dessi’s landing page',
    heading: 'I take enterprise AI systems into production.',
    animation: '.monitor-enter',
    animationName: 'monitor-enter',
  },
] as const;

for (const landing of landings) {
  test(`${landing.name} Browser is visible before hydration and keeps its geometry`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    for (const viewport of [
      { width: 1280, height: 720 },
      { width: 1440, height: 900 },
    ]) {
      await page.setViewportSize(viewport);
      let release!: () => void;
      const hydration = new Promise<void>((resolve) => {
        release = resolve;
      });
      let held = false;
      let dockHeld = false;
      // Match both the source entry in dev and the hashed production entry.
      // Hold the Dock too so its measurement cannot mask a wrong CSS fallback.
      const entry = /\/(?:HomeDesktop|DesktopDock)\.(?:tsx|[^/?]+\.js)(?:\?.*)?$/;
      await page.route(entry, async (route) => {
        if (route.request().url().includes('/HomeDesktop.')) held = true;
        else dockHeld = true;
        await hydration;
        await route.continue();
      });
      try {
        await page.goto(landing.path, { waitUntil: 'commit' });
        await expect.poll(() => held && dockHeld).toBe(true);
        const browser = page.getByRole('dialog', { name: 'DG-OS Browser' });
        await expect(page.getByRole('menubar')).toBeVisible();
        await expect(browser).toBeVisible();
        await expect(browser.getByRole('heading', { name: landing.heading })).toBeInViewport({
          ratio: 1,
        });
        // Visible client actions must never accept input before their handlers exist.
        const clientActions = browser.getByRole('button');
        expect(await clientActions.count()).toBeGreaterThan(0);
        for (const action of await clientActions.all()) await expect(action).toBeDisabled();
        if (landing.path === '/@dessi') {
          await expect(browser.getByRole('button', { name: 'Explore desktop' })).toBeDisabled();
          await expect(browser.getByRole('button', { name: '02 Imagine' })).toBeDisabled();
          await expect(
            browser.getByRole('link', { name: 'Selected work', exact: true })
          ).toHaveAttribute('href', '/@dessi/work');
          const downloading = page.waitForEvent('download');
          await browser.getByRole('link', { name: 'Download CV PDF', exact: true }).click();
          const download = await downloading;
          expect(download.suggestedFilename()).toBe('Dessi_Georgieva_CV.pdf');
          expect(await download.failure()).toBeNull();
        }
        const before = (await browser.boundingBox())!;
        const dock = (await page.getByRole('navigation', { name: 'Dock' }).boundingBox())!;
        expect(before.x).toBeGreaterThanOrEqual(0);
        expect(before.y).toBeGreaterThanOrEqual(24);
        expect(before.x + before.width).toBeLessThanOrEqual(viewport.width);
        expect(before.y + before.height).toBeLessThanOrEqual(dock.y);
        // The original entrance animations are present before hydration too.
        expect(
          await browser
            .locator(landing.animation)
            .first()
            .evaluate((el) => getComputedStyle(el).animationName)
        ).toBe(landing.animationName);

        release();
        await expect(browser).not.toHaveAttribute('data-initial-viewport-fit', '');
        await expect(page.locator('html')).toHaveCSS('--dg-dock-safe-bottom', '96px');
        const after = (await browser.boundingBox())!;
        for (const key of ['x', 'y', 'width', 'height'] as const)
          expect(Math.abs(after[key] - before[key])).toBeLessThan(2);
        if (landing.path === '/@dessi')
          await expect(browser.getByRole('button', { name: '02 Imagine' })).toBeEnabled();
        const close = browser.getByRole('button', {
          name: landing.path === '/@dessi' ? 'Explore desktop' : 'Close browser',
          exact: true,
        });
        await expect(close).toBeEnabled();
        await close.focus();
        await expect(close).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(browser).toHaveCount(0);
        await page.getByRole('button', { name: 'Browser', exact: true }).click();
        await expect(browser).toBeVisible();
        await expect(browser.getByRole('heading', { name: landing.heading })).toBeVisible();
        await expect(
          browser.getByRole('button', { name: 'Close browser', exact: true })
        ).toBeEnabled();
      } finally {
        release();
        await page.unrouteAll({ behavior: 'wait' });
      }
    }
  });
}

test('platform to Dessi to Selected work remains readable without JavaScript', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 1280, height: 720 },
    javaScriptEnabled: false,
    reducedMotion: 'reduce',
  });
  try {
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.getByRole('dialog', { name: 'DG-OS Browser' })).toBeVisible();
    await page.getByRole('link', { name: "View Dessi's profile", exact: true }).click();
    await expect(page).toHaveURL('/@dessi');
    await expect(page.getByRole('heading', { name: landings[1].heading })).toBeVisible();
    await expect(page.getByRole('button', { name: '02 Imagine' })).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Explore desktop' })).toBeDisabled();
    await expect(page.getByRole('link', { name: 'Download CV PDF', exact: true })).toHaveAttribute(
      'href',
      '/cv/Dessi_Georgieva_CV.pdf'
    );
    expect(
      await page
        .locator('.monitor-enter')
        .first()
        .evaluate((el) => getComputedStyle(el).animationName)
    ).toBe('none');
    await page.getByRole('link', { name: 'Selected work', exact: true }).click();
    await expect(page).toHaveURL('/@dessi/work');
    await expect(page.getByRole('heading', { name: 'Selected work', exact: true })).toBeVisible();
  } finally {
    await context.close();
  }
});

test('profile invitation fits the inner browser and manual selection stops the diagram', async ({
  page,
}) => {
  await page.goto('/');
  const profile = page.getByRole('link', { name: "View Dessi's profile", exact: true });
  for (const [width, height] of [
    [1280, 720],
    [1366, 820],
    [1440, 900],
    [1536, 864],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(profile).toBeInViewport({ ratio: 1 });
    expect(await page.locator('.platform-home').evaluate((el) => el.scrollTop)).toBe(0);
  }
  const manual = page.getByRole('button', { name: /Review deliberately/ });
  await manual.click();
  await expect(manual).toHaveAttribute('aria-pressed', 'true');
  await page.waitForTimeout(2650);
  await expect(manual).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.platform-home [aria-pressed=true]')).toHaveCount(1);
});
