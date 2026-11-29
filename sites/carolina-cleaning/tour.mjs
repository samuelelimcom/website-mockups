// Walkthrough script for tools/record.mjs: the 3D kitchen first, then the
// scroll story, the checklist, the form being used, and two service pages.
export async function desktop(page, h) {
  await h.go('/', 3500);
  await h.glide(0.12, 0.62, 0.42, 0.7, 1500);           // wipe the counter by hand
  await h.glide(0.42, 0.74, 0.16, 0.66, 1300);
  await h.sleep(700);
  const story = await page.evaluate(() => document.querySelector('#story').offsetHeight - innerHeight);
  await h.scrollTo(story * 0.38, 3200); await h.sleep(1200);
  await h.scrollTo(story * 0.7, 4200); await h.sleep(1000);
  await h.scrollTo(story + 40, 3800); await h.sleep(1400);
  await h.scrollTo('#services', 2600); await h.sleep(500);
  await page.locator('.row').nth(0).hover(); await h.sleep(700);
  await page.locator('.row').nth(2).hover(); await h.sleep(700);
  await h.scrollTo('#checklist', 2200); await h.sleep(500);
  await h.click('#tab-1', 900);
  await h.click('#tab-3', 900);
  await h.scrollTo('#quote', 2200); await h.sleep(500);
  await h.click('.chip:nth-child(1) span', 350);
  await h.click('[data-step="0"] [data-next]');
  await h.click('.seg[aria-label="Bedrooms"] label:nth-of-type(4) span', 350);
  await h.click('.seg[aria-label="How often"] label:nth-of-type(1) span', 400);
  await h.click('.check span', 400);
  await h.click('[data-step="1"] [data-next]');
  await h.type('input[name=name]', 'Dana Whitfield');
  await h.type('input[name=phone]', '843 555 0142');
  await h.click('button[type=submit]', 2400);
  await h.go('/services/deep-cleaning/', 9000);          // watch the tile being scrubbed
  await h.scrollTo('bottom', 6000); await h.sleep(400);
  await h.go('/services/move-in-move-out-cleaning/', 8500);
}

export async function mobile(page, h) {
  await h.go('/', 3200);
  const story = await page.evaluate(() => document.querySelector('#story').offsetHeight - innerHeight);
  await h.scrollTo(story * 0.4, 3200); await h.sleep(900);
  await h.scrollTo(story * 0.72, 3800); await h.sleep(900);
  await h.scrollTo(story + 40, 3200); await h.sleep(1000);
  await h.scrollTo('#services', 2400); await h.sleep(700);
  await h.scrollTo('#quote', 3800); await h.sleep(1000);
  await page.locator('.menu').tap(); await h.sleep(900);
  await page.locator('.nav a').nth(1).tap(); await h.sleep(7500);
  await h.scrollTo('bottom', 5500); await h.sleep(500);
}
