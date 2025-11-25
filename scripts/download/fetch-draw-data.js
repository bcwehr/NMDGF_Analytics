/**
 * NMDGF Data Downloader
 * Downloads draw odds and harvest reports from NMDGF website
 */

import axios from 'axios';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const EXCEL_DIR = path.join(__dirname, '../../data/raw/excel');
const PDF_DIR = path.join(__dirname, '../../data/raw/pdf');

/**
 * Draw odds reports - Excel format
 */
const DRAW_REPORTS = [
  {
    year: 2025,
    name: '2025-drawing-odds-summary-report',
    url: 'https://wildlife.dgf.nm.gov/download/2025-drawing-odds-summary-report/?wpdmdl=52047&refresh=6924e9e16bc6e1764026849',
    filename: '2025_draw_odds_complete.xlsx'
  },
  {
    year: 2024,
    name: '2024-drawing-odds-complete-report',
    url: 'https://wildlife.dgf.nm.gov/download/2024-drawing-odds-complete-report/?wpdmdl=48997&refresh=6924e9e170e7e1764026849',
    filename: '2024_draw_odds_complete.xlsx'
  },
  {
    year: 2023,
    name: '2023-big-game-draw-odds-complete-report',
    url: 'https://wildlife.dgf.nm.gov/download/2023-big-game-draw-odds-complete-report/?wpdmdl=48734&refresh=6924e9e176b381764026849',
    filename: '2023_draw_odds_complete.xlsx'
  }
  // Add more years as needed
];

/**
 * Harvest reports - PDF format
 * These need to be discovered via web scraping
 */
const HARVEST_REPORTS_BASE_URL = 'https://wildlife.dgf.nm.gov/downloads/harvest/';

/**
 * Download a file from URL
 */
async function downloadFile(url, outputPath, description) {
  try {
    console.log(`Downloading: ${description}`);
    console.log(`  URL: ${url}`);

    const response = await axios({
      method: 'GET',
      url: url,
      responseType: 'arraybuffer',
      timeout: 60000, // 60 second timeout
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });

    await fs.writeFile(outputPath, response.data);
    console.log(`  ✓ Saved: ${path.basename(outputPath)} (${(response.data.length / 1024).toFixed(2)} KB)`);
    return true;

  } catch (error) {
    console.error(`  ✗ Failed: ${error.message}`);
    return false;
  }
}

/**
 * Download all draw odds reports (Excel files)
 */
async function downloadDrawReports() {
  console.log('\n=== Downloading Draw Odds Reports ===\n');

  // Ensure directory exists
  await fs.mkdir(EXCEL_DIR, { recursive: true });

  let successCount = 0;
  let failCount = 0;

  for (const report of DRAW_REPORTS) {
    const outputPath = path.join(EXCEL_DIR, report.filename);

    // Check if already exists
    try {
      await fs.access(outputPath);
      console.log(`Already exists: ${report.filename} - skipping`);
      successCount++;
      continue;
    } catch {
      // File doesn't exist, proceed with download
    }

    const success = await downloadFile(
      report.url,
      outputPath,
      `${report.year} Draw Odds Report`
    );

    if (success) {
      successCount++;
    } else {
      failCount++;
    }

    // Be polite - wait between downloads
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  console.log(`\nDraw Odds Summary: ${successCount} success, ${failCount} failed`);
  return { successCount, failCount };
}

/**
 * Download harvest reports
 * Note: This is a placeholder - actual URLs need to be scraped from the archive page
 */
async function downloadHarvestReports() {
  console.log('\n=== Harvest Reports ===\n');
  console.log('Note: Harvest report URLs need to be discovered via web scraping');
  console.log(`Archive page: ${HARVEST_REPORTS_BASE_URL}`);
  console.log('You can manually download from the website for now.');

  // Ensure directory exists
  await fs.mkdir(PDF_DIR, { recursive: true });

  return { successCount: 0, failCount: 0 };
}

/**
 * Main download function
 */
async function downloadAll() {
  console.log('NMDGF Data Downloader');
  console.log('='.repeat(50));

  const drawResults = await downloadDrawReports();
  const harvestResults = await downloadHarvestReports();

  console.log('\n' + '='.repeat(50));
  console.log('Overall Summary:');
  console.log(`  Draw Reports: ${drawResults.successCount} success, ${drawResults.failCount} failed`);
  console.log(`  Harvest Reports: ${harvestResults.successCount} success, ${harvestResults.failCount} failed`);
  console.log('='.repeat(50));
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  downloadAll().catch(console.error);
}

export { downloadFile, downloadDrawReports, downloadHarvestReports, downloadAll };
