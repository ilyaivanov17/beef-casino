const { chromium } = require('playwright');

const slotRoutes = [
  '/slots/',
  '/en/slots/',
  '/pl/slots/',
  '/es/slots/',
  '/pt/slots/',
  '/ja/slots/'
];

async function inspectPage(page, path, expectedCards = null) {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const response = await page.goto(`http://127.0.0.1:4173${path}`, { waitUntil: 'networkidle' });
  const result = await page.evaluate(async () => {
    const cards = [...document.querySelectorAll('.slot-game-card')];
    const images = cards.map(card => card.querySelector('img')).filter(Boolean);

    await Promise.all(images.map(async image => {
      image.loading = 'eager';
      try { await image.decode(); } catch (_) { /* reported below */ }
    }));

    const anchors = cards.map(card => {
      const link = card.querySelector('.slot-game-card-link');
      if (!link) return false;
      const segments = new URL(link.href).pathname.split('/').filter(Boolean);
      return segments.length >= 2 && segments[segments.length - 2] === 'slots';
    });
    const profileStatuses = await Promise.all(cards.map(async card => {
      const link = card.querySelector('.slot-game-card-link');
      try {
        const response = await fetch(link.href);
        return response.status;
      } catch (_) {
        return 0;
      }
    }));

    // Lightweight accessibility smoke checks on each sampled route.
    const controlsWithoutNames = [...document.querySelectorAll('input:not([type="hidden"]), select, textarea')]
      .filter(control => !control.getAttribute('aria-label') &&
        !control.getAttribute('aria-labelledby') &&
        !(control.labels && control.labels.length) &&
        !control.closest('label'))
      .map(control => ({ tag: control.tagName.toLowerCase(), type: control.type || '', id: control.id }));
    const unnamedButtons = [...document.querySelectorAll('button')]
      .filter(button => !button.getAttribute('aria-label') &&
        !button.getAttribute('aria-labelledby') &&
        !button.getAttribute('title') &&
        !button.textContent.trim())
      .map(button => button.id || button.className || 'unnamed button');
    const unnamedLinks = [...document.querySelectorAll('a[href]')]
      .filter(link => !link.getAttribute('aria-label') &&
        !link.getAttribute('aria-labelledby') &&
        !link.getAttribute('title') &&
        !link.textContent.trim() &&
        ![...link.querySelectorAll('img[alt]')].some(image => image.alt.trim()))
      .map(link => link.getAttribute('href'));
    const accessibility = {
      language: document.documentElement.lang,
      mainLandmarks: document.querySelectorAll('main').length,
      h1Count: document.querySelectorAll('h1').length,
      skipLink: Boolean(document.querySelector('a.skip-link')),
      skipTarget: Boolean(document.querySelector('a.skip-link') &&
        document.querySelector(document.querySelector('a.skip-link').getAttribute('href'))),
      imagesMissingAlt: [...document.querySelectorAll('img')].filter(image => !image.hasAttribute('alt')).length,
      controlsWithoutNames,
      unnamedButtons,
      unnamedLinks
    };

    return {
      accessibility,
      width: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
      title: document.title,
      cards: cards.length,
      images: images.map(image => ({
        alt: image.alt.trim(),
        loaded: image.complete && image.naturalWidth > 0
      })),
      anchors,
      profileStatuses,
      tables: [...document.querySelectorAll('.table-scroll-container')].map(container => ({
        clientWidth: container.clientWidth,
        scrollWidth: container.scrollWidth,
        hasTable: Boolean(container.querySelector('table')),
        headers: container.querySelectorAll('th').length,
        cells: container.querySelectorAll('td').length,
        sample: container.querySelector('table')?.outerHTML.slice(0, 500) || ''
      })),
      columns: getComputedStyle(document.querySelector('.slots-catalog-grid') || document.body)
        .gridTemplateColumns.split(' ').filter(Boolean).length,
      cardLayout: (() => {
        const link = document.querySelector('.slot-game-card-link');
        const art = document.querySelector('.slot-game-card-art');
        const artRect = art?.getBoundingClientRect();
        const card = document.querySelector('.slot-game-card');
        return {
          direction: link ? getComputedStyle(link).flexDirection : 'missing',
          artRatio: artRect?.height ? artRect.width / artRect.height : 0,
          cardWidth: card?.getBoundingClientRect().width || 0
        };
      })()
    };
  });

  const galleryOk = expectedCards === null || (
    result.cards === expectedCards &&
    result.images.length === expectedCards &&
    result.images.every(image => image.alt.length > 0 && image.loaded) &&
    result.anchors.length === expectedCards &&
    result.anchors.every(Boolean) &&
    result.profileStatuses.length === expectedCards &&
    result.profileStatuses.every(status => status === 200)
  );
  const tableStructureOk = expectedCards === null || result.tables.length === 0;
  const a11y = result.accessibility;
  const accessibilityOk = Boolean(a11y.language) &&
    a11y.mainLandmarks === 1 &&
    a11y.h1Count === 1 &&
    a11y.skipLink &&
    a11y.skipTarget &&
    a11y.imagesMissingAlt === 0 &&
    a11y.controlsWithoutNames.length === 0 &&
    a11y.unnamedButtons.length === 0 &&
    a11y.unnamedLinks.length === 0;
  const ok = Boolean(response) &&
    response.status() === 200 &&
    result.title &&
    result.scrollWidth <= result.width + 1 &&
    errors.length === 0 &&
    galleryOk &&
    tableStructureOk &&
    accessibilityOk;

  if (!ok) console.log(`  diagnostics ${path}: title=${Boolean(result.title)} pageOverflow=${result.scrollWidth > result.width + 1} galleryOk=${galleryOk} tableStructureOk=${tableStructureOk} accessibilityOk=${accessibilityOk} a11y=${JSON.stringify(a11y)} profileRoutes=${result.profileStatuses.filter(status => status === 200).length}/${result.profileStatuses.length} tableHeaders=${Math.max(0, ...result.tables.map(table => table.headers))} tableCells=${Math.max(0, ...result.tables.map(table => table.cells))} tableSample=${JSON.stringify(result.tables[0]?.sample || '')} tableWrappers=${result.tables.length} tablesWithContent=${result.tables.filter(table => table.headers > 0 && table.cells > 0).length}`);
  console.log(`${ok ? 'OK' : 'FAIL'} ${path} status=${response?.status()} viewport=${result.width}/${result.scrollWidth} cards=${result.cards} images=${result.images.filter(image => image.loaded).length}/${result.images.length} profileLinks=${result.anchors.filter(Boolean).length}/${result.anchors.length} profileRoutes=${result.profileStatuses.filter(status => status === 200).length}/${result.profileStatuses.length} tables=${result.tables.length} tableScroll=${result.tables.filter(table => table.scrollWidth > table.clientWidth + 1).length} a11y=${accessibilityOk ? 'pass' : 'fail'} jsErrors=${errors.length}`);
  return { ok, result };
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  let failed = false;

  for (const path of ['/', '/es/', '/pt/', '/pl/', '/ja/', '/bonuses/']) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
    const check = await inspectPage(page, path);
    if (!check.ok) failed = true;
    await page.close();
  }

  for (const path of slotRoutes) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
    const check = await inspectPage(page, path, 35);
    if (!check.ok) failed = true;
    await page.close();
  }

  // Header direction behavior: verify the real on-screen position, not only its CSS class.
  async function readHeaderVisibility(page) {
    return page.locator('.lobby-header').evaluate(el => {
      const rect = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      return {
        top: rect.top,
        bottom: rect.bottom,
        height: rect.height,
        visibility: style.visibility,
        display: style.display,
        visible: style.display !== 'none' && style.visibility !== 'hidden' &&
          rect.bottom > 0 && rect.top < window.innerHeight
      };
    });
  }
  async function scrollInSmallSteps(page, distance, step) {
    const count = Math.ceil(Math.abs(distance) / step);
    const direction = distance > 0 ? 1 : -1;
    for (let i = 0; i < count; i++) {
      await page.evaluate(delta => window.scrollBy(0, delta), direction * step);
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    }
  }

  const headerPage = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await headerPage.goto('http://127.0.0.1:4173/slots/', { waitUntil: 'networkidle' });
  await scrollInSmallSteps(headerPage, 650, 20);
  await headerPage.waitForTimeout(300);
  const desktopHidden = await readHeaderVisibility(headerPage);
  await scrollInSmallSteps(headerPage, -80, 3);
  await headerPage.waitForTimeout(300);
  const desktopRevealed = await readHeaderVisibility(headerPage);
  const desktopHeaderOk = !desktopHidden.visible && desktopRevealed.visible && desktopRevealed.top >= -2;
  console.log(`${desktopHeaderOk ? 'OK' : 'FAIL'} desktop header down/up hidden=${!desktopHidden.visible} revealed=${desktopRevealed.visible} top=${desktopRevealed.top.toFixed(1)}px`);
  if (!desktopHeaderOk) failed = true;
  await headerPage.close();

  // Mobile: several 3px upward deltas must accumulate and reveal the actual header.
  const mobileHeaderPage = await browser.newPage({
    viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true
  });
  await mobileHeaderPage.goto('http://127.0.0.1:4173/slots/', { waitUntil: 'networkidle' });
  await scrollInSmallSteps(mobileHeaderPage, 520, 12);
  await mobileHeaderPage.waitForTimeout(300);
  const mobileHidden = await readHeaderVisibility(mobileHeaderPage);
  await scrollInSmallSteps(mobileHeaderPage, -60, 3);
  await mobileHeaderPage.waitForTimeout(300);
  const mobileRevealed = await readHeaderVisibility(mobileHeaderPage);
  const mobileHeaderOk = !mobileHidden.visible && mobileRevealed.visible && mobileRevealed.top >= -2;
  console.log(`${mobileHeaderOk ? 'OK' : 'FAIL'} mobile header small upward deltas hidden=${!mobileHidden.visible} revealed=${mobileRevealed.visible} top=${mobileRevealed.top.toFixed(1)}px`);
  if (!mobileHeaderOk) failed = true;

  const mobileMenuButton = mobileHeaderPage.locator('#mobile-menu-btn');
  if (await mobileMenuButton.count()) {
    await mobileMenuButton.click();
    const menuOpen = await mobileHeaderPage.locator('#mobile-menu').evaluate(el => !el.classList.contains('hidden'));
    const headerWithMenu = await readHeaderVisibility(mobileHeaderPage);
    const menuHeaderOk = menuOpen && headerWithMenu.visible;
    console.log(`${menuHeaderOk ? 'OK' : 'FAIL'} mobile header remains visible with menu open=${menuOpen} headerVisible=${headerWithMenu.visible}`);
    if (!menuHeaderOk) failed = true;
  } else {
    console.log('FAIL mobile menu button not found for header interaction test');
    failed = true;
  }
  await mobileHeaderPage.close();

  // Ordinary outbound sources must retain their real destinations, including when added dynamically.
  const outboundPage = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await outboundPage.goto('http://127.0.0.1:4173/slots/', { waitUntil: 'networkidle' });
  const outboundResult = await outboundPage.evaluate(async () => {
    const original = document.createElement('a');
    original.href = 'https://www.gluecksspiel-behoerde.de/source';
    original.target = '_blank';
    original.rel = 'noopener';
    original.textContent = 'official source';
    document.body.appendChild(original);
    await new Promise(resolve => setTimeout(resolve, 50));
    const externalHref = original.getAttribute('href');
    const externalTarget = original.getAttribute('target');
    const externalRel = original.getAttribute('rel');
    const internal = document.createElement('a');
    internal.href = '/en/slots/';
    document.body.appendChild(internal);
    const internalHref = internal.getAttribute('href');
    const mail = document.createElement('a');
    mail.href = 'mailto:info@example.org';
    document.body.appendChild(mail);
    const mailHref = mail.getAttribute('href');
    return { externalHref, externalTarget, externalRel, internalHref, mailHref };
  });
  const outboundOk = outboundResult.externalHref === 'https://www.gluecksspiel-behoerde.de/source' &&
    outboundResult.externalTarget === '_blank' &&
    outboundResult.externalRel === 'noopener' &&
    outboundResult.internalHref === '/en/slots/' &&
    outboundResult.mailHref === 'mailto:info@example.org';
  console.log(`${outboundOk ? 'OK' : 'FAIL'} outbound links external=${outboundResult.externalHref} target=${outboundResult.externalTarget} internal=${outboundResult.internalHref} mail=${outboundResult.mailHref}`);
  if (!outboundOk) failed = true;
  await outboundPage.close();

  // Exercise catalogue search against real catalogue entries and reset behaviour.
  const searchPage = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await searchPage.goto('http://127.0.0.1:4173/en/slots/', { waitUntil: 'networkidle' });
  const search = searchPage.locator('#slot-catalog-search');
  await search.fill('Bigger Bass Bonanza');
  const titleMatches = await searchPage.locator('.slot-game-card:visible').count();
  const firstTitle = await searchPage.locator('.slot-game-card:visible h3').first().textContent();
  await search.fill('Bigger Bass');
  const multiWordMatches = await searchPage.locator('.slot-game-card:visible').count();
  await search.fill('Biger Bass Bonanza');
  const typoMatches = await searchPage.locator('.slot-game-card:visible').count();
  const typoFirstTitle = await searchPage.locator('.slot-game-card:visible h3').first().textContent();
  // Search metadata written in another locale.
  await search.fill('frutas de colores');
  const crossLanguageMatches = await searchPage.locator('.slot-game-card:visible').count();
  // Search a phrase that appears in the game description, not the title/provider.
  await search.fill('Dual Reactions');
  const descriptionMatches = await searchPage.locator('.slot-game-card:visible').count();
  const descriptionMatchTitle = await searchPage.locator('.slot-game-card:visible h3').first().textContent();
  // Longer editorial/profile text must not be searchable.
  await search.fill('variable number of symbol positions');
  const longTextMatches = await searchPage.locator('.slot-game-card:visible').count();
  await search.fill('Pragmatic Play');
  const providerMatches = await searchPage.locator('.slot-game-card:visible').count();
  await search.fill('no-such-game-123');
  const emptyStateVisible = await searchPage.locator('#slot-catalog-empty').isVisible();
  await searchPage.locator('#slot-catalog-clear').click();
  const restoredCount = await searchPage.locator('.slot-game-card:visible').count();
  const searchOk = titleMatches === 1 && firstTitle.trim() === 'Bigger Bass Bonanza' &&
    multiWordMatches === 1 && typoMatches === 1 && typoFirstTitle.trim() === 'Bigger Bass Bonanza' &&
    crossLanguageMatches > 0 &&
    descriptionMatches === 1 && descriptionMatchTitle.trim() === 'Bonanza' &&
    longTextMatches === 0 && providerMatches > 0 && emptyStateVisible && restoredCount === 35;
  console.log(`${searchOk ? 'OK' : 'FAIL'} catalogue search title=${titleMatches} multiword=${multiWordMatches} typo=${typoMatches} crossLanguage=${crossLanguageMatches} description=${descriptionMatches} (${descriptionMatchTitle?.trim()}) longText=${longTextMatches} provider=${providerMatches} empty=${emptyStateVisible} reset=${restoredCount}/35`);
  if (!searchOk) failed = true;
  await searchPage.close();

  // Check the redesigned search control at narrow mobile and desktop widths.
  const mobileSearchPage = await browser.newPage({ viewport: { width: 360, height: 780 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await mobileSearchPage.goto('http://127.0.0.1:4173/slots/', { waitUntil: 'networkidle' });
  const mobileSearchMetrics = await mobileSearchPage.locator('.slot-search-panel').evaluate(panel => {
    const field = panel.querySelector('.slot-search-field');
    const input = panel.querySelector('#slot-catalog-search');
    const panelRect = panel.getBoundingClientRect();
    const fieldRect = field.getBoundingClientRect();
    return {
      panelWidth: panelRect.width,
      panelRight: panelRect.right,
      fieldWidth: fieldRect.width,
      fieldHeight: fieldRect.height,
      inputFontSize: parseFloat(getComputedStyle(input).fontSize),
      iconWidth: panel.querySelector('.slot-search-icon').getBoundingClientRect().width,
      iconHeight: panel.querySelector('.slot-search-icon').getBoundingClientRect().height,
      visibleLabel: Boolean(panel.querySelector('.slot-search-label-title')?.textContent.trim())
    };
  });
  const mobileSearchOk = mobileSearchMetrics.panelRight <= 360 && mobileSearchMetrics.fieldWidth > 280 &&
    mobileSearchMetrics.fieldHeight >= 54 && mobileSearchMetrics.inputFontSize >= 16 && mobileSearchMetrics.iconWidth <= 24 && mobileSearchMetrics.iconHeight <= 24 && mobileSearchMetrics.visibleLabel;
  console.log(`${mobileSearchOk ? 'OK' : 'FAIL'} mobile search panel width=${mobileSearchMetrics.panelWidth.toFixed(1)} field=${mobileSearchMetrics.fieldWidth.toFixed(1)}x${mobileSearchMetrics.fieldHeight.toFixed(1)} font=${mobileSearchMetrics.inputFontSize}px`);
  if (!mobileSearchOk) failed = true;
  await mobileSearchPage.close();

  const desktopSearchPage = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await desktopSearchPage.goto('http://127.0.0.1:4173/slots/', { waitUntil: 'networkidle' });
  const desktopSearchMetrics = await desktopSearchPage.locator('.slot-search-panel').evaluate(panel => {
    const rect = panel.getBoundingClientRect();
    const field = panel.querySelector('.slot-search-field').getBoundingClientRect();
    return { panelWidth: rect.width, fieldWidth: field.width, fieldHeight: field.height };
  });
  const desktopSearchOk = desktopSearchMetrics.panelWidth >= 500 && desktopSearchMetrics.fieldWidth >= 450 && desktopSearchMetrics.fieldHeight >= 58;
  console.log(`${desktopSearchOk ? 'OK' : 'FAIL'} desktop search panel width=${desktopSearchMetrics.panelWidth.toFixed(1)} field=${desktopSearchMetrics.fieldWidth.toFixed(1)}x${desktopSearchMetrics.fieldHeight.toFixed(1)}`);
  if (!desktopSearchOk) failed = true;
  await desktopSearchPage.close();

  // Check the image-first three-column desktop layout on the German catalogue.
  const desktop = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  const desktopCheck = await inspectPage(desktop, '/slots/', 35);
  const desktopCardLayout = desktopCheck.result.cardLayout;
  const desktopCardOk = desktopCheck.result.columns === 3 &&
    desktopCardLayout.direction === 'column' &&
    desktopCardLayout.cardWidth >= 340 &&
    Math.abs(desktopCardLayout.artRatio - (16 / 9)) < 0.03;
  if (!desktopCheck.ok || !desktopCardOk) {
    console.log(`FAIL /slots/ desktop columns=${desktopCheck.result.columns} direction=${desktopCardLayout.direction} cardWidth=${desktopCardLayout.cardWidth.toFixed(1)} artRatio=${desktopCardLayout.artRatio.toFixed(3)} expected=3 columns, vertical cards, width>=340px, 16:9 artwork`);
    failed = true;
  }
  await desktop.close();

  // Verify the German informational calculator and ensure no unverified partner CTA appears.
  const calculatorPage = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await calculatorPage.goto('http://127.0.0.1:4173/slots/', { waitUntil: 'networkidle' });
  const calculator = calculatorPage.locator('[data-wager-form]');
  const calculatorExists = await calculator.count() === 1;
  if (!calculatorExists) {
    console.log('FAIL German bonus calculator is missing');
    failed = true;
  } else {
    await calculator.locator('[name="deposit"]').fill('100');
    await calculator.locator('[name="bonus"]').fill('100');
    await calculator.locator('[name="wager"]').fill('30');
    await calculator.locator('[name="basis"]').selectOption('deposit_bonus');
    await calculator.locator('[name="contribution"]').fill('20');
    await calculator.locator('button[type="submit"]').click();
    const resultText = await calculator.locator('[data-wager-result]').textContent();
    const ctaCount = await calculator.locator('[data-wager-cta]').count();
    const calculatorOk = resultText.includes('6.000,00') && resultText.includes('30.000,00') && ctaCount === 0;
    console.log(`${calculatorOk ? 'OK' : 'FAIL'} bonus calculator result; unverified partner CTA count=${ctaCount}: ${resultText.trim()}`);
    if (!calculatorOk) failed = true;
  }
  await calculatorPage.close();

  // Verify that the localized informational calculator exists and that unverified offers/rankings stay hidden.
  const localizedCases = [
    { path: '/en/slots/', heading: 'Bonus wagering calculator' },
    { path: '/pl/slots/', heading: 'Kalkulator obrotu bonusem' },
    { path: '/es/slots/', heading: 'Calculadora de requisitos de apuesta' },
    { path: '/pt/slots/', heading: 'Calculadora de requisitos de aposta' },
    { path: '/ja/slots/', heading: 'ボーナス賭け条件計算ツール' }
  ];
  for (const item of localizedCases) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await page.goto('http://127.0.0.1:4173' + item.path, { waitUntil: 'networkidle' });
    const hub = page.locator('[data-wager-calculator]');
    const hubExists = await hub.count() === 1;
    const headingVisible = await page.getByRole('heading', { name: item.heading }).count() === 1;
    const hubTableCount = await page.locator('table').count();
    const externalReviewLinks = await page.locator('a[href*="askgamblers.com"], a[href*="reddit.com"], a[href*="lcb.org"]').count();
    const unverifiedOfferElements = await page.locator('.de-offer-card, .de-casino-ranking, a[href*="/go/"]').count();
    const bonanzaText = await page.locator('#bonanza').evaluate(el => {
      let node = el.nextElementSibling;
      while (node && node.tagName !== 'P') node = node.nextElementSibling;
      return node ? node.innerText : '';
    });
    const bonanzaWrongClaim = {
      '/en/slots/': /cluster-style wins/i,
      '/pl/slots/': /wygrane klastrowe/i,
      '/es/slots/': /premios por clústeres/i,
      '/pt/slots/': /vitórias por agrupamento/i,
      '/ja/slots/': /クラスター配当/
    }[item.path].test(bonanzaText);
    const cardAuthorCount = await page.locator('.slot-game-card-author').count();
    const hubOk = hubTableCount === 0 && externalReviewLinks === 0 && unverifiedOfferElements === 0 &&
      bonanzaText.includes('Megaways') && !bonanzaWrongClaim;
    const profilePath = item.path.replace('/slots/', '/slots/bonanza/');
    const profileResponse = await page.goto('http://127.0.0.1:4173' + profilePath, { waitUntil: 'networkidle' });
    const profileTableCount = await page.locator('table').count();
    const profileH1 = await page.locator('h1').first().textContent();
    const profileDescription = (await page.locator('article header p').first().textContent() || '').trim();
    const metaDescription = (await page.locator('meta[name="description"]').getAttribute('content') || '').trim();
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    const hreflangCount = await page.locator('link[rel="alternate"][hreflang]').count();
    const expertSection = page.locator('[data-slot-expert-analysis]');
    const expertText = (await expertSection.innerText().catch(() => '')).trim();
    const authorText = (await page.locator('.editorial-meta').innerText().catch(() => '')).trim();
    const authorMeta = (await page.locator('meta[name="author"]').getAttribute('content') || '').trim();
    const keywordMeta = (await page.locator('meta[name="keywords"]').getAttribute('content') || '').trim();
    const articleSchemaText = await page.locator('script[type="application/ld+json"]').allTextContents();
    const articleSchema = articleSchemaText.map(value => { try { return JSON.parse(value); } catch { return null; } }).find(value => value && value['@type'] === 'Article');
    const profileSummaryOk = profileDescription.includes('Dual Reactions') && profileDescription === metaDescription;
    const editorialProfileOk = expertText.length > 1800 && /Bonanza/.test(expertText) &&
      authorText.includes('Jon Pill') && authorMeta === 'Jon Pill' && keywordMeta.includes('Bonanza') &&
      articleSchema?.author?.name === 'Jon Pill' && String(articleSchema?.author?.url || '').includes('/authors/jon-pill/');
    const profileOk = profileResponse?.status() === 200 && profileTableCount === 1 &&
      profileH1.includes('Bonanza') && canonical.includes('/slots/bonanza/') &&
      hreflangCount === 7 && profileSummaryOk && editorialProfileOk;
    const contentOk = hubOk && profileOk && cardAuthorCount === 35;
    if (!contentOk) console.log(`  author diagnostics ${item.path}: cards=${cardAuthorCount} expertLength=${expertText.length} byline=${JSON.stringify(authorText)} metaAuthor=${JSON.stringify(authorMeta)} keywords=${JSON.stringify(keywordMeta)}`);
    await page.goto('http://127.0.0.1:4173' + item.path, { waitUntil: 'networkidle' });
    let calculationOk = false;
    if (hubExists) {
      const form = hub.locator('[data-wager-form]');
      await form.locator('[name="deposit"]').fill('100');
      await form.locator('[name="bonus"]').fill('100');
      await form.locator('[name="wager"]').fill('30');
      await form.locator('[name="basis"]').selectOption('deposit_bonus');
      await form.locator('[name="contribution"]').fill('20');
      await form.locator('button[type="submit"]').click();
      const resultText = await form.locator('[data-wager-result]').textContent();
      const ctaCount = await form.locator('[data-wager-cta]').count();
      calculationOk = /6[.,\s]?000/.test(resultText) && /30[.,\s]?000/.test(resultText) && ctaCount === 0;
    }
    const localizedOk = hubExists && headingVisible && calculationOk && contentOk;
    console.log(`${localizedOk ? 'OK' : 'FAIL'} localized hub ${item.path} heading=${headingVisible} calculator=${hubExists} calculation=${calculationOk} hubTables=${hubTableCount} unverifiedOffers=${unverifiedOfferElements} profileTables=${profileTableCount} canonical=${Boolean(canonical?.includes('/slots/bonanza/'))} hreflang=${hreflangCount} externalReviewLinks=${externalReviewLinks} content=${contentOk}`);
    if (!localizedOk) failed = true;
    await page.close();
  }

  // Compare RTP figures together with their evidence grade, source URL and review date.
  const comparisonStaticPage = await browser.newPage({
    viewport: { width: 1280, height: 900 }, javaScriptEnabled: false
  });
  const staticComparisonResponse = await comparisonStaticPage.goto(
    'http://127.0.0.1:4173/en/game-comparison/', { waitUntil: 'networkidle' }
  );
  const staticEvidenceText = await comparisonStaticPage.evaluate(() => {
    const row = [...document.querySelectorAll('.compare-data-table tbody tr')]
      .find(item => item.querySelector('th')?.textContent.trim() === 'RTP evidence');
    return row?.innerText || '';
  });
  const staticComparisonOk = staticComparisonResponse?.status() === 200 &&
    staticEvidenceText.includes('Confirmed by provider') &&
    (staticEvidenceText.includes('Checked 2026-11-04') || staticEvidenceText.includes('Checked 2026-11-05')) &&
    !staticEvidenceText.includes('Legacy profile value — source unverified');
  console.log(`${staticComparisonOk ? 'OK' : 'FAIL'} static comparison exposes RTP evidence status and review date without JavaScript`);
  if (!staticComparisonOk) failed = true;
  await comparisonStaticPage.close();

  // The provider's documented "Low / Mid" label must be localized in every static table.
  const volatilityLocales = [
    { path: '/game-comparison/', heading: 'Volatilität', expected: 'Niedrig bis mittel' },
    { path: '/en/game-comparison/', heading: 'Volatility', expected: 'Low / Mid' },
    { path: '/pl/game-comparison/', heading: 'Zmienność', expected: 'Niska / średnia' },
    { path: '/es/game-comparison/', heading: 'Volatilidad', expected: 'Baja / media' },
    { path: '/pt/game-comparison/', heading: 'Volatilidade', expected: 'Baixa / média' },
    { path: '/ja/game-comparison/', heading: 'ボラティリティ', expected: '低〜中' }
  ];
  for (const item of volatilityLocales) {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 900 }, javaScriptEnabled: false
    });
    const response = await page.goto(`http://127.0.0.1:4173${item.path}`, { waitUntil: 'networkidle' });
    const actual = await page.locator('.compare-data-table').evaluate((table, heading) => {
      const row = [...table.querySelectorAll('tbody tr')]
        .find(candidate => candidate.querySelector('th')?.textContent.trim() === heading);
      return row?.cells[1]?.textContent.trim() || '';
    }, item.heading);
    const localizedVolatilityOk = response?.status() === 200 && actual === item.expected;
    console.log(`${localizedVolatilityOk ? 'OK' : 'FAIL'} ${item.path} static volatility="${actual}" expected="${item.expected}"`);
    if (!localizedVolatilityOk) failed = true;
    await page.close();
  }

  const comparisonPage = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const comparisonErrors = [];
  comparisonPage.on('pageerror', error => comparisonErrors.push(error.message));
  await comparisonPage.goto('http://127.0.0.1:4173/en/game-comparison/', { waitUntil: 'networkidle' });
  const readEvidence = () => comparisonPage.evaluate(() => {
    const row = [...document.querySelectorAll('.compare-data-table tbody tr')]
      .find(item => item.querySelector('th')?.textContent.trim() === 'RTP evidence');
    if (!row) return null;
    return [...row.cells].slice(1).map(cell => ({
      text: cell.innerText,
      href: cell.querySelector('a')?.href || ''
    }));
  });
  const compareSelect = comparisonPage.locator('[data-compare-select]');
  const compareAdd = comparisonPage.locator('[data-compare-add]');
  const compareReset = comparisonPage.locator('[data-compare-reset]');
  await compareSelect.selectOption('immortal-romance');
  await compareAdd.click();
  const sourcedEvidence = await readEvidence();
  const secondaryEvidenceOk = sourcedEvidence?.some(item =>
    item.text.includes('Operator game rules') &&
    item.text.includes('Listed in operator game rules') &&
    item.href === 'https://help.danskespil.dk/en/casino-help/slots/mgsimmortalromancehtml'
  );
  const providerEvidenceOk = sourcedEvidence?.some(item =>
    item.text.includes('Confirmed on provider page') &&
    item.href === 'https://games.evolution.com/slots/starburst/'
  );
  const sugarOfficialOk = sourcedEvidence?.some(item =>
    item.text.includes('Confirmed on provider page') &&
    item.href === 'https://www.pragmaticplay.com/en/games/sugar-rush/'
  );
  const sugarRtp = await comparisonPage.evaluate(() => {
    const row = [...document.querySelectorAll('.compare-data-table tbody tr')]
      .find(item => item.querySelector('th')?.textContent.trim() === 'RTP');
    const gameHeading = [...document.querySelectorAll('.compare-data-table thead th')]
      .findIndex(item => item.textContent.trim() === 'Sugar Rush');
    return row && gameHeading > 0 ? row.cells[gameHeading].textContent.trim() : '';
  });
  const sugarPrecisionOk = /96\.50\s*%/.test(sugarRtp);

  const readGameRows = gameName => comparisonPage.evaluate(name => {
    const headerIndex = [...document.querySelectorAll('.compare-data-table thead th')]
      .findIndex(item => item.textContent.trim() === name);
    if (headerIndex < 1) return null;
    const readRow = label => {
      const row = [...document.querySelectorAll('.compare-data-table tbody tr')]
        .find(item => item.querySelector('th')?.textContent.trim() === label);
      const cell = row?.cells[headerIndex];
      return cell ? { text: cell.innerText, href: cell.querySelector('a')?.href || '' } : null;
    };
    return {
      rtp: readRow('RTP'),
      provider: readRow('Provider information'),
      evidence: readRow('RTP evidence')
    };
  }, gameName);

  await compareReset.click();
  await compareSelect.selectOption('5-lions-megaways');
  await compareAdd.click();
  const fiveLionsRows = await readGameRows('5 Lions Megaways');
  const fiveLionsOk = fiveLionsRows?.rtp?.text.includes('96.50') &&
    fiveLionsRows?.rtp?.text.includes('95.52') &&
    fiveLionsRows?.provider?.href === 'https://www.pragmaticplay.com/br/jogos/5-lions-megaways/' &&
    fiveLionsRows?.evidence?.href === 'https://www.pragmaticplay.com/id/permainan/5-lions-megaways/' &&
    fiveLionsRows?.evidence?.text.includes('Brazil page lists 96.50%; its Indonesian page lists 95.52%');

  await compareReset.click();
  await compareSelect.selectOption('wanted-dead-or-a-wild');
  await compareAdd.click();
  const wantedRows = await readGameRows('Wanted Dead or a Wild');
  const wantedOptionsOk = ['96.38', '94.55', '92.33', '88.42'].every(value => wantedRows?.rtp?.text.includes(value)) &&
    wantedRows?.evidence?.text.includes('Multiple RTP settings — verify loaded version');

  await compareReset.click();
  await compareSelect.selectOption('money-train-3');
  await compareAdd.click();
  const moneyTrainRows = await readGameRows('Money Train 3');
  const moneyTrainOptionsOk = moneyTrainRows?.rtp?.text.includes('90.00') &&
    moneyTrainRows?.rtp?.text.includes('94.00') &&
    moneyTrainRows?.evidence?.href === 'https://www.relax-gaming.com/products/casino/moneytrain3' &&
    moneyTrainRows?.evidence?.text.includes('German RTP of 90.00%') &&
    moneyTrainRows?.evidence?.text.includes('moneytrain3_92') &&
    !moneyTrainRows?.rtp?.text.includes('92.00');

  await compareReset.click();
  await compareSelect.selectOption('mega-fortune');
  await compareAdd.click();
  const megaFortuneRows = await readGameRows('Mega Fortune');
  const megaFortuneConfirmedOk = megaFortuneRows?.rtp?.text.includes('96.60') &&
    megaFortuneRows?.evidence?.text.includes('Confirmed on provider page') &&
    megaFortuneRows?.evidence?.href === 'https://netent.com/games/mega-fortune' &&
    megaFortuneRows?.provider?.href === 'https://netent.com/games/mega-fortune';

  await compareReset.click();
  await compareSelect.selectOption('bigger-bass-bonanza');
  await compareAdd.click();
  const biggerBassRows = await readGameRows('Bigger Bass Bonanza');
  const biggerBassConfirmedOk = biggerBassRows?.rtp?.text.includes('96.71') &&
    biggerBassRows?.evidence?.text.includes('Confirmed on provider page') &&
    biggerBassRows?.evidence?.href === 'https://www.pragmaticplay.com/en/games/bigger-bass-bonanza/';

  await compareReset.click();
  await compareSelect.selectOption('fruit-party');
  await compareAdd.click();
  const fruitPartyRows = await readGameRows('Fruit Party');
  const fruitPartyConfirmedOk = fruitPartyRows?.rtp?.text.includes('96.50') &&
    !fruitPartyRows?.rtp?.text.includes('96.47') &&
    fruitPartyRows?.evidence?.text.includes('Confirmed on provider page') &&
    fruitPartyRows?.evidence?.href === 'https://www.pragmaticplay.com/en/games/fruit-party-slot/';

  await compareReset.click();
  await compareSelect.selectOption('the-dog-house');
  await compareAdd.click();
  const dogHouseRows = await readGameRows('The Dog House');
  const dogHouseConfirmedOk = dogHouseRows?.rtp?.text.includes('96.51') &&
    dogHouseRows?.evidence?.text.includes('Confirmed on provider page') &&
    dogHouseRows?.evidence?.href === 'https://www.pragmaticplay.com/pl/gry/the-dog-house/';

  await compareReset.click();
  await compareSelect.selectOption('wild-west-gold');
  await compareAdd.click();
  const wildWestRows = await readGameRows('Wild West Gold');
  const wildWestConfirmedOk = wildWestRows?.rtp?.text.includes('96.51') &&
    wildWestRows?.evidence?.text.includes('Confirmed on provider page') &&
    wildWestRows?.evidence?.href === 'https://www.pragmaticplay.com/en/games/wild-west-gold-slot/';

  await compareReset.click();
  await compareSelect.selectOption('buffalo-king-megaways');
  await compareAdd.click();
  const buffaloKingRows = await readGameRows('Buffalo King Megaways');
  const buffaloKingConfirmedOk = buffaloKingRows?.rtp?.text.includes('96.52') &&
    buffaloKingRows?.evidence?.text.includes('Confirmed on provider page') &&
    buffaloKingRows?.evidence?.href === 'https://www.pragmaticplay.com/en/games/buffalo-king-megaways/';

  await compareReset.click();
  await compareSelect.selectOption('book-of-dead');
  await compareAdd.click();
  const bookOfDeadRows = await readGameRows('Book of Dead');
  const bookOfDeadNoRtpOk = bookOfDeadRows?.rtp?.text === 'Not recorded in comparison data' &&
    bookOfDeadRows?.evidence?.text.includes('Not listed on checked provider page') &&
    bookOfDeadRows?.evidence?.href === 'https://www.playngo.com/games/book-of-dead';

  await compareReset.click();
  await compareSelect.selectOption('immortal-romance');
  await compareAdd.click();
  const immortalRows = await readGameRows('Immortal Romance');
  const immortalOperatorRulesOk = immortalRows?.rtp?.text.includes('96.86') &&
    immortalRows?.evidence?.text.includes('Listed in operator game rules') &&
    immortalRows?.evidence?.href === 'https://help.danskespil.dk/en/casino-help/slots/mgsimmortalromancehtml';

  await compareReset.click();
  await compareSelect.selectOption('thunderstruck-ii');
  await compareAdd.click();
  const thunderstruckRows = await readGameRows('Thunderstruck II');
  const thunderstruckOperatorRulesOk = thunderstruckRows?.rtp?.text.includes('96.65') &&
    thunderstruckRows?.evidence?.text.includes('Listed in operator game rules') &&
    thunderstruckRows?.evidence?.href === 'https://help.danskespil.dk/en/casino-help/slots/mgsthunderstruck2html';

  await compareReset.click();
  await compareSelect.selectOption('mega-moolah');
  await compareAdd.click();
  const megaMoolahRows = await readGameRows('Mega Moolah');
  const megaMoolahOperatorListingOk = megaMoolahRows?.rtp?.text.includes('88.12') &&
    megaMoolahRows?.evidence?.text.includes('Listed on operator game page') &&
    megaMoolahRows?.evidence?.href === 'https://www.grosvenorcasinos.com/games/mega-moolah';

  await compareReset.click();
  await compareSelect.selectOption('bonanza');
  await compareAdd.click();
  const conflictEvidence = await readEvidence();
  const conflictStatusOk = conflictEvidence?.some(item =>
    item.text.includes('Discrepancy — verify version') &&
    item.href === 'https://www.bigtimegaming.com/games/bonanza/'
  );
  const conflictCellCount = await comparisonPage.locator('.compare-source-conflict').count();
  await compareReset.click();
  await compareSelect.selectOption('book-of-dead');
  await compareAdd.click();
  const missingRtpText = await comparisonPage.evaluate(() => {
    const row = [...document.querySelectorAll('.compare-data-table tbody tr')]
      .find(item => item.querySelector('th')?.textContent.trim() === 'RTP');
    const gameHeading = [...document.querySelectorAll('.compare-data-table thead th')]
      .findIndex(item => item.textContent.trim() === 'Book of Dead');
    return row && gameHeading > 0 ? row.cells[gameHeading].textContent.trim() : '';
  });
  const missingDataOk = missingRtpText === 'Not recorded in comparison data';
  const providerAbsenceEvidence = await readEvidence();
  const providerAbsenceOk = providerAbsenceEvidence?.some(item =>
    item.text.includes('Not listed on checked provider page') &&
    item.text.includes('Provider page — RTP not listed') &&
    item.href === 'https://www.playngo.com/games/book-of-dead'
  );
  await compareReset.click();
  await compareSelect.selectOption('dead-or-alive-2');
  await compareAdd.click();
  const verifiedStakeText = await comparisonPage.evaluate(() => {
    const row = [...document.querySelectorAll('.compare-data-table tbody tr')]
      .find(item => item.querySelector('th')?.textContent.trim() === 'Stake range');
    const gameHeading = [...document.querySelectorAll('.compare-data-table thead th')]
      .findIndex(item => item.textContent.trim() === 'Dead or Alive 2');
    return row && gameHeading > 0 ? row.cells[gameHeading].textContent.trim() : '';
  });
  const verifiedStakeCurrencyOk = verifiedStakeText.includes('€') &&
    verifiedStakeText.includes('0.09') && /9(?:\.00)?/.test(verifiedStakeText);

  await compareReset.click();
  await compareSelect.selectOption('bigger-bass-bonanza');
  await compareAdd.click();
  const legacyStakeText = await comparisonPage.evaluate(() => {
    const row = [...document.querySelectorAll('.compare-data-table tbody tr')]
      .find(item => item.querySelector('th')?.textContent.trim() === 'Stake range');
    const gameHeading = [...document.querySelectorAll('.compare-data-table thead th')]
      .findIndex(item => item.textContent.trim() === 'Bigger Bass Bonanza');
    return row && gameHeading > 0 ? row.cells[gameHeading].textContent.trim() : '';
  });
  const legacyStakeHiddenOk = legacyStakeText === 'Not recorded in comparison data';

  const comparisonOk = secondaryEvidenceOk && providerEvidenceOk && sugarOfficialOk && sugarPrecisionOk &&
    conflictStatusOk && conflictCellCount === 1 && missingDataOk && providerAbsenceOk &&
    fiveLionsOk && wantedOptionsOk && moneyTrainOptionsOk && megaFortuneConfirmedOk &&
    biggerBassConfirmedOk && fruitPartyConfirmedOk && dogHouseConfirmedOk &&
    wildWestConfirmedOk && buffaloKingConfirmedOk && bookOfDeadNoRtpOk &&
    immortalOperatorRulesOk && thunderstruckOperatorRulesOk && megaMoolahOperatorListingOk &&
    verifiedStakeCurrencyOk && legacyStakeHiddenOk && comparisonErrors.length === 0;
  console.log(`${comparisonOk ? 'OK' : 'FAIL'} interactive RTP/stake evidence secondary=${Boolean(secondaryEvidenceOk)} official=${Boolean(providerEvidenceOk)} SugarRush=${Boolean(sugarOfficialOk)} exact2dp=${sugarPrecisionOk} (${sugarRtp}) conflict=${Boolean(conflictStatusOk)} conflictCells=${conflictCellCount} missingData=${missingDataOk} providerAbsence=${Boolean(providerAbsenceOk)} BiggerBass=${Boolean(biggerBassConfirmedOk)} FruitParty=${Boolean(fruitPartyConfirmedOk)} DogHouse=${Boolean(dogHouseConfirmedOk)} WildWest=${Boolean(wildWestConfirmedOk)} BuffaloKing=${Boolean(buffaloKingConfirmedOk)} BookOfDead=${Boolean(bookOfDeadNoRtpOk)} ImmortalOperatorRules=${Boolean(immortalOperatorRulesOk)} ThunderstruckOperatorRules=${Boolean(thunderstruckOperatorRulesOk)} MegaMoolahOperatorListing=${Boolean(megaMoolahOperatorListingOk)} 5Lions=${Boolean(fiveLionsOk)} Wanted=${Boolean(wantedOptionsOk)} MoneyTrain3=${Boolean(moneyTrainOptionsOk)} MegaFortune=${Boolean(megaFortuneConfirmedOk)} verifiedCurrency=${verifiedStakeCurrencyOk} legacyHidden=${legacyStakeHiddenOk} jsErrors=${comparisonErrors.length}`);
  if (!comparisonOk) failed = true;
  await comparisonPage.close();

  // Every localized slot profile should expose the same evidence model as the comparison tool.
  const profileEvidencePage = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const localizedEvidenceCases = [
    { path: '/slots/sugar-rush/', heading: 'RTP: Wert, Quelle und Versionsstand', value: '96,50' },
    { path: '/en/slots/sugar-rush/', heading: 'RTP: figure, source and version scope', value: '96.50' },
    { path: '/pl/slots/sugar-rush/', heading: 'RTP: wartość, źródło i wersja gry', value: '96,50' },
    { path: '/es/slots/sugar-rush/', heading: 'RTP: valor, fuente y versión del juego', value: '96,50' },
    { path: '/pt/slots/sugar-rush/', heading: 'RTP: valor, fonte e versão do jogo', value: '96,50' },
    { path: '/ja/slots/sugar-rush/', heading: 'RTP：数値・出典・ゲームバージョン', value: '96.50' },
    { path: '/slots/immortal-romance/', heading: 'RTP: Wert, Quelle und Versionsstand', value: '96,86', status: 'operator_rules_only', source: 'mgsimmortalromancehtml', evidence: 'Spielregeln des Casino-Betreibers' },
    { path: '/en/slots/immortal-romance/', heading: 'RTP: figure, source and version scope', value: '96.86', status: 'operator_rules_only', source: 'mgsimmortalromancehtml', evidence: 'Operator game rules' },
    { path: '/pl/slots/immortal-romance/', heading: 'RTP: wartość, źródło i wersja gry', value: '96,86', status: 'operator_rules_only', source: 'mgsimmortalromancehtml', evidence: 'regulamin gry operatora' },
    { path: '/es/slots/immortal-romance/', heading: 'RTP: valor, fuente y versión del juego', value: '96,86', status: 'operator_rules_only', source: 'mgsimmortalromancehtml', evidence: 'reglas del operador' },
    { path: '/pt/slots/immortal-romance/', heading: 'RTP: valor, fonte e versão do jogo', value: '96,86', status: 'operator_rules_only', source: 'mgsimmortalromancehtml', evidence: 'regras do operador' },
    { path: '/ja/slots/immortal-romance/', heading: 'RTP：数値・出典・ゲームバージョン', value: '96.86', status: 'operator_rules_only', source: 'mgsimmortalromancehtml', evidence: '運営事業者のゲームルール' }
  ];
  let localizedEvidenceOk = true;
  for (const item of localizedEvidenceCases) {
    const response = await profileEvidencePage.goto('http://127.0.0.1:4173' + item.path, { waitUntil: 'networkidle' });
    const evidence = profileEvidencePage.locator('[data-slot-rtp-evidence]');
    const status = await evidence.getAttribute('data-rtp-status');
    const text = await evidence.innerText();
    const source = await evidence.locator('a').first().getAttribute('href');
    const expectedStatus = item.status || 'confirmed_on_provider_page';
    const expectedSource = item.source || '/sugar-rush/';
    const ok = response?.status() === 200 && status === expectedStatus &&
      text.includes(item.heading) && text.includes(item.value) && source?.includes(expectedSource) &&
      (!item.evidence || text.toLowerCase().includes(item.evidence.toLowerCase()));
    console.log(`${ok ? 'OK' : 'FAIL'} localized RTP evidence ${item.path} status=${status} source=${Boolean(source)}`);
    if (!ok) localizedEvidenceOk = false;
  }
  if (!localizedEvidenceOk) failed = true;

  const localizedVariantCases = [
    { path: '/slots/5-lions-megaways/', context: 'brasilianische Pragmatic-Play-Seite', first: '96,50', second: '95,52' },
    { path: '/en/slots/5-lions-megaways/', context: 'Brazil page lists 96.50%', first: '96.50', second: '95.52' },
    { path: '/pl/slots/5-lions-megaways/', context: 'Brazylijska strona', first: '96,50', second: '95,52' },
    { path: '/es/slots/5-lions-megaways/', context: 'página brasileña', first: '96,50', second: '95,52' },
    { path: '/pt/slots/5-lions-megaways/', context: 'página brasileira', first: '96,50', second: '95,52' },
    { path: '/ja/slots/5-lions-megaways/', context: 'ブラジル向けページ', first: '96.50', second: '95.52' }
  ];
  let localizedVariantOk = true;
  for (const item of localizedVariantCases) {
    const response = await profileEvidencePage.goto('http://127.0.0.1:4173' + item.path, { waitUntil: 'networkidle' });
    const evidence = profileEvidencePage.locator('[data-slot-rtp-evidence]');
    const text = await evidence.innerText();
    const status = await evidence.getAttribute('data-rtp-status');
    const links = await evidence.locator('a').evaluateAll(nodes => nodes.map(node => node.href));
    const firstValueOk = text.includes(item.first);
    const secondValueOk = text.includes(item.second);
    const contextOk = text.includes(item.context);
    const brazilSourceOk = links.some(url => url.includes('pragmaticplay.com/br/jogos/5-lions-megaways'));
    const indonesiaSourceOk = links.some(url => url.includes('pragmaticplay.com/id/permainan/5-lions-megaways'));
    const ok = response?.status() === 200 && status === 'multiple_provider_configurations' &&
      firstValueOk && secondValueOk && contextOk && brazilSourceOk && indonesiaSourceOk;
    console.log(`${ok ? 'OK' : 'FAIL'} localized RTP variant context ${item.path} values=${firstValueOk && secondValueOk} context=${contextOk} sources=${brazilSourceOk && indonesiaSourceOk}`);
    if (!ok) localizedVariantOk = false;
  }
  if (!localizedVariantOk) failed = true;

  const localizedDecimalCases = [
    { path: '/slots/immortal-romance/', value: '96,86' },
    { path: '/pl/slots/immortal-romance/', value: '96,86' },
    { path: '/es/slots/mega-moolah/', value: '88,12' },
    { path: '/pt/slots/mega-moolah/', value: '88,12' },
    { path: '/en/slots/mega-moolah/', value: '88.12' },
    { path: '/ja/slots/mega-moolah/', value: '88.12' }
  ];
  let localizedDecimalOk = true;
  for (const item of localizedDecimalCases) {
    const response = await profileEvidencePage.goto('http://127.0.0.1:4173' + item.path, { waitUntil: 'networkidle' });
    const evidence = profileEvidencePage.locator('[data-slot-rtp-evidence]');
    const text = await evidence.innerText();
    const ok = response?.status() === 200 && text.includes(item.value);
    console.log(`${ok ? 'OK' : 'FAIL'} localized RTP decimal ${item.path} value=${item.value}`);
    if (!ok) localizedDecimalOk = false;
  }
  if (!localizedDecimalOk) failed = true;

  const evidenceProfiles = [
    { path: '/en/slots/bonanza/', status: 'conflict', first: '96.10', second: '96.00', source: 'bigtimegaming.com/games/bonanza' },
    { path: '/en/slots/mega-fortune/', status: 'confirmed_on_provider_page', first: '96.60', second: '', source: 'netent.com/games/mega-fortune' },
    { path: '/en/slots/immortal-romance/', status: 'operator_rules_only', first: '96.86', second: '', source: 'help.danskespil.dk/en/casino-help/slots/mgsimmortalromancehtml', additionalSource: 'stormcraftstudios.com/immortal-romance-1', linkText: 'operator game rules', additionalLinkText: 'official provider game information' },
    { path: '/en/slots/thunderstruck-ii/', status: 'operator_rules_only', first: '96.65', second: '', source: 'help.danskespil.dk/en/casino-help/slots/mgsthunderstruck2html', linkText: 'operator game rules' },
    { path: '/en/slots/mega-moolah/', status: 'operator_listing_only', first: '88.12', second: '', source: 'grosvenorcasinos.com/games/mega-moolah', linkText: 'casino operator game page' },
    { path: '/en/slots/5-lions-megaways/', status: 'multiple_provider_configurations', first: '96.50', second: '95.52', source: 'pragmaticplay.com/br/jogos/5-lions-megaways', additionalSource: 'pragmaticplay.com/id/permainan/5-lions-megaways', context: 'Brazil page lists 96.50%; its Indonesian page lists 95.52%' },
    { path: '/en/slots/wanted-dead-or-a-wild/', status: 'multiple_provider_configurations', first: '96.38', second: '94.55', source: 'hacksawgaming.com/games/wanted-dead-or-a-wild' },
    { path: '/en/slots/money-train-3/', status: 'multiple_provider_configurations', first: '90.00', second: '94.00', source: 'relax-gaming.com/products/casino/moneytrain3', context: 'German RTP of 90.00%' },
    { path: '/en/slots/bigger-bass-bonanza/', status: 'confirmed_on_provider_page', first: '96.71', second: '', source: 'pragmaticplay.com/en/games/bigger-bass-bonanza' },
    { path: '/en/slots/book-of-dead/', status: 'not_published_on_provider_source', first: '', second: '', source: 'playngo.com/games/book-of-dead', linkText: 'RTP not listed' },
    { path: '/en/slots/fruit-party/', status: 'confirmed_on_provider_page', first: '96.50', second: '', source: 'pragmaticplay.com/en/games/fruit-party-slot' },
    { path: '/en/slots/the-dog-house/', status: 'confirmed_on_provider_page', first: '96.51', second: '', source: 'pragmaticplay.com/pl/gry/the-dog-house' },
    { path: '/en/slots/wild-west-gold/', status: 'confirmed_on_provider_page', first: '96.51', second: '', source: 'pragmaticplay.com/en/games/wild-west-gold-slot' },
    { path: '/en/slots/buffalo-king-megaways/', status: 'confirmed_on_provider_page', first: '96.52', second: '', source: 'pragmaticplay.com/en/games/buffalo-king-megaways' }
  ];
  let evidenceProfileStatesOk = true;
  for (const item of evidenceProfiles) {
    const response = await profileEvidencePage.goto('http://127.0.0.1:4173' + item.path, { waitUntil: 'networkidle' });
    const evidence = profileEvidencePage.locator('[data-slot-rtp-evidence]');
    const status = await evidence.getAttribute('data-rtp-status');
    const text = await evidence.innerText();
    const links = await evidence.locator('a').evaluateAll(nodes => nodes.map(node => node.href));
    const linkTexts = await evidence.locator('a').evaluateAll(nodes => nodes.map(node => node.textContent.trim()));
    const ok = response?.status() === 200 && status === item.status &&
      (!item.first || text.includes(item.first)) && (!item.second || text.includes(item.second)) &&
      (item.source ? links.some(url => url.includes(item.source)) : links.length === 0) &&
      (!item.additionalSource || links.some(url => url.includes(item.additionalSource))) &&
      (!item.linkText || linkTexts.some(label => label.includes(item.linkText))) &&
      (!item.additionalLinkText || linkTexts.some(label => label.includes(item.additionalLinkText))) &&
      (!item.context || text.includes(item.context));
    console.log(`${ok ? 'OK' : 'FAIL'} RTP profile evidence ${item.path} status=${status} links=${links.length}`);
    if (!ok) evidenceProfileStatesOk = false;
  }
  if (!evidenceProfileStatesOk) failed = true;
  await profileEvidencePage.close();

  await browser.close();
  if (failed) process.exit(1);
})().catch(error => { console.error(error); process.exit(1); });
