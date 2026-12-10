import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';

const require = createRequire(import.meta.url);
const input = process.argv[2];
const output = process.argv[3];
const executablePath = process.argv[4] || '/usr/bin/google-chrome';
const puppeteerCorePath = process.argv[5];

let puppeteerModule = null;
if (puppeteerCorePath) {
  try {
    const scopedRequire = createRequire(`${puppeteerCorePath}/package.json`);
    puppeteerModule = scopedRequire('puppeteer-core');
  } catch {
    puppeteerModule = null;
  }
}

if (puppeteerModule) {
  const puppeteer = puppeteerModule.default || puppeteerModule;
  const browser = await puppeteer.launch({
    executablePath,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu'],
  });
  const page = await browser.newPage();
  await page.goto(input, { waitUntil: 'networkidle0' });
  await page.pdf({
    path: output,
    format: 'A4',
    printBackground: true,
    margin: { top: '2.5cm', right: '2.5cm', bottom: '2.5cm', left: '2.5cm' },
    displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate: '<div style="font-size:9px;width:100%;text-align:center;color:#0a0a0a;"><span class="pageNumber"></span></div>',
  });
  await browser.close();
} else {
  execFileSync(executablePath, [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--print-to-pdf-no-header',
    `--print-to-pdf=${output}`,
    input,
  ], { stdio: 'ignore' });
}
