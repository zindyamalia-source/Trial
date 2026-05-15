import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const htmlPath = path.resolve(__dirname, '..', 'friends-family-minimal.html');
const outputDir = __dirname;

async function captureScreens() {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto(`file://${htmlPath}`);
  await page.waitForTimeout(500);

  const screens = [
    { name: '01-Register', action: () => page.evaluate(() => goTo(1)) },
    { name: '02-Dashboard', action: () => page.evaluate(() => goTo(2)) },
    { name: '03-Confirmation-Modal', action: () => page.evaluate(() => showConfirmation()) },
    { name: '04-Share-Details-Modal', action: () => page.evaluate(() => showDetailsFromNav()) },
    { name: '05-Multi-Campaign', action: () => page.evaluate(() => goTo(5)) },
  ];

  for (const screen of screens) {
    await screen.action();
    await page.waitForTimeout(400);

    // For modal screens, capture full page
    await page.screenshot({
      path: path.join(outputDir, `${screen.name}.png`),
      fullPage: false,
    });
    console.log(`Captured: ${screen.name}.png`);
  }

  // Also capture the Help modal
  await page.evaluate(() => goTo(2));
  await page.waitForTimeout(200);
  await page.evaluate(() => openHelp());
  await page.waitForTimeout(300);
  await page.screenshot({
    path: path.join(outputDir, '06-Help-Modal.png'),
    fullPage: false,
  });
  console.log('Captured: 06-Help-Modal.png');

  // Capture past campaigns expanded
  await page.evaluate(() => { closeModal('helpModal'); goTo(2); });
  await page.waitForTimeout(200);
  await page.evaluate(() => togglePastEl('pastToggle2', 'pastTable2'));
  await page.waitForTimeout(200);
  await page.screenshot({
    path: path.join(outputDir, '07-Past-Campaigns-Expanded.png'),
    fullPage: true,
  });
  console.log('Captured: 07-Past-Campaigns-Expanded.png');

  await browser.close();
  console.log('\nAll screens captured successfully!');
}

captureScreens().catch(console.error);
