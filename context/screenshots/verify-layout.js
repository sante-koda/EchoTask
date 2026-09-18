const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  
  const viewports = [
    { width: 1920, height: 1080, name: '1920x1080' },
    { width: 1440, height: 900, name: '1440x900' },
    { width: 1366, height: 768, name: '1366x768' },
    { width: 1280, height: 720, name: '1280x720' },
    { width: 1024, height: 768, name: '1024x768-tablet' },
    { width: 768, height: 1024, name: '768x1024-tablet-portrait' },
    { width: 390, height: 844, name: '390x844-mobile' },
  ];
  
  for (const vp of viewports) {
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
    await page.goto('http://localhost:3000/login', { timeout: 30000, waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    await page.fill('input[type="email"]', 'test@example.com');
    await page.fill('input[type="password"]', 'testpass123');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(4000);
    
    const url = page.url();
    console.log(`${vp.name}: URL=${url}`);
    
    if (url.includes('/app/dashboard')) {
      // Measure layout
      const info = await page.evaluate(() => {
        const vw = window.innerWidth;
        const wrapper = document.querySelector('.flex.h-svh');
        if (!wrapper) return { error: 'No wrapper' };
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
      console.log(`  Layout:`, JSON.stringify(info));
      
      await page.screenshot({ path: `context/screenshots/verify-${vp.name}.png`, fullPage: false });
    }
    
    await page.close();
  }
  
  await browser.close();
  console.log('Done');
})();
