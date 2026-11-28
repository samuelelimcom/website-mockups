// Walkthrough script for tools/record.mjs: the storm and the gutter forming
// first, then the story, the form, and a service page.
export async function desktop(page, h) {
  await h.go('/', 3500);
  await h.glide(0.6, 0.6, 0.85, 0.3, 1600);            // turn the eave, heavier rain
  await h.glide(0.85, 0.3, 0.65, 0.5, 1400);
  await h.sleep(600);
  const story = await page.evaluate(() => document.querySelector('#story').offsetHeight - innerHeight);
  await h.scrollTo(story * 0.3, 3500); await h.sleep(1400);
  await h.scrollTo(story * 0.62, 5000); await h.sleep(1400);   // the gutter forms
  await h.scrollTo(story + 40, 4000); await h.sleep(2200);     // water to the downspout
  await h.scrollTo('#seamless', 3000); await h.sleep(2200);
  await h.scrollTo('#services', 2500); await h.sleep(600);
  await page.locator('.svc').nth(0).hover(); await h.sleep(800);
  await page.locator('.svc').nth(1).hover(); await h.sleep(800);
  await h.scrollTo('#quote', 2500); await h.sleep(600);
  await h.click('.chip:nth-child(1) span', 400);
  await h.click('.chip:nth-child(5) span', 500);
  await h.click('[data-step="0"] [data-next]');
  await h.click('.seg label:nth-of-type(2) span', 400);
  await page.locator('[data-size]').fill('180'); await h.sleep(600);
  await h.click('[data-step="1"] [data-next]');
  await h.type('input[name=name]', 'Dana Carter');
  await h.type('input[name=phone]', '704 555 0186');
  await h.click('button[type=submit]', 2600);
  await h.go('/services/gutter-cleaning/', 9000);       // clogged, overflowing, then cleared
  await h.scrollTo('bottom', 6000); await h.sleep(500);
  await h.go('/services/gutter-guards/', 7000);
}

export async function mobile(page, h) {
  await h.go('/', 3500);
  const story = await page.evaluate(() => document.querySelector('#story').offsetHeight - innerHeight);
  await h.scrollTo(story * 0.32, 3500); await h.sleep(1000);
  await h.scrollTo(story * 0.64, 4500); await h.sleep(1200);
  await h.scrollTo(story + 40, 3500); await h.sleep(1400);
  await h.scrollTo('#seamless', 2500); await h.sleep(1200);
  await h.scrollTo('#quote', 4000); await h.sleep(1200);
  await page.locator('.menu').tap(); await h.sleep(900);
  await page.locator('.nav a').nth(0).tap(); await h.sleep(8000);
  await h.scrollTo('bottom', 6000); await h.sleep(600);
}
