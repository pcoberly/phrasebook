// Learn: meeting a small set, practicing it until each phrase is known, and the next set unlocking.
const { test } = require("node:test");
const assert = require("node:assert");
const { setup, open, stored } = require("./helpers");
setup();

// one practice question, answered right (or wrong): a choice, or saying it and checking
async function practice(page, right = true) {
  const id = await page.evaluate(() => lesson.current);
  if (await page.locator("#choices").count()) {
    const pick = right ? page.locator(`#choices .choice[data-id="${id}"] .pick`) : page.locator(`#choices .choice:not([data-id="${id}"]) .pick`).first();
    await pick.click();
    await page.locator("#next").click();
  } else {
    await page.locator("#show").click();
    await page.locator(right ? "#got" : "#again").click();
  }
}
async function meetAll(page) {
  await page.locator(".tab[data-mode='learn']").click();
  await page.locator("#lstart").click();
  while (await page.locator(".card.meet").count()) await page.locator("#lnext").click();
}

test("the first set: meet each phrase, practice until all are known, and set 2 unlocks", async () => {
  const page = await open();
  await page.locator(".tab[data-mode='learn']").click();
  assert.match(await page.locator(".lnext").innerText(), /Hello/);
  assert.strictEqual(await page.locator(".lset.later").first().isDisabled(), true, "later sets are locked");
  await meetAll(page);
  // 4 phrases, 3 right in a row each: 12 questions, getting harder (hear it, pick the phrase, say it), and near the
  // end some already known ones asked again
  const kinds = new Set();
  let asked = 0;
  while (!(await page.locator(".summary").count()) && asked < 40) {
    kinds.add(await page.locator(".card.q .label").innerText());
    await practice(page);
    asked++;
  }
  assert.ok(asked >= 12 && asked < 30, `${asked} questions`);
  await page.locator(".summary").waitFor();
  assert.strictEqual(kinds.size, 3, "three kinds of question");
  assert.strictEqual((await stored(page, "learn-ja")).done, 1);
  await page.locator("#lgo").click();
  assert.match(await page.locator(".card.meet").innerText(), /\S/);
  assert.match(await page.locator(".roundbar").innerText(), /Set 2/);
  assert.deepStrictEqual(page.errors, []);
});

test("a miss starts that phrase over, and a set under way carries on after a reload", async () => {
  const page = await open();
  await meetAll(page);
  await practice(page);
  const first = await page.evaluate(() => lesson.last);
  assert.strictEqual((await stored(page, "learn-ja")).streak[first], 1);
  // answer wrong until the same phrase comes up again
  for (let i = 0; i < 20 && (await page.evaluate(() => lesson.current)) !== first; i++) await practice(page);
  await practice(page, false);
  assert.strictEqual((await stored(page, "learn-ja")).streak[first], 0);
  await page.reload();
  await page.locator(".tab[data-mode='learn']").click();
  assert.match(await page.locator("#lstart").innerText(), /Continue/);
  await page.locator("#lstart").click();
  assert.strictEqual(await page.locator(".card.meet").count(), 0, "no introductions the second time");
  assert.strictEqual(await page.locator(".card.q").count(), 1);
});

test("Japanese without the writing: the sounds-like spelling, until the switch shows the writing", async () => {
  const page = await open();
  await page.locator(".tab[data-mode='learn']").click();
  assert.strictEqual(await page.locator("#lwriting").isChecked(), false, "off to start with");
  await page.locator("#lstart").click();
  assert.strictEqual(await page.locator(".card.meet .big").innerText(), "konnichiwa");
  await page.locator("#lquit").click();
  await page.locator("#lwriting").check();
  assert.strictEqual(await stored(page, "learn-writing-ja"), true);
  await page.locator("#lstart").click();
  assert.strictEqual(await page.locator(".card.meet .big").innerText(), "こんにちは");
  assert.deepStrictEqual(page.errors, []);
});

test("a language in the Latin alphabet has no switch", async () => {
  const page = await open({ lang: "es" });
  await page.locator(".tab[data-mode='learn']").click();
  assert.strictEqual(await page.locator("#lwriting").count(), 0);
});

test("with one phrase left, known ones come back in between instead of the same one over and over", async () => {
  const page = await open({ storage: { "learn-ja": { done: 0, streak: { hello: 3, "thank-you": 3, please: 3 } } } });
  await page.locator(".tab[data-mode='learn']").click();
  await page.locator("#lstart").click(); // Continue: straight to practice
  const seen = [];
  // the one left, a known one, the one left, a known one, the one left: mastered, and the set is done
  for (let i = 0; i < 5; i++) {
    seen.push(await page.evaluate(() => lesson.current));
    await practice(page);
  }
  for (let i = 1; i < seen.length; i++) assert.notStrictEqual(seen[i], seen[i - 1], `asked twice in a row: ${seen}`);
  assert.strictEqual(seen.filter((id) => id === "excuse-me").length, 3, `the one left: ${seen}`);
  await page.locator(".summary").waitFor();
  assert.ok(seen.some((id) => id !== "excuse-me"), `known ones mixed in: ${seen}`);
  assert.deepStrictEqual(page.errors, []);
});
