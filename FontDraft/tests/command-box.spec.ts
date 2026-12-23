import { test, expect } from './fixtures';

test('Cmd marquee uses only on-curve nodes and adds independent contours with Shift', async ({ page }) => {
  async function box(selector: string) {
    const b = (await page.locator(selector).boundingBox())!;
    const x = b.x + b.width / 2, y = b.y + b.height / 2;
    await page.mouse.move(x - 12, y - 12);
    await page.mouse.down();
    await page.mouse.move(x + 12, y + 12);
    await page.mouse.up();
  }
  await page.keyboard.down('Meta');
  await box('[data-handle="outer-1-incoming"]');
  await expect(page.locator('.handle.selected, .node.selected')).toHaveCount(0);
  await box('[data-node="outer-1"]');
  await expect(page.locator('.node.selected')).toHaveCount(4);
  await expect(page.locator('.handle.selected')).toHaveCount(8);
  await page.keyboard.up('Meta');
  await page.locator('#command-modifier').click();
  await page.locator('#modifier').click();
  await box('[data-node="inner-3"]');
  await expect(page.locator('.node.selected')).toHaveCount(8);
  await expect(page.locator('.handle.selected')).toHaveCount(16);
  await page.keyboard.press('Escape');
  await box('[data-node="outer-1"]');
  await expect(page.locator('.node.selected')).toHaveCount(1);
  await page.setViewportSize({ width: 375, height: 760 });
  const keys = await page.locator('#editing-keys > button').evaluateAll(keys => keys.map(k => k.getBoundingClientRect().right));
  expect(Math.max(...keys)).toBeLessThanOrEqual(375);
});
