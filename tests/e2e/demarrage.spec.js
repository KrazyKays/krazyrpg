import { expect, test } from '@playwright/test';

const capture = (page, testInfo, nom) =>
  page.screenshot({ path: `test-results/captures/${testInfo.project.name}-${nom}.png` });

let erreurs;
test.beforeEach(({ page }) => {
  erreurs = [];
  page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
  page.on('pageerror', (e) => erreurs.push(e.message));
});
test.afterEach(() => expect(erreurs).toEqual([]));

test('le village se charge et affiche sa version', async ({ page }, testInfo) => {
  await page.goto('./');
  await expect(page.locator('h1')).toHaveText('Terrecuite');
  await expect(page.locator('#version')).toHaveText(/^version [0-9a-f]{7}$/);
  await expect(page.locator('#debug')).toHaveCount(0);
  await capture(page, testInfo, 'village');
});

test('la première quête se joue du début à la fin, et la partie survit au rechargement', async ({ page }, testInfo) => {
  test.setTimeout(180_000); // un combat entier en 3D sans carte graphique : jusqu'à 90 s en CI
  await page.goto('./');
  await page.locator('.list [data-v=place]').click();
  await page.locator('[data-a=accepter]').click();
  await page.locator('#sheet [data-a=ferme]').click();
  await page.locator('.barre [data-a=carte]').click();
  await page.locator('[data-a=combat][data-v=fouisseur]').click();
  await expect(page.locator('#version')).toBeHidden();
  await page.locator('#o-vitesse').click();
  await page.locator('#lui [data-v=o]').click();
  await expect(page.locator('#lui .on')).toContainText('Épines');
  await expect(page.locator('#bulle')).toContainText('Renvoie 40 %');
  await capture(page, testInfo, 'combat');
  await expect(page.locator('#sheet h1')).toContainText('Victoire', { timeout: 120_000 });
  await capture(page, testInfo, 'bilan');
  await page.locator('#sheet [data-a=village]').click();
  await page.locator('.pret').click();
  await page.locator('[data-a=rendre]').click();
  await expect(page.locator('.dit')).toContainText('Beau travail');
  await page.reload();
  await expect(page.locator('main')).toContainText('1 sur 12 terminées');
  await expect(page.locator('.bourse')).toContainText('90 or');
});

test('l’atelier, la forge et l’échoppe tiennent dans l’écran', async ({ page }, testInfo) => {
  await page.goto('./');
  const tient = async (nom) => {
    await capture(page, testInfo, nom);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    const petits = await page
      .locator('button:visible, select:visible')
      .evaluateAll((l) => l.filter((b) => Math.min(b.offsetWidth, b.offsetHeight) < 44).map((b) => b.textContent));
    expect(petits).toEqual([]);
  };
  for (const lieu of ['forge', 'echoppe']) {
    await page.locator(`.list [data-v=${lieu}]`).click();
    await tient(lieu);
    await page.locator('#sheet [data-a=ferme]').click();
  }
  await page.locator('.barre [data-v=atelier]').click();
  await page.locator('[data-a=attache][data-v=d]').click();
  await page.locator('[data-a=poser][data-v=marteau]').click();
  await expect(page.locator('[data-a=attache][data-v=d]')).toContainText('Marteau');
  await tient('atelier');
});

test('?debug=1 affiche les erreurs et copie le rapport', async ({ page, context }, testInfo) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('./?debug=1');
  await page.evaluate(() => setTimeout(() => Promise.reject('essai')));
  await expect(page.locator('#debug pre')).toContainText('Promesse rejetée : essai');
  await page.locator('#debug button').click();
  await expect(page.locator('#debug button')).toHaveText('Copié !');
  const texte = await page.evaluate(() => navigator.clipboard.readText());
  expect(texte).toMatch(/^KRAZY RPG version [0-9a-f]{7}\n/);
  expect(texte).toContain('- Promesse rejetée : essai');
  await capture(page, testInfo, 'debug');
  expect(erreurs).toEqual(['essai']); // l'erreur provoquée, et rien d'autre
  erreurs.length = 0;
});

test('les cinq rangs tiennent dans leurs boutons, et WebGL absent est signalé', async ({ page }, testInfo) => {
  await page.goto('./');
  await page.evaluate(async () => {
    const s = JSON.parse(localStorage.getItem('krazyrpg.golems'));
    localStorage.setItem('krazyrpg.golems', JSON.stringify({ ...s, rangs: { fouisseur: 5 } }));
  });
  await page.reload();
  await page.setViewportSize({ width: 360, height: 640 });
  await page.locator('.barre [data-a=carte]').click();
  await expect(page.locator('.rangs button')).toHaveCount(5);
  await capture(page, testInfo, 'rangs');
  const debordent = await page
    .locator('.rangs button')
    .evaluateAll((l) => l.filter((b) => b.scrollWidth > b.clientWidth).length);
  expect(debordent).toBe(0);

  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto('./?debug=1');
  await expect(page.locator('h1')).toHaveText('3D indisponible');
  await expect(page.locator('#debug pre')).toContainText('WebGL');
  erreurs.length = 0; // la panne est provoquée
});
