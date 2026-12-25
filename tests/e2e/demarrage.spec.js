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

async function recruter(page) {
  await page.goto('./');
  await page.locator('[data-act=recruitOpen]').first().click();
  await page.locator('[data-act=recruitConfirm]').click();
  await expect(page.locator('.ccard.inteam')).toHaveCount(1);
}

test('le jeu se charge et affiche sa version', async ({ page }, testInfo) => {
  await page.goto('./');
  await expect(page.locator('h1')).toHaveText('Bienvenue dans KRAZY RPG');
  await expect(page.locator('#version')).toHaveText(/^version [0-9a-f]{7}$/);
  await expect(page.locator('#debug')).toHaveCount(0);
  await capture(page, testInfo, 'accueil');
});

test('recruter, parcourir les écrans, puis retrouver sa partie après rechargement', async ({ page }, testInfo) => {
  await recruter(page);
  await capture(page, testInfo, 'equipe');
  for (const ecran of ['build', 'donjons', 'forge', 'codex']) {
    await page.locator(`nav [data-s=${ecran}]`).click();
    await expect(page.locator(`main.screen-${ecran}`)).toBeVisible();
    await capture(page, testInfo, ecran);
  }
  await page.reload();
  await expect(page.locator('.ccard.inteam')).toHaveCount(1);
});

test('un combat se lance et se joue en automatique jusqu’au bout', async ({ page }, testInfo) => {
  await recruter(page);
  await page.locator('nav [data-s=donjons]').click();
  await page.locator('[data-act=fight]').first().click();
  await expect(page.locator('#board .cell')).toHaveCount(108);
  await expect(page.locator('#version')).toBeHidden();
  await page.locator('#cbFast').click();
  await page.locator('#cbAuto').click();
  await page.locator('#cbEnd').click(); // « Prêt ! »
  await expect(page.locator('#cbRound')).toContainText('tour');
  await capture(page, testInfo, 'combat');
  await expect(page.locator('#modal [data-act=leaveFight]').first()).toBeVisible({ timeout: 45_000 });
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
