import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const mobileUserAgent =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';

test.use({
  userAgent: mobileUserAgent,
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
});

test('process controls wait for hydration before accepting a tap', async ({ page }) => {
  let releaseScript!: () => void;
  const scriptGate = new Promise<void>((resolve) => {
    releaseScript = resolve;
  });
  let markScriptRequested!: () => void;
  const scriptRequested = new Promise<void>((resolve) => {
    markScriptRequested = resolve;
  });
  await page.route('**/CreativeMachineMonitor.*', async (route) => {
    markScriptRequested();
    await scriptGate;
    await route.continue();
  });

  try {
    await page.goto('/@dessi', { waitUntil: 'commit' });
    await scriptRequested;
    const understand = page.getByRole('button', { name: '01 Understand' });
    const imagine = page.getByRole('button', { name: '02 Imagine' });
    const build = page.getByRole('button', { name: '03 Build' });
    for (const control of [understand, imagine, build]) {
      await expect(control).toBeVisible();
      await expect(control).toBeDisabled();
    }

    // A real early touch must be blocked by the native disabled state.
    await imagine.tap({ force: true });
    await expect(understand).toHaveAttribute('aria-pressed', 'true');
    await expect(imagine).toHaveAttribute('aria-pressed', 'false');

    releaseScript();
    for (const control of [understand, imagine, build]) {
      await expect(control).toBeEnabled();
    }
    await imagine.tap();
    await expect(imagine).toHaveAttribute('aria-pressed', 'true');
    await expect(understand).toHaveAttribute('aria-pressed', 'false');
    await expect(page.getByText('possible worlds', { exact: true })).toBeVisible();
  } finally {
    releaseScript();
  }
});

test('mobile monitor keeps primary destinations visible and changes its process', async ({
  page,
}) => {
  await page.goto('/@dessi');
  await expect(page.getByRole('heading', { name: 'Dessi Georgieva', exact: true })).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'I take enterprise AI systems into production.' })
  ).toBeVisible();

  await expect(
    page.getByText('three global advertiser accounts', { exact: true })
  ).toBeInViewport();
  await expect(page.getByText('at least three days', { exact: true })).toBeInViewport();
  const start = page.getByRole('navigation', { name: 'Start exploring' });
  for (const [name, href] of [
    ['Selected work', '/@dessi/work'],
    ['Download CV', '/cv/Dessi_Georgieva_CV.pdf'],
    ['Ask Profile Agent', '/mobile/apps/terminal'],
  ]) {
    const link = start.getByRole('link', { name });
    await expect(link).toHaveAttribute('href', href);
    await expect(link).toBeInViewport();
  }

  for (const [button, output] of [
    ['02 Imagine', 'possible worlds'],
    ['03 Build', 'inspectable system'],
    ['01 Understand', 'revised understanding'],
  ]) {
    const process = page.getByRole('button', { name: button });
    await process.click();
    await expect(process).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByText(output, { exact: true })).toBeVisible();
    await expect(page.locator('.monitor-processes [aria-pressed="true"]')).toHaveCount(1);
    await expect(page).toHaveURL(/\/@dessi$/);
  }

  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(
    await page
      .locator('.monitor-orbit')
      .first()
      .evaluate((el) => getComputedStyle(el).animationName)
  ).toBe('none');
  await page.evaluate(() => window.scrollTo(0, 700));
  await expect(page.getByRole('navigation', { name: 'Mobile navigation' })).toBeInViewport({
    ratio: 1,
  });

  await page
    .getByRole('navigation', { name: 'Mobile navigation' })
    .getByText('Explore', { exact: false })
    .click();
  await page
    .getByRole('navigation', { name: 'Mobile navigation' })
    .getByRole('link', { name: 'Workbench', exact: false })
    .click();
  await expect(page).toHaveURL(/\/@dessi\/workbench$/);
  await page.getByRole('link', { name: '← Profile', exact: true }).click();
  await expect(page).toHaveURL(/\/@dessi$/);
});

test('mobile diagrams and opening actions fit narrow screens', async ({ page }) => {
  for (const width of [360, 390, 430]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    await expect(page.getByRole('link', { name: "View Dessi's profile" })).toBeInViewport({
      ratio: 1,
    });
    const diagram = page.locator('.platform-projection-graphic');
    const bounds = await diagram.boundingBox();
    expect(bounds).not.toBeNull();
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width);
    for (const label of await page.locator('.platform-output text').all()) {
      const labelBounds = await label.boundingBox();
      expect(labelBounds).not.toBeNull();
      expect(labelBounds!.x + labelBounds!.width).toBeLessThanOrEqual(width);
    }

    await page.goto('/@dessi');
    await expect(page.getByRole('link', { name: 'Selected work', exact: false })).toBeInViewport();
    await expect(page.getByRole('link', { name: 'Download CV' })).toBeInViewport({ ratio: 1 });
    await expect(
      page.getByRole('link', { name: 'Ask Profile Agent', exact: true })
    ).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
});

test('phone opening actions download the approved PDF and open curated work without scrolling', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto('/@dessi');
  const start = page.getByRole('navigation', { name: 'Start exploring' });
  const cv = start.getByRole('link', { name: 'Download CV' });
  const work = start.getByRole('link', { name: 'Selected work' });
  await expect(cv).toBeInViewport({ ratio: 1 });
  await expect(work).toBeInViewport({ ratio: 1 });
  await expect(start.getByRole('button', { name: 'Explore desktop' })).toHaveCount(0);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await expect(cv).toHaveAttribute('download', '');
  const downloading = page.waitForEvent('download');
  await cv.tap();
  const download = await downloading;
  expect(download.suggestedFilename()).toBe('Dessi_Georgieva_CV.pdf');
  expect(await download.failure()).toBeNull();
  const downloaded = await readFile((await download.path())!);
  expect(downloaded.subarray(0, 5).toString()).toBe('%PDF-');
  expect(downloaded).toEqual(await readFile('public/cv/Dessi_Georgieva_CV.pdf'));
  await expect(page).toHaveURL(/\/@dessi$/);
  await work.tap();
  await expect(page).toHaveURL(/\/@dessi\/work$/);
  await expect(page.getByRole('heading', { name: 'Selected work', exact: true })).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Read case study: OneSuite Programmatic', exact: true })
  ).toBeInViewport({ ratio: 1 });
});

test('project evidence remains accessible without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({
    baseURL,
    userAgent: mobileUserAgent,
    viewport: { width: 390, height: 844 },
    javaScriptEnabled: false,
  });
  try {
    const page = await context.newPage();
    await page.goto('/@dessi/workbench');
    await expect(page.locator('article').first().getByRole('heading')).toHaveText(
      'Production Programmatic Agent Platform'
    );
    const project = page.locator('article').filter({
      has: page.getByRole('heading', { name: 'AI Knowledge Hub Skills', exact: true }),
    });
    const repository = project.getByRole('link', {
      name: 'Repository',
      exact: false,
      includeHidden: true,
    });
    await expect(repository).toHaveCount(1);
    await expect(repository).toBeHidden();
    await project.locator('summary').click();
    await expect(repository).toBeVisible();
    await expect(
      project.getByText('which resources are documentation', { exact: false })
    ).toBeVisible();

    await page.goto('/@dessi/evolution');
    await expect(page.getByRole('heading', { name: 'Ideas in motion' })).toBeVisible();
    const campaignEntry = page.locator('article').filter({
      has: page.getByRole('heading', { name: /Direct Acquisition Agent and YouTube Ad Agent/ }),
    });
    await campaignEntry.getByText('Inspect supporting claims', { exact: true }).click();
    await expect(
      campaignEntry.getByRole('link', { name: 'Direct Acquisition Agent repository' })
    ).toHaveAttribute('href', 'https://github.com/DG-creative-lab/gtm-agent-platform');
    await expect(
      campaignEntry.getByRole('link', { name: 'YouTube Ad Agent repository' })
    ).toHaveAttribute('href', 'https://github.com/DG-creative-lab/youtube-ad-agent');

    const publicationEntry = page.locator('article').filter({
      has: page.getByRole('heading', {
        name: 'Dessi’s independent publication and research library',
      }),
    });
    await publicationEntry.getByText('Inspect supporting claims', { exact: true }).click();
    const publicationClaim = publicationEntry.getByRole('listitem').filter({
      hasText: 'geometry-of-intention-authorship',
    });
    await expect(publicationClaim.getByText('Publicly verifiable', { exact: true })).toBeVisible();
    await expect(
      publicationClaim.getByText('Dessi Georgieva wrote The Geometry of Intention', {
        exact: false,
      })
    ).toBeVisible();
    await expect(
      publicationClaim.getByRole('link', { name: 'The Geometry of Intention' })
    ).toHaveAttribute(
      'href',
      'https://ai-knowledge-hub.org/library/geometry-of-intention-llms-human-goals-marketing/'
    );

    await page.getByText('How the public record is made', { exact: true }).click();
    await expect(
      page.getByText('Opportunity Studio uses an explicitly disclosed profile', { exact: false })
    ).toBeVisible();
  } finally {
    await context.close();
  }
});

test('legacy entrances reach the profile and the agent composer fits the viewport', async ({
  page,
  request,
}) => {
  for (const alias of ['/mobile', '/mobile/lock', '/desktop']) {
    const response = await request.get(alias, { maxRedirects: 0 });
    expect(response.status()).toBe(302);
    expect(response.headers().location).toBe('/@dessi');
  }
  for (const [alias, destination] of [
    ['/apps/projects', '/@dessi/workbench'],
    ['/apps/evolution', '/@dessi/evolution'],
    ['/apps/notes', '/@dessi/writing'],
    ['/apps/resume', '/@dessi/resume'],
    ['/apps/network', '/@dessi/network'],
  ]) {
    const response = await request.get(alias, { maxRedirects: 0 });
    expect(response.status()).toBe(302);
    expect(response.headers().location).toBe(destination);
  }
  await page.route('**/api/llm/health', (route) =>
    route.fulfill({
      json: { ok: true, providers: [] },
    })
  );
  await page.goto('/apps/terminal');
  await expect(page).toHaveURL(/\/mobile\/apps\/terminal$/);
  await expect(page.getByRole('textbox', { name: "Ask Dessi's public profile" })).toBeInViewport({
    ratio: 1,
  });
  await expect(page.getByRole('navigation', { name: 'Mobile navigation' })).toBeInViewport();
});

test('profile leads to the career path, and unknown paths leave the map unfiltered', async ({
  page,
}) => {
  await page.goto('/@dessi');
  await page.getByText('About me and how I think').tap();
  await page.getByRole('link', { name: /How did I move/ }).tap();
  const path = page.getByRole('button', { name: /How did Dessi move/ });
  await expect(path).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText(/I started by turning recurring reports/)).toBeVisible();
  await path.tap();
  await expect(path).toHaveAttribute('aria-pressed', 'false');
  await page.goto('/@dessi/network?path=unknown');
  await expect(path).toHaveAttribute('aria-pressed', 'false');
});

test('a slow map load keeps the career answer readable while controls wait', async ({ page }) => {
  let resume!: () => void;
  const gate = new Promise<void>((resolve) => {
    resume = resolve;
  });
  await page.route('**/NetworkApp.*', async (route) => {
    await gate;
    await route.continue();
  });
  const path = page.getByRole('button', { name: /How did Dessi move/ });
  try {
    await page.goto('/@dessi/network?path=data-to-agents', { waitUntil: 'commit' });
    await expect(page.getByText(/I started by turning recurring reports/)).toBeVisible();
    await expect(path).toBeDisabled();
    await expect(page.getByRole('textbox', { name: 'Search system map' })).toBeDisabled();
  } finally {
    resume();
  }
  await expect(path).toBeEnabled();
  await path.tap();
  await expect(path).toHaveAttribute('aria-pressed', 'false');
});

test('selected work provides a project index and contact without using the dock', async ({
  page,
}) => {
  await page.goto('/@dessi/work');
  await expect(page.getByRole('link', { name: /Contact Dessi/ })).toHaveAttribute(
    'href',
    /^mailto:/
  );
  await page.getByRole('link', { name: /Browse all projects/ }).tap();
  await expect(page).toHaveURL(/workbench$/);
  await page
    .locator('#project-direct-acquisition-agent')
    .getByRole('link', { name: /See evaluation/ })
    .tap();
  await expect(page.locator('#case-direct-acquisition-agent h3')).toBeInViewport();
  await expect(page.getByRole('link', { name: /Recorded offline evaluation/ })).toHaveAttribute(
    'href',
    /issue-23-offline-journey.md$/
  );
  for (const route of ['onesuite-programmatic', 'agentic-commerce', 'learning-foundry']) {
    await page.goto('/@dessi/' + route);
    await expect(page.getByRole('link', { name: /Contact Dessi/ })).toHaveAttribute(
      'href',
      /^mailto:/
    );
  }
});

test('phone visitors can read the production answer from its first line', async ({ page }) => {
  await page.route('**/api/llm/health', (route) =>
    route.fulfill({
      json: {
        ok: true,
        providers: [{ provider: 'openrouter', configured: false, status: 'missing_key' }],
      },
    })
  );
  await page.goto('/@dessi');
  await page.getByRole('link', { name: 'Ask Profile Agent' }).tap();
  const input = page.getByRole('textbox', { name: "Ask Dessi's public profile" });
  await input.fill('What experience does Dessi have with production AI agents?');
  await input.press('Enter');
  const answer = page.getByRole('region', { name: 'Profile search results' });
  await expect(answer).toContainText('three days of coordination');
  await expect(answer.getByRole('link').first()).toBeInViewport();
  await expect(input).toBeInViewport();
});

test('terminal accepts touch commands and keeps the prompt in view on a narrow phone', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/apps/terminal');
  const input = page.getByRole('textbox', { name: "Ask Dessi's public profile" });
  await expect(input).toBeEnabled();
  await expect(input).not.toBeFocused();
  await expect(input).toBeInViewport({ ratio: 1 });
  for (const prefix of await page.getByText('ask', { exact: true }).all()) {
    expect((await prefix.boundingBox())?.height).toBeLessThanOrEqual(24);
  }
  await input.fill('whoami');
  await page.getByRole('button', { name: 'Send question' }).tap();
  const output = page.getByRole('log', { name: 'Terminal output' });
  await expect(output).toContainText('Dessi Georgieva');
  await expect(input).toBeInViewport({ ratio: 1 });
  await page.getByRole('button', { name: 'Advanced', exact: true }).tap();
  await expect(page.getByRole('heading', { name: 'Advanced terminal' })).toBeInViewport();
  await page.getByRole('button', { name: 'Close Advanced terminal' }).tap();
  await expect(input).toBeInViewport({ ratio: 1 });
});
