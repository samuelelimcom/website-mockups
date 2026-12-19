// Walkthrough script for tools/record.mjs: the 3D garden first (water the
// lawn by hand), then the scroll story, services, the Perth facts and the form.
export async function desktop(page, h) {
  await h.go('/', 3500);
  await h.glide(0.62, 0.55, 0.9, 0.62, 1600);          // water the lawn by hand
  await h.glide(0.9, 0.62, 0.7, 0.7, 1400);
  await h.sleep(900);
  const story = await page.evaluate(() => document.querySelector('#story').offsetHeight - innerHeight);
  await h.scrollTo(story * 0.3, 3200); await h.sleep(1300);
  await h.scrollTo(story * 0.58, 4500); await h.sleep(1800);
  await h.scrollTo(story * 0.86, 4500); await h.sleep(1800);
  await h.scrollTo(story + 40, 2500); await h.sleep(1000);
  await h.scrollTo('#services', 3000); await h.sleep(700);
  await page.locator('.svc').nth(2).hover(); await h.sleep(800);
  await page.locator('.svc').nth(3).hover(); await h.sleep(800);
  await h.scrollTo('#summer', 2500); await h.sleep(1800);
  await h.scrollTo('#how', 2500); await h.sleep(600);
  await h.click('.chip:nth-child(1) span', 350);
  await h.click('.chip:nth-child(4) span', 500);
  await h.click('[data-step="0"] [data-next]');
  await h.click('.seg label:nth-of-type(2) span', 400);
  await page.locator('[data-size]').fill('450'); await h.sleep(600);
  await h.click('[data-step="1"] [data-next]');
  await h.type('input[name=name]', 'Jordan Miller');
  await h.type('input[name=phone]', '0400 000 000');
  await h.click('button[type=submit]', 3000);
}

export async function mobile(page, h) {
  await h.go('/', 3500);
  const story = await page.evaluate(() => document.querySelector('#story').offsetHeight - innerHeight);
  await h.scrollTo(story * 0.32, 3200); await h.sleep(1000);
  await h.scrollTo(story * 0.6, 4000); await h.sleep(1500);
  await h.scrollTo(story * 0.88, 4000); await h.sleep(1500);
  await h.scrollTo(story + 40, 2500); await h.sleep(800);
  await h.scrollTo('#services', 2500); await h.sleep(1200);
  await h.scrollTo('#summer', 3000); await h.sleep(1200);
  await h.scrollTo('#quote', 3000); await h.sleep(1000);
  await page.locator('.menu').tap(); await h.sleep(1200);
  await page.locator('.menu').tap(); await h.sleep(600);
}
