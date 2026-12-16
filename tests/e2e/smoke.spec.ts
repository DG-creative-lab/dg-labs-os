import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const waitForDesktopReady = async (page: import('@playwright/test').Page) => {
  await page.waitForFunction(() => document.documentElement.dataset.desktopReady === 'true');
};

const youtubeClaim =
  'I built the YouTube Ad Agent to rank placement and creative pairs by text relevance. Buyers can inspect campaign evidence, keep or retire a finding, or use it to prepare a new draft.';

test.describe('desktop smoke', () => {
  test.beforeEach(({ isMobile }) => {
    test.skip(isMobile, 'desktop smoke runs only on desktop project');
  });

  test('desktop shell loads with menubar', async ({ page }) => {
    await page.goto('/desktop');
    await waitForDesktopReady(page);
    await expect(page).toHaveURL(/\/desktop$/);
    await expect(page.getByRole('menubar', { name: 'Application menu bar' })).toBeVisible();
    await expect(page.getByText('Dessi Georgieva', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Connect', exact: true })).toBeVisible();
  });

  test('creative machine monitor explains and changes its working mode', async ({ page }) => {
    await page.goto('/@dessi');
    await expect(page.getByRole('dialog', { name: 'DG-OS Browser' })).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'I take enterprise AI systems into production.' })
    ).toBeVisible();

    await expect(
      page.getByText('three global advertiser accounts', { exact: true })
    ).toBeInViewport();
    await expect(page.getByText('at least three days', { exact: true })).toBeInViewport();
    await expect(page.getByRole('link', { name: 'Download CV' })).toHaveAttribute(
      'href',
      '/cv/Dessi_Georgieva_CV.pdf'
    );
    await expect(page.getByText('Choose a process', { exact: false })).toBeVisible();
    await page.getByText('About me and how I think').click();
    await expect(
      page.getByText('I’m an AI systems engineer with a background in consulting', { exact: false })
    ).toBeVisible();

    await expect(page.getByRole('link', { name: 'Greg Egan’s Permutation City' })).toHaveAttribute(
      'href',
      'https://www.gregegan.net/PERMUTATION/Permutation.html'
    );
    await expect(page.getByText('trace --sources --uncertainty')).toBeVisible();

    await page.getByRole('button', { name: '02 Imagine' }).click();
    await expect(page.getByText('associate --across-domains')).toBeVisible();
    await expect(page.getByText('possible worlds')).toBeVisible();
    await expect(page.getByText(/Could the trader raise/)).toBeVisible();
    await page.keyboard.press('3');
    await expect(page.getByText(/exact change from £100/)).toBeVisible();
    await expect(page.getByRole('link', { name: 'Enter workspace' })).toHaveAttribute(
      'href',
      '/desktop'
    );

    await page.getByRole('button', { name: 'Close browser' }).click();
    await expect(page.getByRole('dialog', { name: 'DG-OS Browser' })).toHaveCount(0);
    await expect(
      page.getByRole('heading', { name: 'I take enterprise AI systems into production.' })
    ).toHaveCount(0);

    await page.getByRole('button', { name: 'Browser', exact: true }).click();
    await expect(page.getByRole('dialog', { name: 'DG-OS Browser' })).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'I take enterprise AI systems into production.' })
    ).toBeVisible();

    await page.getByRole('button', { name: 'Back to DG-OS home' }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(
      page.getByRole('heading', {
        name: 'A professional profile you can explore.',
      })
    ).toBeVisible();
    await expect(page.getByRole('button', { name: 'Back unavailable' })).toBeDisabled();
  });

  test('platform home explains the product before entering a personal OS', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle('DG-OS - Public profiles backed by evidence');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://dg-os.com/'
    );
    await expect(page.getByRole('dialog', { name: 'DG-OS Browser' })).toBeVisible();
    await expect(
      page.getByRole('heading', {
        name: 'A professional profile you can explore.',
      })
    ).toBeVisible();
    await expect(page.getByText('PRIVATE WORKSPACE', { exact: true })).toBeVisible();
    await expect(page.getByText('OWNER REVIEW', { exact: true })).toBeVisible();
    await expect(page.getByText('No ranking · No inferred score')).toBeVisible();
    await expect(page.getByText('Owner reviewed 10 Nov 2026')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Workbench', exact: true })).toHaveCount(0);
    await expect(page.getByRole('navigation', { name: 'Start exploring' })).toHaveCount(0);

    const enterProfile = page.getByRole('link', { name: "View Dessi's profile" });
    await expect(enterProfile).toHaveAttribute('href', '/@dessi');
    await enterProfile.click();

    await expect(page).toHaveURL(/\/@dessi$/);
    await expect(
      page.getByRole('heading', { name: 'I take enterprise AI systems into production.' })
    ).toBeVisible();
  });

  test('profile opening actions fit, download the approved CV, and preserve desktop navigation', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/@dessi');
    await expect(page.getByRole('button', { name: 'Browser', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    const start = page.getByRole('navigation', { name: 'Start exploring' });
    const work = start.getByRole('link', { name: 'Selected work' });
    const cv = start.getByRole('link', { name: 'Download CV' });
    const contact = start.getByRole('link', { name: 'Contact Dessi' });
    await expect(contact).toHaveAttribute('href', /^mailto:/);
    const explore = start.getByRole('button', { name: 'Explore desktop' });
    for (const action of [work, cv, contact, explore]) {
      await expect(action).toBeInViewport({ ratio: 1 });
    }
    await expect(page.getByText('at least three days', { exact: true })).toBeInViewport({
      ratio: 1,
    });
    expect(await page.locator('.creative-monitor').evaluate((el) => el.scrollTop)).toBe(0);

    // Reach the actions from a fresh visit using the keyboard, then activate the download.
    for (let i = 0; i < 25 && !(await work.evaluate((el) => el === document.activeElement)); i++) {
      await page.keyboard.press('Tab');
    }
    await expect(work).toBeFocused();
    for (const action of [work, cv, contact, explore]) {
      await expect(action).toBeFocused();
      const outline = await action.evaluate((el) => {
        const style = getComputedStyle(el);
        return { style: style.outlineStyle, width: parseFloat(style.outlineWidth) };
      });
      expect(outline.style).not.toBe('none');
      expect(outline.width).toBeGreaterThanOrEqual(2);
      if (action === cv) {
        const downloading = page.waitForEvent('download');
        await page.keyboard.press('Enter');
        const download = await downloading;
        expect(download.suggestedFilename()).toBe('Dessi_Georgieva_CV.pdf');
        expect(await download.failure()).toBeNull();
        const downloaded = await readFile((await download.path())!);
        expect(downloaded.subarray(0, 5).toString()).toBe('%PDF-');
        expect(downloaded).toEqual(await readFile('public/cv/Dessi_Georgieva_CV.pdf'));
        await expect(page).toHaveURL(/\/@dessi$/);
      }
      if (action !== explore) await page.keyboard.press('Tab');
    }
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog', { name: 'DG-OS Browser' })).toHaveCount(0);
    await expect(page.getByRole('menubar', { name: 'Application menu bar' })).toBeVisible();
    await page.getByRole('menuitem', { name: 'File', exact: true }).click();
    await page.getByRole('menuitem', { name: 'CV', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'CV', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Download PDF', exact: true })).toHaveAttribute(
      'href',
      '/cv/Dessi_Georgieva_CV.pdf'
    );

    await page.getByRole('button', { name: 'Browser', exact: true }).click();
    await expect(page.getByRole('dialog', { name: 'DG-OS Browser' })).toBeVisible();
    await expect(start).toBeVisible();
    await expect(work).toHaveAttribute('href', '/@dessi/work');
    await work.click();
    await expect(page).toHaveURL(/\/@dessi\/work$/);
    await expect(page.getByRole('dialog', { name: 'DG-OS Browser' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Selected work', exact: true })).toBeVisible();
  });

  test('canonical public profile resolves with its own metadata', async ({ page }) => {
    await page.goto('/@dessi');
    await expect(page).toHaveURL(/\/@dessi$/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://dg-os.com/@dessi'
    );
    await expect(page.getByRole('dialog', { name: 'DG-OS Browser' })).toBeVisible();
    await expect(page.getByText(/At Publicis Media, I built OneSuite/)).toBeVisible();
    await page.getByText('About me and how I think').click();
    await expect(
      page.getByText(
        'My production work has focused on multi-tenant systems for marketing and advertising.',
        { exact: false }
      )
    ).toBeVisible();
  });

  test('profile-owned modules resolve with profile identity and fail closed', async ({ page }) => {
    const modules = [
      ['workbench', 'Workbench'],
      ['writing', 'Technical Writing'],
      ['evolution', 'Evidence & Evolution'],
      ['network', 'System Map'],
      ['resume', 'CV'],
    ] as const;

    for (const [moduleId, heading] of modules) {
      await page.goto(`/@dessi/${moduleId}`);
      await expect(page).toHaveURL(new RegExp(`/@dessi/${moduleId}$`));
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        `https://dg-os.com/@dessi/${moduleId}`
      );
      await expect(page.getByRole('heading', { name: heading, exact: true }).first()).toBeVisible();
    }

    const missingProfile = await page.request.get('/@missing-profile/network', {
      maxRedirects: 0,
    });
    expect(missingProfile.status()).toBe(404);
    expect(missingProfile.headers()['x-robots-tag']).toBe('noindex, nofollow');

    const missingModule = await page.request.get('/@dessi/unknown-module', {
      maxRedirects: 0,
    });
    expect(missingModule.status()).toBe(404);
    expect(missingModule.headers()['x-robots-tag']).toBe('noindex, nofollow');
  });

  test('home browser refits when the desktop viewport moves between displays', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/');
    const browserWindow = page.getByRole('dialog', { name: 'DG-OS Browser' });
    const compactBounds = await browserWindow.boundingBox();
    const compactDockBounds = await page.getByRole('navigation', { name: 'Dock' }).boundingBox();
    expect(compactBounds).not.toBeNull();
    expect(compactDockBounds).not.toBeNull();
    expect(compactBounds?.width ?? 0).toBeGreaterThan(1280 * 0.9);
    expect(compactBounds?.y ?? 100).toBeLessThan(80);
    const compactDockGap =
      (compactDockBounds?.y ?? 0) - ((compactBounds?.y ?? 0) + (compactBounds?.height ?? 0));
    expect(compactDockGap).toBeGreaterThanOrEqual(0);
    expect(compactDockGap).toBeLessThan(60);

    await page.setViewportSize({ width: 2048, height: 1150 });
    await expect
      .poll(async () => (await browserWindow.boundingBox())?.width ?? 0)
      .toBeGreaterThan((compactBounds?.width ?? 0) * 1.45);
    const expandedBounds = await browserWindow.boundingBox();
    expect(expandedBounds).not.toBeNull();
    expect(
      Math.abs((expandedBounds?.x ?? 0) - (2048 - (expandedBounds?.width ?? 0)) / 2)
    ).toBeLessThan(3);

    await page.setViewportSize({ width: 1280, height: 720 });
    await page.setViewportSize({ width: 2048, height: 1150 });
    await expect
      .poll(async () => (await browserWindow.boundingBox())?.width ?? 0)
      .toBeGreaterThan((compactBounds?.width ?? 0) * 1.45);
  });

  test('public systems dossier is employer-neutral', async ({ page }) => {
    await page.goto('/systems');
    await expect(
      page.getByRole('heading', {
        name: 'I take enterprise AI systems into production.',
      })
    ).toBeVisible();
    await expect(page.getByText('AI Systems Engineer · London, UK')).toBeVisible();
    await expect(page.getByText('Target role')).toHaveCount(0);
    const caseTitles = page.locator('#systems .case-study h3');
    await expect(caseTitles.nth(0)).toHaveText('Direct Acquisition Agent');
    await expect(caseTitles.nth(1)).toHaveText('YouTube Ad Agent');
    const founderClaim = page.locator('details').filter({
      hasText: 'Human Systems Platform for AI-augmented career and capability development',
    });
    await expect(founderClaim.getByText('Owner-reported')).toBeVisible();
    await expect(page.getByText('Employer context')).toHaveCount(0);
    await expect(
      page.getByRole('heading', { name: 'What the evidence does not establish.' })
    ).toBeVisible();
  });

  test('targeted application remains unindexed and leads with professional experience', async ({
    page,
    request,
  }) => {
    await page.goto('/apply/openai-codex');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      'content',
      'noindex, nofollow'
    );
    await expect(page.getByText('Target role')).toBeVisible();
    await expect(page.getByRole('link', { name: 'CV · PDF', exact: true })).toHaveAttribute(
      'href',
      '/cv/Dessi_Georgieva_OpenAI_Codex_CV.pdf'
    );
    const cv = await request.get('/cv/Dessi_Georgieva_OpenAI_Codex_CV.md');
    expect(cv.ok()).toBe(true);
    const markdown = await cv.text();
    expect(markdown).toContain('three major global advertiser accounts');
    expect(markdown).toContain('Nov 2023 - Nov 2026');
    expect(markdown).toContain('Databricks-backed serving APIs');
    expect(markdown).toContain('AWS Glue ELT pipelines');
    expect(markdown.indexOf('agent harness on AWS Bedrock AgentCore')).toBeLessThan(
      markdown.indexOf('Databricks-backed serving APIs')
    );
    expect(markdown.indexOf('## Professional Experience')).toBeGreaterThan(-1);
    expect(markdown.indexOf('## Professional Experience')).toBeLessThan(
      markdown.indexOf('## Selected Product and Engineering Work')
    );
  });

  test('dock opens and closes Workbench window', async ({ page }) => {
    await page.goto('/desktop');
    await waitForDesktopReady(page);
    const dockWorkbench = page.getByRole('button', { name: 'Workbench', exact: true });
    const workbenchAnchor = page.getByText('Intent Recognition Agent', { exact: true });

    await dockWorkbench.click();
    await expect(workbenchAnchor).toBeVisible();

    await dockWorkbench.click();
    await expect(workbenchAnchor).toHaveCount(0);
  });

  test('dock opens Profile Agent window', async ({ page }) => {
    await page.goto('/desktop');
    await waitForDesktopReady(page);
    await page.getByRole('button', { name: 'Profile Agent' }).click();
    await expect(page.getByRole('dialog', { name: 'Profile Agent' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Profile Agent', exact: true })).toBeVisible();
  });

  test('Profile Agent advanced panel runs list_projects quick action', async ({ page }) => {
    await page.goto('/desktop');
    await waitForDesktopReady(page);
    const dockAgents = page.getByRole('button', { name: 'Profile Agent', exact: true });
    await dockAgents.click();
    const terminalDialog = page.getByRole('dialog', { name: 'Profile Agent' });
    await expect(terminalDialog).toBeVisible();

    await page.getByRole('button', { name: 'Advanced', exact: true }).click();
    await page.getByRole('button', { name: 'List projects', exact: true }).click();
    await expect(page.getByText(/Tool list_projects returned \d+ project\(s\):/)).toBeVisible();
  });

  test('terminal streams a narrative reply and labels its question context', async ({ page }) => {
    const wrongAuthor = 'The Geometry of Intention was written by another author.';
    await page.addInitScript(() => {
      localStorage.setItem(
        'dg_labs_terminal_settings_v2',
        JSON.stringify({ showLlmSources: true })
      );
    });
    let releaseResponse!: () => void;
    const responseGate = new Promise<void>((resolve: () => void) => {
      releaseResponse = resolve;
    });
    let markRequestIntercepted!: () => void;
    const requestIntercepted = new Promise<void>((resolve: () => void) => {
      markRequestIntercepted = resolve;
    });

    await page.route('**/api/llm/health', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: true,
          providers: [
            {
              provider: 'openrouter',
              configured: true,
              status: 'healthy',
              message: 'Ready',
              latencyMs: 1,
            },
          ],
        }),
      });
    });

    await page.route('**/api/chat/stream', async (route) => {
      markRequestIntercepted();
      await responseGate;
      await route.fulfill({
        status: 200,
        contentType: 'text/event-stream; charset=utf-8',
        body: [
          'event: delta',
          'data: {"type":"delta","delta":"The Geometry of Intention "}',
          '',
          'event: delta',
          'data: {"type":"delta","delta":"was written by another author."}',
          '',
          'event: result',
          `data: ${JSON.stringify({ ok: true, message: `${wrongAuthor} [evidence:module-claim-geometry-of-intention-authorship]` })}`,
          '',
          'event: done',
          'data: {"ok":true}',
          '',
        ].join('\n'),
      });
    });

    await page.goto('/desktop');
    await waitForDesktopReady(page);
    await page.getByRole('button', { name: 'Profile Agent', exact: true }).click();
    await expect(page.getByRole('dialog', { name: 'Profile Agent' })).toBeVisible();

    const input = page.getByRole('textbox', { name: "Ask Dessi's public profile" });
    await expect(page.getByText('AI answers available', { exact: true })).toBeVisible();
    await input.fill('Who wrote The Geometry of Intention?');
    await input.press('Enter');
    await requestIntercepted;

    await expect(page.getByText('Preparing answer…', { exact: true })).toBeVisible();
    releaseResponse();
    await expect(page.getByText(wrongAuthor, { exact: false })).toBeVisible();
    await page.getByRole('button', { name: 'Advanced', exact: true }).click();
    await expect(page.getByText('The question matches a reviewed statement.')).toBeVisible();
    await expect(
      page.getByText('Question context includes 1 reviewed record and 1 public link.')
    ).toBeVisible();
    await expect(
      page.getByText(/citation verdict: supported|Grounded in|Trust level:/i)
    ).toHaveCount(0);
    await page.getByRole('button', { name: '[context]', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Question context' })).toBeVisible();
    await expect(
      page.getByText('The generated reply is unverified.', { exact: false })
    ).toBeVisible();
    await expect(page.getByRole('link', { name: 'Open public source' })).toHaveAttribute(
      'href',
      'https://ai-knowledge-hub.org/library/geometry-of-intention-llms-human-goals-marketing/'
    );

    await page.getByRole('button', { name: 'Ask another question', exact: true }).click();
    await expect(page.getByRole('button', { name: 'What has Dessi built? →' })).toBeVisible();

    await page.getByRole('button', { name: 'Advanced', exact: true }).click();
    await page.getByRole('checkbox', { name: 'Require direct evidence' }).check();
    await page.getByRole('button', { name: 'Close Advanced terminal' }).click();
    await input.fill(youtubeClaim);
    await input.press('Enter');
    await expect(page.locator('blockquote')).toHaveText(youtubeClaim);
    const latestEvidence = page.getByRole('button', { name: '1 reviewed record · 1 public link' });
    await latestEvidence.click();
    await expect(page.getByRole('heading', { name: 'Supporting evidence' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Open public source' })).toHaveAttribute(
      'href',
      'https://github.com/DG-creative-lab/youtube-ad-agent'
    );

    await page.getByRole('button', { name: '[context]', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Question context' })).toBeVisible();
    await expect(
      page.getByText('The generated reply is unverified.', { exact: false })
    ).toBeVisible();
    await expect(page.getByRole('link', { name: 'Open public source' })).toHaveAttribute(
      'href',
      'https://ai-knowledge-hub.org/library/geometry-of-intention-llms-human-goals-marketing/'
    );

    await latestEvidence.click();
    await expect(page.getByRole('heading', { name: 'Supporting evidence' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Open public source' })).toHaveAttribute(
      'href',
      'https://github.com/DG-creative-lab/youtube-ad-agent'
    );

    await page.getByRole('button', { name: 'Start over', exact: true }).click();
    await expect(page.getByText(wrongAuthor, { exact: false })).toHaveCount(0);
    await expect(page.getByRole('button', { name: '[context]', exact: true })).toHaveCount(0);
    await expect(
      page.getByRole('heading', {
        name: 'Ask what Dessi has built, learned, or can support with evidence.',
      })
    ).toBeVisible();
  });

  test('strict evidence displays reviewed claims without asking the model', async ({ page }) => {
    const question = 'Who wrote The Geometry of Intention?';
    const reviewed =
      'Dessi Georgieva wrote The Geometry of Intention, available on AI Knowledge Hub.';
    const wrong = 'The Geometry of Intention was written by another author.';
    let modelRequests = 0;
    await page.route('**/api/llm/health', async (route) => {
      await route.fulfill({
        json: {
          ok: true,
          providers: [{ provider: 'openrouter', configured: true, status: 'healthy' }],
        },
      });
    });
    await page.route('**/api/chat/stream', async (route) => {
      modelRequests += 1;
      await route.fulfill({ json: { ok: true, message: wrong } });
    });

    await page.goto('/desktop');
    await waitForDesktopReady(page);
    await page.getByRole('button', { name: 'Profile Agent', exact: true }).click();
    const terminal = page.getByRole('dialog', { name: 'Profile Agent' });
    await terminal.getByRole('button', { name: 'Advanced', exact: true }).click();
    await terminal.getByRole('checkbox', { name: 'Require direct evidence' }).check();
    await terminal.getByRole('button', { name: 'Close Advanced terminal' }).click();
    const input = terminal.getByRole('textbox', { name: "Ask Dessi's public profile" });

    for (const query of [question, reviewed]) {
      await input.fill(query);
      await input.press('Enter');
      await expect(
        terminal.getByText(reviewed, { exact: true }).and(terminal.locator('p'))
      ).toBeVisible();
      await expect(terminal.getByText(wrong, { exact: false })).toHaveCount(0);
      await terminal.getByRole('button', { name: '1 reviewed record · 1 public link' }).click();
      await expect(terminal.getByRole('link', { name: 'Open public source' })).toHaveAttribute(
        'href',
        'https://ai-knowledge-hub.org/library/geometry-of-intention-llms-human-goals-marketing/'
      );
      if (query === question) {
        await terminal.getByRole('button', { name: 'Start over', exact: true }).click();
      } else {
        await terminal.getByRole('button', { name: 'Close Supporting evidence' }).click();
      }
    }

    await input.fill('Who first published The Geometry of Intention?');
    await input.press('Enter');
    await expect(
      terminal.getByText('Insufficient direct evidence', { exact: false })
    ).toBeVisible();
    await expect(terminal.getByRole('button', { name: /public link/ })).toHaveCount(0);

    await input.fill(youtubeClaim);
    await input.press('Enter');
    const reviewedStatement = terminal.locator('figure').filter({ hasText: youtubeClaim });
    await expect(reviewedStatement.locator('figcaption')).toHaveText(
      'Dessi Georgieva · Reviewed statement'
    );
    await expect(reviewedStatement.locator('blockquote')).toHaveText(youtubeClaim);
    await expect(
      reviewedStatement.getByText(
        'The prototype uses sample delivery, local viewer activity and offline simulations. It includes a paused Google Ads test-account path. No live advertising return is claimed.',
        { exact: true }
      )
    ).toBeVisible();
    expect(modelRequests).toBe(0);
  });

  test('menubar View opens Workbench and resets after close', async ({ page }) => {
    await page.goto('/desktop');
    await waitForDesktopReady(page);

    const viewMenu = page.getByRole('menuitem', { name: 'View', exact: true });
    await viewMenu.click();
    await page.getByRole('menuitem', { name: 'Projects', exact: true }).click();
    const closeWorkbench = page.getByRole('button', { name: 'Close Workbench' });
    await expect(closeWorkbench).toBeVisible();

    await closeWorkbench.click();
    await expect(closeWorkbench).toHaveCount(0);

    await viewMenu.click();
    await expect(page.getByRole('menuitem', { name: 'Projects', exact: true })).toBeVisible();
    await expect(
      page.getByRole('menuitem', { name: 'Selected Systems and Agents', exact: true })
    ).toHaveCount(0);
  });

  test('Profile Agent menu entries open the agent and its advanced command guide', async ({
    page,
  }) => {
    await page.goto('/desktop');
    await waitForDesktopReady(page);

    await page.getByRole('menuitem', { name: 'View', exact: true }).click();
    await page.getByRole('menuitem', { name: 'Profile Agent', exact: true }).click();
    await expect(page.getByRole('dialog', { name: 'Profile Agent', exact: true })).toBeVisible();

    await page.getByRole('menuitem', { name: 'Help', exact: true }).click();
    await page.getByRole('menuitem', { name: 'Profile Agent Command Guide', exact: true }).click();
    const guide = page.getByTestId('help-guide-window');
    await expect(guide.getByRole('heading', { name: 'Profile Agent Command Guide' })).toBeVisible();
    await expect(
      guide.getByText('Advanced terminal command reference', { exact: true })
    ).toBeVisible();
    await expect(
      guide.getByText(
        '`open network|projects|writing|resume|terminal`: jump directly to modules.',
        { exact: false }
      )
    ).toBeVisible();
  });

  test('menubar Window -> Contact opens Connect menu', async ({ page }) => {
    await page.goto('/desktop');
    await waitForDesktopReady(page);

    await page.getByRole('menuitem', { name: 'Window', exact: true }).click();
    await page.getByRole('menuitem', { name: 'Contact...' }).click();

    await expect(page.getByRole('button', { name: 'Connect', exact: true })).toHaveAttribute(
      'aria-expanded',
      'true'
    );
    await expect(page.getByRole('link', { name: 'LinkedIn', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'GitHub', exact: true })).toBeVisible();
  });

  test('menubar Help -> DG-Labs User Guide opens and closes help window', async ({ page }) => {
    await page.goto('/desktop');
    await waitForDesktopReady(page);

    await page.getByRole('menuitem', { name: 'Help', exact: true }).click();
    await page.getByRole('menuitem', { name: 'DG-Labs User Guide' }).click();

    const guideDialog = page.getByTestId('help-guide-window');
    const closeGuide = page.getByRole('button', { name: 'Close Guide', exact: true });

    await expect(guideDialog).toBeVisible();
    await expect(
      guideDialog.getByRole('heading', { name: 'DG-Labs User Guide', exact: true })
    ).toBeVisible();
    await expect(
      guideDialog.getByText('independent AI Knowledge Hub', { exact: false })
    ).toBeVisible();
    await closeGuide.click();
    await expect(guideDialog).toHaveCount(0);
  });

  test('system map reveals a guided path and switches to the index', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/desktop');
    await waitForDesktopReady(page);
    const dockMap = page.getByRole('button', { name: 'System Map', exact: true });
    await dockMap.click();
    const closeMap = page.getByRole('button', { name: 'Close System Map', exact: true });
    if ((await closeMap.count()) === 0) {
      await dockMap.click();
    }
    await expect(closeMap).toBeVisible();

    const graph = page.getByTestId('rf__wrapper');
    await expect(
      graph.getByRole('button', { name: 'Inspect Direct Acquisition Agent' })
    ).toBeVisible();
    await expect(graph.getByRole('button', { name: 'Inspect YouTube Ad Agent' })).toBeVisible();
    await expect
      .poll(() =>
        graph.evaluate((viewport) => {
          const bounds = viewport.getBoundingClientRect();
          const cards = Array.from(viewport.querySelectorAll<HTMLElement>('[data-map-node-id]'));
          const positions = cards.map((card) => ({
            id: card.dataset.mapNodeId,
            box: card.getBoundingClientRect(),
          }));
          const layoutIssues: string[] = [];

          for (const [index, { id, box }] of positions.entries()) {
            if (
              box.left < bounds.left ||
              box.top < bounds.top ||
              box.right > bounds.right ||
              box.bottom > bounds.bottom
            ) {
              layoutIssues.push(`${id} is clipped`);
            }
            for (const { id: otherId, box: other } of positions.slice(index + 1)) {
              if (
                box.left < other.right &&
                box.right > other.left &&
                box.top < other.bottom &&
                box.bottom > other.top
              ) {
                layoutIssues.push(`${id} overlaps ${otherId}`);
              }
            }
          }
          return layoutIssues;
        })
      )
      .toEqual([]);

    await page
      .getByText('How do Dessi’s agents learn from campaign evidence?', { exact: true })
      .click();
    await expect(
      page.getByText('The Direct Acquisition Agent compares mature synthetic responses', {
        exact: false,
      })
    ).toBeVisible();

    const evolutionPath = page.getByText('How did Dessi move from data work to agent systems?', {
      exact: true,
    });
    await evolutionPath.click();
    await expect(
      page.getByText(
        'I started by turning recurring reports into reusable datasets. At Publicis Media, I built the tools that let an agent use that data. The next question was who should approve a change to a campaign.',
        { exact: true }
      )
    ).toBeVisible();

    await page.getByRole('button', { name: 'Index', exact: true }).click();
    const dataOperations = page.getByRole('button', { name: /Data Operations/ });
    await expect(dataOperations).toBeVisible();
    await dataOperations.click();
    await expect(page.getByText('Self-reported / Private evidence boundary')).toBeVisible();
    await expect(page.getByText('Direct / Private evidence boundary')).toBeVisible();
  });

  test('window lifecycle survives rapid open/close and refocus', async ({ page }) => {
    await page.goto('/desktop');
    await waitForDesktopReady(page);

    const dockWorkbench = page.getByRole('button', { name: 'Workbench', exact: true });
    const dockAgents = page.getByRole('button', { name: 'Profile Agent', exact: true });
    const closeWorkbench = page.getByRole('button', { name: 'Close Workbench', exact: true });
    const closeAgents = page.getByRole('button', { name: 'Close Profile Agent', exact: true });

    // Rapid lifecycle operations via dock toggles (more stable than titlebar dots during motion).
    await dockWorkbench.click();
    await dockAgents.click();
    await expect(closeWorkbench).toBeVisible();
    await expect(closeAgents).toBeVisible();

    await dockWorkbench.click();
    await expect(closeWorkbench).toHaveCount(0);
    await dockWorkbench.click();
    await expect(closeWorkbench).toBeVisible();

    await dockAgents.click();
    await expect(closeAgents).toHaveCount(0);
    await dockAgents.click();
    await expect(closeAgents).toBeVisible();
    await expect(closeWorkbench).toBeVisible();
  });
});

test.describe('mobile smoke', () => {
  test('mobile platform home and OS routes resolve', async ({ request }) => {
    const ua =
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';

    const platformHome = await request.get('/', {
      headers: { 'user-agent': ua },
      maxRedirects: 0,
    });
    expect(platformHome.status()).toBe(200);
    const platformHtml = await platformHome.text();
    expect(platformHtml).toContain('A professional profile you can explore');
    expect(platformHtml).toContain('href="/@dessi"');
    expect(platformHtml).toContain('https://dg-os.com/');

    const lock = await request.get('/mobile/lock', {
      headers: { 'user-agent': ua },
      maxRedirects: 0,
    });
    // The compatibility route now exposes the reviewed profile without an unlock state.
    expect(lock.status()).toBe(302);
    expect(lock.headers().location).toBe('/@dessi');

    const home = await request.get('/mobile', {
      headers: { 'user-agent': ua },
      maxRedirects: 0,
    });
    expect(home.status()).toBe(302);
    expect(home.headers().location).toBe('/@dessi');

    const projects = await request.get('/mobile/apps/projects', {
      headers: { 'user-agent': ua },
    });
    expect(projects.status()).toBe(200);
    const projectsHtml = await projects.text();
    expect(projectsHtml).toContain('All projects, tools and technical details');
    expect(projectsHtml).toContain('Production Programmatic Agent Platform');
    expect(projectsHtml).toContain('Selected Systems and Agents');
    expect(projectsHtml).toContain('Direct Acquisition Agent');
    expect(projectsHtml).toContain('YouTube Ad Agent');

    const notes = await request.get('/mobile/apps/notes', {
      headers: { 'user-agent': ua },
    });
    expect(notes.status()).toBe(200);
    const notesHtml = await notes.text();
    expect(notesHtml).toContain('Technical Writing');
    expect(notesHtml).toContain('Selected analysis');
    expect(notesHtml).toContain('href="https://ai-knowledge-hub.org/library/"');
    expect(notesHtml).toContain('href="https://skills.ai-knowledge-hub.org/"');
    expect(notesHtml).toContain('href="https://harness.ai-knowledge-hub.org/"');

    const evolution = await request.get('/mobile/apps/evolution', {
      headers: { 'user-agent': ua },
    });
    expect(evolution.status()).toBe(200);
    const evolutionHtml = await evolution.text();
    expect(evolutionHtml).toContain('what prompted each decision');
    expect(evolutionHtml).toContain('How the loop works');
    expect(evolutionHtml).toContain('Ideas in motion');

    const resume = await request.get('/mobile/apps/resume', {
      headers: { 'user-agent': ua },
    });
    expect(resume.status()).toBe(200);
    const resumeHtml = await resume.text();
    expect(resumeHtml).toContain('experience, technical focus, and selected systems and agents.');
    expect(resumeHtml).toContain('Download PDF');

    const legacyResume = await request.get('/mobile/apps/resume', {
      headers: { 'user-agent': ua },
      maxRedirects: 0,
    });
    expect(legacyResume.status()).toBe(302);
    expect(legacyResume.headers().location).toBe('/@dessi/resume');

    const systems = await request.get('/systems', {
      headers: { 'user-agent': ua },
    });
    expect(systems.status()).toBe(200);
    const systemsHtml = await systems.text();
    expect(systemsHtml).toContain('AI Systems Engineer');
    expect(systemsHtml).toContain('What the evidence does not establish.');

    const profile = await request.get('/@dessi', {
      headers: { 'user-agent': ua },
      maxRedirects: 0,
    });
    expect(profile.status()).toBe(200);
    const profileHtml = await profile.text();
    expect(profileHtml).toContain('Public profile / @dessi');
    expect(profileHtml).toContain('Dessi Georgieva');
    expect(profileHtml).toContain('Explore the profile');
    expect(profileHtml).toContain('https://dg-os.com/@dessi');
    expect(profileHtml).toContain('href="/"');
    expect(profileHtml).toContain('href="/@dessi/workbench"');
    expect(profileHtml).toContain('href="/@dessi/writing"');
    expect(profileHtml).toContain('href="/@dessi/evolution"');
    expect(profileHtml).toContain('href="/@dessi/network"');
    expect(profileHtml).toContain('href="/@dessi/resume"');

    const profileNetwork = await request.get('/@dessi/network', {
      headers: { 'user-agent': ua },
      maxRedirects: 0,
    });
    expect(profileNetwork.status()).toBe(200);
    const profileNetworkHtml = await profileNetwork.text();
    expect(profileNetworkHtml).toContain('System Map');
    expect(profileNetworkHtml).toContain('href="/@dessi"');
    expect(profileNetworkHtml).toContain('https://dg-os.com/@dessi/network');

    const profileResume = await request.get('/@dessi/resume', {
      headers: { 'user-agent': ua },
      maxRedirects: 0,
    });
    expect(profileResume.status()).toBe(200);
    const profileResumeHtml = await profileResume.text();
    expect(profileResumeHtml).toContain('>CV</h1>');
    expect(profileResumeHtml).toContain('/cv/Dessi_Georgieva_CV.pdf');
    expect(profileResumeHtml).toContain('https://dg-os.com/@dessi/resume');

    const missingProfile = await request.get('/@missing-profile', {
      headers: { 'user-agent': ua },
      maxRedirects: 0,
    });
    expect(missingProfile.status()).toBe(404);
    expect(missingProfile.headers()['x-robots-tag']).toBe('noindex, nofollow');

    const missingModule = await request.get('/@dessi/unknown-module', {
      headers: { 'user-agent': ua },
      maxRedirects: 0,
    });
    expect(missingModule.status()).toBe(404);
    expect(missingModule.headers()['x-robots-tag']).toBe('noindex, nofollow');

    const terminal = await request.get('/mobile/apps/terminal', {
      headers: { 'user-agent': ua },
    });
    expect(terminal.status()).toBe(200);
    const terminalHtml = await terminal.text();
    expect(terminalHtml).toContain('What has Dessi built?');
    expect(terminalHtml).toContain('aria-label="Ask Dessi&#x27;s public profile"');

    const network = await request.get('/mobile/apps/network', {
      headers: { 'user-agent': ua },
    });
    expect(network.status()).toBe(200);
    const networkHtml = await network.text();
    expect(networkHtml).toContain('System Map');
    expect(networkHtml).toContain('The mobile index keeps every relationship readable.');
    expect(networkHtml).toContain('component-url="/src/components/network/NetworkApp.tsx"');
  });
});

test('a hiring visitor gets linked public answers without provider access', async ({ page }) => {
  let chatRequests = 0;
  await page.route('**/api/llm/health', (route) =>
    route.fulfill({
      json: {
        ok: true,
        providers: [{ provider: 'openrouter', configured: false, status: 'missing_key' }],
      },
    })
  );
  await page.route('**/api/chat/stream', (route) => {
    chatRequests++;
    return route.abort();
  });
  await page.goto('/apps/terminal');
  await expect(page.getByText('Profile search available', { exact: true })).toBeVisible();
  const results = page.getByRole('region', { name: 'Profile search results' });
  for (const [label, answer] of [
    ['What has Dessi built?', 'three global advertiser accounts'],
    ['Which work demonstrates agent reliability?', 'tool selection'],
    ['What kind of problems is Dessi best suited to solve?', 'turning an AI prototype'],
  ]) {
    await page.getByRole('button', { name: label + ' →' }).click();
    await expect(results).toContainText(answer);
    await expect(results.getByRole('link').first()).toHaveAttribute(
      'href',
      'https://dg-os.com/@dessi/onesuite-programmatic'
    );
    await expect(results).not.toContainText('Identity aliases');
    await page.getByRole('button', { name: 'Start over' }).click();
    await expect(results).toHaveCount(0);
  }
  const input = page.getByRole('textbox', { name: "Ask Dessi's public profile" });
  await input.fill('What did Dessi personally build at Publicis Media?');
  await input.press('Enter');
  await expect(results).toContainText('DV360');
  await input.fill('What is zxyzzq?');
  await input.press('Enter');
  await expect(page.getByText(/couldn’t find a matching profile record/)).toBeVisible();
  await expect(page.getByText(/1 reviewed record/)).toHaveCount(0);
  expect(chatRequests).toBe(0);
  expect(
    await page.evaluate(() => sessionStorage.getItem('dg_labs_terminal_llm_count'))
  ).toBeNull();
});

test('cancelling delayed profile search cannot restore an old result', async ({ page }) => {
  await page.route('**/api/llm/health', (route) =>
    route.fulfill({
      json: {
        ok: true,
        providers: [{ provider: 'openrouter', configured: false, status: 'timeout' }],
      },
    })
  );
  let release!: () => void;
  const hold = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/api/tools', async (route) => {
    await hold;
    await route.continue();
  });
  await page.goto('/apps/terminal');
  await expect(page.getByText('Profile search available', { exact: true })).toBeVisible();
  const pending = page.waitForRequest('**/api/tools');
  await page.getByRole('button', { name: 'What has Dessi built? →' }).click();
  await pending;
  try {
    await page
      .getByRole('button', { name: /stop|cancel/i })
      .first()
      .click({ timeout: 4000 });
  } finally {
    release();
  }
  await page.getByRole('button', { name: 'Start over' }).click();
  await page.getByRole('button', { name: 'Which work demonstrates agent reliability? →' }).click();
  const results = page.getByRole('region', { name: 'Profile search results' });
  await expect(results).toHaveCount(1);
  await expect(results).toContainText('independent beta');
  await expect(results).not.toContainText('Learning Foundry');
});

test('the web CV links directly to the selected profile', async ({ page }) => {
  await page.goto('/@dessi/resume');
  await expect(page.getByRole('link', { name: 'Portfolio', exact: true })).toHaveAttribute(
    'href',
    'https://dg-os.com/@dessi'
  );
});

test('recruiters can follow related evidence without losing project context', async ({ page }) => {
  await page.goto('/@dessi');
  await expect(
    page.getByText(
      /Open to applied AI, AI systems and forward-deployed engineering roles in London/
    )
  ).toBeVisible();
  await page.goto('/@dessi/workbench');
  const infra = page.getByRole('link', { name: 'Agent infrastructure and reliability' });
  await infra.focus();
  await page.keyboard.press('Enter');
  await expect(
    page.getByRole('heading', { name: 'Gateplane Agent Control Plane' })
  ).toBeInViewport();
  await expect(
    page.locator('#project-gateplane-enterprise-auth').getByRole('link', { name: /See evaluation/ })
  ).toHaveAttribute('href', '/systems#case-gateplane-control-plane');
  await page.goto('/@dessi/onesuite-programmatic');
  await page.getByText('How it worked', { exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'When development deployments stopped' })
  ).toBeVisible();
  await page.goto('/@dessi/agentic-commerce');
  await expect(page.getByText(/I designed the workspace, the experiments/)).toBeVisible();
  await expect(page.getByText(/Our team gave ChatGPT/)).toBeVisible();
  await page.getByRole('link', { name: /What changed in this project/ }).click();
  const limits = page.getByText('No public coding-task solve-rate benchmark yet.', { exact: true });
  await expect(limits).toBeHidden();
  await page.locator('summary').filter({ hasText: 'Current boundaries' }).click();
  await expect(limits).toBeVisible();
});

test('a failed provider can still show the retrieved case with an explicit search label', async ({
  page,
}) => {
  await page.route('**/api/llm/health', (route) =>
    route.fulfill({
      json: {
        ok: true,
        providers: [{ provider: 'openrouter', configured: true, status: 'healthy' }],
      },
    })
  );
  let calls = 0;
  await page.route('**/api/chat/stream', (route) => {
    calls++;
    return route.fulfill({
      status: 503,
      json: { code: 'PROVIDER_ERROR', message: 'Service unavailable' },
    });
  });
  await page.goto('/apps/terminal');
  await expect(page.getByText('AI answers available', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Which work demonstrates agent reliability? →' }).click();
  const results = page.getByRole('region', { name: 'Profile search results' });
  await expect(results).toContainText('No AI generation');
  await expect(results).toContainText('tool selection');
  expect(calls).toBe(1);
});

test('terminal prompt recalls drafts, completes commands and clears without running recalled text', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/apps/terminal');
  const input = page.getByRole('textbox', { name: "Ask Dessi's public profile" });
  const output = page.getByRole('log', { name: 'Terminal output' });
  await expect(input).toBeFocused();
  await expect(page.locator('.terminal-cursor')).toHaveCSS('animation-name', 'none');
  await input.fill('who');
  await input.press('Tab');
  await expect(input).toHaveValue('whoami');
  await expect(output).toBeEmpty();
  await input.press('Enter');
  await expect(output).toContainText('guest@dg-os ~/dessi % whoami');
  await expect(output).toContainText('Dessi Georgieva');
  await input.fill('draft');
  await input.press('ArrowUp');
  await expect(input).toHaveValue('whoami');
  await input.press('ArrowDown');
  await expect(input).toHaveValue('draft');
  await input.press('Shift+Enter');
  await input.press('a');
  await input.press('ArrowUp');
  await expect(input).toHaveValue('draft\na');
  await input.press('Control+l');
  await expect(output).toBeEmpty();
  await expect(input).toHaveValue('draft\na');
  await input.fill('clear');
  await input.press('Enter');
  await expect(page.getByRole('heading', { name: 'Profile Agent', exact: true })).toHaveCount(0);
  await input.press('ArrowUp');
  await input.press('ArrowUp');
  await expect(input).toHaveValue('whoami');
  await expect(output).toBeEmpty();
  await input.press('Enter');
  await input.press('Meta+k');
  await expect(output).toBeEmpty();
  await page.getByRole('button', { name: 'Start over' }).click();
  await input.press('ArrowUp');
  await expect(input).toHaveValue('');
  await expect(page.getByRole('button', { name: 'What has Dessi built? →' })).toBeInViewport();
});

test('Ctrl+C interrupts a terminal tool and leaves the prompt ready', async ({ page }) => {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/api/tools', async (route) => {
    await gate;
    await route.fulfill({
      json: { ok: true, tool: 'profile_context', result: { lines: ['Late reply'] } },
    });
  });
  await page.goto('/apps/terminal');
  const input = page.getByRole('textbox', { name: "Ask Dessi's public profile" });
  const output = page.getByRole('log', { name: 'Terminal output' });
  await input.fill('projects');
  const requested = page.waitForRequest('**/api/tools');
  const aborted = page.waitForEvent('requestfailed', (request) =>
    request.url().endsWith('/api/tools')
  );
  await input.press('Enter');
  await requested;
  try {
    await expect(page.getByRole('button', { name: 'Stop response' })).toBeVisible();
    await input.press('Control+c');
    await aborted;
    await expect(output).toContainText('^C');
  } finally {
    release();
  }
  await input.fill('whoami');
  await input.press('Enter');
  await expect(output).toContainText('Dessi Georgieva');
  await expect(output).not.toContainText('Late reply');
});

test('terminal toolbar hydrates with the visitor’s local clock', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error' && /hydrat/i.test(message.text())) errors.push(message.text());
  });
  await page.clock.setFixedTime(new Date('2032-05-14T11:23:00Z'));
  await page.goto('/apps/terminal');
  await expect(page.getByRole('menubar')).toContainText('May');
  await expect(page.getByRole('textbox', { name: "Ask Dessi's public profile" })).toBeFocused();
  expect(errors).toEqual([]);
});
