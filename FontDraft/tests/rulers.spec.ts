import { test, expect } from './fixtures';
test('ruler drags create integer guides that survive reload', async ({ page }) => {
  const b = (await page.locator('#canvas').boundingBox())!;
  for (const [x,y,tx,ty] of [[120,12,120,180],[12,130,220,130]]) {
    await page.mouse.move(b.x+x,b.y+y); await page.mouse.down();
    await page.mouse.move(b.x+tx,b.y+ty); await page.mouse.up();
  }
  await expect(page.locator('.user-guide')).toHaveCount(2);
  await expect(page.locator('#save-status')).toHaveText('기기에 저장됨');
  await page.reload(); await expect(page.locator('.user-guide')).toHaveCount(2);
  const guides = await page.evaluate(async () => {
    const w = await (await import('/src/project.ts')).loadWorkspace(); return w.projects.find(p=>p.id===w.last)!.guides!;
  });
  expect(guides.map(g=>g.axis)).toEqual(['y','x']);
  expect(guides.every(g=>Number.isInteger(g.value))).toBe(true);
});

test('guide creation, move and ruler deletion each undo and redo in one step', async ({ page }) => {
  const b = (await page.locator('#canvas').boundingBox())!;
  async function drag(x: number, y: number, tx: number, ty: number) {
    await page.mouse.move(b.x+x, b.y+y); await page.mouse.down();
    await page.mouse.move(b.x+tx, b.y+ty, { steps: 5 }); await page.mouse.up();
  }
  const guide = page.locator('.user-guide');
  for (const vertical of [false, true]) {
    const move = (from: number, to: number) => vertical ? drag(from, 85, to, 85) : drag(85, from, 85, to);
    const position = async () => Number(await guide.getAttribute(vertical ? 'x1' : 'y1'));
    await move(12, 120);
    const start = await position();
    await move(120, 200);
    const end = await position();
    expect(Math.abs(end - 200)).toBeLessThan(2);
    await move(200, 12);
    await expect(guide).toHaveCount(0);
    await page.locator('#undo').click(); expect(await position()).toBe(end);
    await page.locator('#undo').click(); expect(await position()).toBe(start);
    await page.locator('#undo').click(); await expect(guide).toHaveCount(0);
    await page.locator('#redo').click(); expect(await position()).toBe(start);
    await page.locator('#redo').click(); expect(await position()).toBe(end);
    await page.locator('#redo').click(); await expect(guide).toHaveCount(0);
  }
});
