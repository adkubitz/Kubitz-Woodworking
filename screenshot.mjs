import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

// Try to find puppeteer from known locations
let puppeteer;
const puppeteerPaths = [
  'C:/Users/nateh/AppData/Local/Temp/puppeteer-test/node_modules/puppeteer',
  path.join(__dirname, 'node_modules/puppeteer'),
];
for (const p of puppeteerPaths) {
  if (fs.existsSync(p)) {
    puppeteer = require(p);
    break;
  }
}
if (!puppeteer) {
  console.error('Puppeteer not found. Searched:\n' + puppeteerPaths.join('\n'));
  process.exit(1);
}

// Find Chrome executable
const chromePaths = [
  'C:/Users/nateh/.cache/puppeteer/chrome/win64-131.0.6778.204/chrome-win64/chrome.exe',
  'C:/Users/ncrl8/.cache/puppeteer/chrome/win64-131.0.6778.204/chrome-win64/chrome.exe',
];
let executablePath;
for (const p of chromePaths) {
  if (fs.existsSync(p)) { executablePath = p; break; }
}

const screenshotsDir = path.join(__dirname, 'temporary screenshots');
if (!fs.existsSync(screenshotsDir)) fs.mkdirSync(screenshotsDir, { recursive: true });

const url   = process.argv[2] || 'http://localhost:3000';
const label = process.argv[3] ? '-' + process.argv[3] : '';

let n = 1;
while (fs.existsSync(path.join(screenshotsDir, `screenshot-${n}${label}.png`))) n++;
const filename = `screenshot-${n}${label}.png`;
const filepath = path.join(screenshotsDir, filename);

const launchOpts = { args: ['--no-sandbox', '--disable-setuid-sandbox'] };
if (executablePath) launchOpts.executablePath = executablePath;

const browser = await puppeteer.launch(launchOpts);
const page    = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
await page.screenshot({ path: filepath, fullPage: true });
await browser.close();

console.log(`Screenshot saved: temporary screenshots/${filename}`);
