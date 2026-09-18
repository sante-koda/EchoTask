const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  
  await page.goto('http://localhost:3001/login');
  await page.waitForTimeout(2000);
  
  await page.fill('input[type="email"]', 'test@example.com');
  await page.fill('input[type="password"]', 'testpass123');
  await page.click('button[type="submit"]');
  await page.waitForTimeout(5000);
  console.log('URL:', page.url());

  // Inspect the layout structure
  const layoutInfo = await page.evaluate(() => {
    const wrapper = document.querySelector('.flex.h-svh.gap-4');
    if (!wrapper) return 'No wrapper found';
    const rect = wrapper.getBoundingClientRect();
    const style = getComputedStyle(wrapper);
    
    const sidebar = wrapper.children[0];
    const main = wrapper.children[1];
    
    const sidebarRect = sidebar ? sidebar.getBoundingClientRect() : null;
    const mainRect = main ? main.getBoundingClientRect() : null;
    
    return {
      viewport: { w: window.innerWidth, h: window.innerHeight },
      wrapper: { 
        left: rect.left, right: rect.right, width: rect.width,
        display: style.display, padding: style.padding, gap: style.gap,
        boxSizing: style.boxSizing
      },
      sidebar: sidebarRect ? {
        left: sidebarRect.left, right: sidebarRect.right, width: sidebarRect.width,
        display: getComputedStyle(sidebar).display
      } : null,
      main: mainRect ? {
        left: mainRect.left, right: mainRect.right, width: mainRect.width,
        display: getComputedStyle(main).display, flex: getComputedStyle(main).flex,
        flexShrink: getComputedStyle(main).flexShrink, flexGrow: getComputedStyle(main).flexGrow
      } : null
    };
  });
  
  console.log(JSON.stringify(layoutInfo, null, 2));
  await browser.close();
})();
