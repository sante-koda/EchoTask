const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  
  // Navigate to login
  console.log('Navigating to login...');
  await page.goto('http://localhost:3000/login', { timeout: 60000 });
  console.log('Login loaded');
  await page.waitForTimeout(2000);
  
  // Login
  await page.fill('input[type="email"]', 'test@example.com');
  await page.fill('input[type="password"]', 'testpass123');
  await page.click('button[type="submit"]');
  console.log('Submitted login, waiting...');
  
  // Wait for navigation to dashboard
  await page.waitForTimeout(8000);
  console.log('URL:', page.url());
  
  if (!page.url().includes('/app/dashboard')) {
    // Try waiting more
    await page.waitForTimeout(5000);
    console.log('URL after extra wait:', page.url());
  }
  
  // Measure layout at 1440x900
  const info = await page.evaluate(() => {
    const vw = window.innerWidth;
    const wrapper = document.querySelector('.flex.h-svh');
    if (!wrapper) return { error: 'No wrapper found', bodyHTML: document.body.innerHTML.substring(0, 500) };
    const wr = wrapper.getBoundingClientRect();
    const sidebar = wrapper.children[0];
    const main = wrapper.children[1];
    const sr = sidebar ? sidebar.getBoundingClientRect() : null;
    const mr = main ? main.getBoundingClientRect() : null;
    return {
      viewport: vw,
      wrapperWidth: Math.round(wr.width),
      wrapperRight: Math.round(wr.right),
      sidebarWidth: sr ? Math.round(sr.width) : null,
      mainWidth: mr ? Math.round(mr.width) : null,
      mainRight: mr ? Math.round(mr.right) : null,
      gap: mr && sr ? Math.round(mr.left - sr.right) : null,
      rightGap: mr ? Math.round(vw - mr.right) : null,
    };
  });
  console.log('Layout:', JSON.stringify(info, null, 2));
  
  await page.screenshot({ path: 'context/screenshots/verify-1440x900.png', fullPage: false });
  console.log('Screenshot saved');
  
  await browser.close();
})();
