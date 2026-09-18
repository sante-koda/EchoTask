const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  
  await page.goto('http://localhost:3001/login');
  await page.waitForTimeout(2000);
  
  const inputs = await page.locator('input').all();
  console.log('Input count:', inputs.length);
  for (const input of inputs) {
    const type = await input.getAttribute('type');
    const placeholder = await input.getAttribute('placeholder');
    console.log('Input:', type, placeholder);
  }

  await page.fill('input[type="email"]', 'test@example.com');
  await page.fill('input[type="password"]', 'testpass123');
  
  const submitBtn = page.locator('button[type="submit"]');
  const btnText = await submitBtn.textContent();
  console.log('Submit button:', btnText);
  await submitBtn.click();
  
  await page.waitForTimeout(5000);
  console.log('Current URL:', page.url());
  await page.screenshot({ path: 'context/screenshots/dashboard-v2.png', fullPage: false });
  
  await browser.close();
  console.log('Done');
})();
