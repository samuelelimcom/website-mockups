// Walkthrough for tools/record.mjs: the truck wash first, then the story,
// services, the form, and the house-washing page; then a phone pass.
export async function desktop(page, h) {
  await h.go('/', 3500);
  await h.glide(0.62, 0.45, 0.74, 0.5, 1500);           // wash the truck box by hand
  await h.glide(0.74, 0.55, 0.6, 0.6, 1500);
  await h.sleep(700);
  const story = await page.evaluate(() => document.querySelector('#story').offsetHeight - innerHeight);
  await h.scrollTo(story * 0.38, 3500); await h.sleep(1300);
  await h.scrollTo(story * 0.7, 5000); await h.sleep(1200);
  await h.scrollTo(story + 40, 4000); await h.sleep(1500);
  await h.scrollTo('#services', 3500); await h.sleep(600);
  await page.locator('.row').nth(0).hover(); await h.sleep(900);
  await page.locator('.row').nth(1).hover(); await h.sleep(900);
  await h.scrollTo('#work', 2200); await h.sleep(1300);
  await h.scrollTo('#quote', 2200); await h.sleep(600);
  await h.click('#quote .chip:nth-child(1) span', 350);
  await h.click('#quote .chip:nth-child(3) span', 500);
  await h.click('#quote [data-step="0"] [data-next]');
  await h.click('#quote [data-veh] label:nth-of-type(2) span', 400);
  await h.click('#quote [data-step="1"] [data-next]');
  await h.type('#quote input[name=name]', 'Jordan Miller');
  await h.type('#quote input[name=phone]', '251 555 0142');
  await h.click('#quote button[type=submit]', 2600);
  await h.go('/services/house-washing/', 9000);         // the siding washes itself
  await h.scrollTo('bottom', 6000); await h.sleep(500);
  await h.go('/services/truck-fleet-washing/', 6000);
}

export async function mobile(page, h) {
  await h.go('/', 3500);
  const story = await page.evaluate(() => document.querySelector('#story').offsetHeight - innerHeight);
  await h.scrollTo(story * 0.4, 3500); await h.sleep(1000);
  await h.scrollTo(story * 0.72, 4000); await h.sleep(1000);
  await h.scrollTo(story + 40, 3500); await h.sleep(1200);
  await h.scrollTo('#services', 2500); await h.sleep(800);
  await h.scrollTo('#quote', 4000); await h.sleep(1200);
  await page.locator('.menu').tap(); await h.sleep(900);
  await page.locator('.nav a').nth(2).tap(); await h.sleep(7000);
  await h.scrollTo('bottom', 6000); await h.sleep(600);
}
