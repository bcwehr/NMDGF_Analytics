/**
 * PDF Harvest Report Parser
 * Extracts harvest statistics from NMDGF PDF reports
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const PDFParser = require('pdf2json');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PDF_DIR = path.join(__dirname, '../../data/raw/pdf');
const OUTPUT_DIR = path.join(__dirname, '../../data/processed/json');

/**
 * Parse hunt code from text (e.g., "REG ELK-2-100" -> "ELK-2-100")
 */
function extractHuntCode(text) {
  // Match patterns like "REG ELK-2-100", "YOUTH ELK-1-105", "MIP ELK-3-124"
  const match = text.match(/(?:REG|YOUTH|MIP|MARQUEZ WMA|SARGENT WMA|HUMPHRIES WMA|HUM|RIO|VALLE VIDAL|URRACA WMA|ES BARKER WMA|COLIN NEBLETT S|FT BAYARD)\s+(ELK|DEER|ANT|ORYX|IBEX|PRONGHORN|SHEEP|JAVELINA|BARBARY|BEAR|LION|TURK)-(\d+)-(\d+)/i);

  if (match) {
    const species = match[1].toUpperCase();
    const unit = match[2];
    const huntNum = match[3];
    return `${species}-${unit}-${huntNum}`;
  }

  return null;
}

/**
 * Extract species from filename or content
 */
function extractSpecies(filename, text) {
  const speciesMap = {
    'elk': 'elk',
    'deer': 'mule-deer',
    'pronghorn': 'pronghorn',
    'oryx': 'oryx',
    'ibex': 'ibex',
    'javelina': 'javelina',
    'barbary': 'barbary-sheep',
    'sheep': 'bighorn-sheep'
  };

  const lowerFilename = filename.toLowerCase();
  for (const [key, value] of Object.entries(speciesMap)) {
    if (lowerFilename.includes(key)) {
      return value;
    }
  }

  return 'unknown';
}

/**
 * Extract year from filename (e.g., "2021-2022 Elk Harvest Report.pdf" -> 2021)
 */
function extractYear(filename) {
  const match = filename.match(/(\d{4})[_-]?(\d{4})?/);
  if (match) {
    return parseInt(match[1], 10);
  }
  return new Date().getFullYear();
}

/**
 * Parse harvest data from continuous text
 * Handles multiple formats: Elk/Pronghorn (8 cols), Deer (9 cols), Ibex (different structure)
 */
function parseHarvestRecords(text, species, year) {
  const records = [];

  // Format 1a: Elk/Pronghorn 2019-2020 - 8 data columns (weapon BEFORE code)
  // Pattern: (REG|YOUTH|MIP|etc) (WEAPON) CODE dates bag licenses hunters %report %success bucks/bulls does/cows rating days
  const elkPattern = /(?:REG|YOUTH|MIP|MIL|MARQUEZ WMA|SARGENT WMA|HUMPHRIES WMA|HUM|RIO|VALLE VIDAL|URRACA WMA|ES BARKER WMA|COLIN NEBLETT S|FT BAYARD|CWD)\s+(Archery|Rifle|Muzzleloader|archery|rifle|muzzleloader)\s+(?:ELK|ANT)-(\d+)-(\d+)\s+([A-Za-z0-9\s\-,\/\.']+?)\s+(ES|MB|A|F-IM|APRE\/\d+|MB\/A|FAD|FAMD|FAWTD)\s+(\d+)\s+(\d+)\s+(\d+)%\s+(\d+)%\s+(\d+)\s+(\d+)\s+([\d.]+)\s+([\d.]+)/gi;

  // Format 1b: Elk 2021+ - 8 data columns (weapon AFTER code)
  // Pattern: (REG|YOUTH|MIP|etc) CODE (WEAPON) dates bag licenses hunters %report %success bulls cows rating days
  const elk2021Pattern = /(?:REG|YOUTH|MIP|MIL|MARQUEZ WMA|SARGENT WMA|HUMPHRIES WMA|HUM|RIO|VALLE VIDAL|URRACA WMA|ES BARKER WMA|COLIN NEBLETT S|FT BAYARD|CWD|SUNSHINE RD N)\s+ELK-(\d+)-(\d+)\s+(archery|rifle|muzzleloader|Archery|Rifle|Muzzleloader)\s+([A-Za-z0-9\s\-,\/\.']+?)\s+(ES|MB|A|F-IM|APRE\/\d+|MB\/A)\s+(\d+)\s+(\d+)\s+(\d+)%\s+(\d+)%\s+(\d+)\s+(\d+)\s+([\d.]+)\s+([\d.]+)/gi;

  // Format 2: Deer - 9 data columns (has extra "estimated hunters" column)
  // Pattern: (REG|YOUTH|MIP) (WEAPON) DER-CODE dates bag licenses hunters %report EST_HUNTERS %success bucks does rating days
  const deerPattern = /(?:REG|YOUTH|MIP|MIL)\s+(Archery|Rifle|Muzzleloader|archery|rifle|muzzleloader)\s+DER-(\d+)-(\d+)\s+([A-Za-z0-9\s\-,\/\.']+?)\s+(ES|MB|A|F-IM|FAD|FAMD|FAWTD)\s+(\d+)\s+(\d+)\s+(\d+)%\s+(\d+)\s+(\d+)%\s+(\d+)\s+(\d+)\s+([\d.]+)\s+([\d.]+)/gi;

  // Format 3: Ibex - different structure (no weapon in hunt code line)
  // Pattern: (Hunt Type) IBX-CODE dates bag licenses hunters %report %success males females rating days
  const ibexPattern = /(?:Youth Only|Enhancement|Female-Immature Male|Once-In-a-Lifetime|Archery|Muzzleloader|OTC Statewide)\s+IBX-(\d+)-(\d+)\s+([A-Za-z0-9\s\-,\/\.']+?)\s+(ES|MB|A|F-IM)\s+(\d+)\s+(\d+)\s+(\d+)%\s+(\d+)\s+(\d+)%\s+(\d+)\s+(\d+)\s+([\d.]+)\s+([\d.]+)/gi;

  // Format 4: Oryx - has hunt area name before code
  // Pattern: (Hunt Area) ORX-CODE dates bag licenses hunters %report estimated %success males females rating days
  const oryxPattern = /(?:WSMR|Statewide|McGregor Range|Private Land|Fort Bliss|Jornada|San Andres NWR|Enhancement|CWD Incentive|Injured Service)[^\n]*?\s+ORX-(\d+)-(\d+)\s+([A-Za-z0-9\s\-,\/\.']+?)\s+(ES|BHO)\s+(\d+)\s+(\d+)\s+(\d+)%\s+(\d+)\s+(\d+)%\s+(\d+)\s+(\d+)\s+([\d.]+)\s+([\d.]+)/gi;

  // Format 5: Javelina - similar to deer with estimated hunters column
  // Pattern: JAV-CODE WEAPON dates bag licenses hunters reporting estimated success% males females rating days
  const javelinaPattern = /JAV-(\d+)-(\d+)\s+(Any Legal|Bow)\s+([A-Za-z0-9\s\-,\/\.']+?)\s+(ES)\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)%\s+(\d+)\s+(\d+)\s+([\d.]+)\s+([\d.]+)/gi;

  // Try Format 1: Elk/Pronghorn
  let match;
  while ((match = elkPattern.exec(text)) !== null) {
    try {
      const weapon = match[1].toLowerCase();
      const unit = match[2];
      const huntNum = match[3];
      const dates = match[4].trim();
      const bagLimit = match[5];
      const licenses = parseInt(match[6], 10);
      const huntersReporting = parseInt(match[7], 10);
      const percentReporting = parseInt(match[8], 10);
      const successRate = parseInt(match[9], 10);
      const males = parseInt(match[10], 10);
      const females = parseInt(match[11], 10);
      const satisfaction = parseFloat(match[12]);
      const daysHunted = parseFloat(match[13]);

      const huntCode = `${species.toUpperCase()}-${unit}-${huntNum}`;
      const sex = bagLimit === 'ES' || bagLimit.includes('FAD') ? 'either' : (bagLimit === 'MB' ? 'male' : 'female');

      records.push({
        huntCode,
        species,
        year,
        weapon,
        sex,
        dates,
        bagLimit,
        licenses,
        huntersReporting,
        percentReporting,
        successRate,
        males,
        females,
        totalHarvest: males + females,
        satisfaction,
        daysHunted
      });
    } catch (e) {
      console.error('Error parsing elk/pronghorn record:', e.message);
    }
  }

  // Try Format 1b: Elk 2021+ (weapon after code)
  while ((match = elk2021Pattern.exec(text)) !== null) {
    try {
      const unit = match[1];
      const huntNum = match[2];
      const weapon = match[3].toLowerCase();
      const dates = match[4].trim();
      const bagLimit = match[5];
      const licenses = parseInt(match[6], 10);
      const huntersReporting = parseInt(match[7], 10);
      const percentReporting = parseInt(match[8], 10);
      const successRate = parseInt(match[9], 10);
      const bulls = parseInt(match[10], 10);
      const cows = parseInt(match[11], 10);
      const satisfaction = parseFloat(match[12]);
      const daysHunted = parseFloat(match[13]);

      const huntCode = `ELK-${unit}-${huntNum}`;
      const sex = bagLimit === 'ES' || bagLimit.includes('APRE') ? 'either' : (bagLimit === 'MB' ? 'male' : 'female');

      records.push({
        huntCode,
        species: 'elk',
        year,
        weapon,
        sex,
        dates,
        bagLimit,
        licenses,
        huntersReporting,
        percentReporting,
        successRate,
        males: bulls,
        females: cows,
        totalHarvest: bulls + cows,
        satisfaction,
        daysHunted
      });
    } catch (e) {
      console.error('Error parsing 2021 elk record:', e.message);
    }
  }

  // Try Format 2: Deer (has extra column)
  while ((match = deerPattern.exec(text)) !== null) {
    try {
      const weapon = match[1].toLowerCase();
      const unit = match[2];
      const huntNum = match[3];
      const dates = match[4].trim();
      const bagLimit = match[5];
      const licenses = parseInt(match[6], 10);
      const huntersReporting = parseInt(match[7], 10);
      const percentReporting = parseInt(match[8], 10);
      const estimatedHunters = parseInt(match[9], 10); // Extra column for deer!
      const successRate = parseInt(match[10], 10);
      const bucks = parseInt(match[11], 10);
      const does = parseInt(match[12], 10);
      const satisfaction = parseFloat(match[13]);
      const daysHunted = parseFloat(match[14]);

      const huntCode = `DER-${unit}-${huntNum}`;
      const sex = bagLimit === 'ES' || bagLimit.includes('FAD') || bagLimit.includes('FAMD') || bagLimit.includes('FAWTD') ? 'either' : (bagLimit === 'MB' ? 'male' : 'female');

      records.push({
        huntCode,
        species: 'mule-deer',
        year,
        weapon,
        sex,
        dates,
        bagLimit,
        licenses,
        huntersReporting,
        percentReporting,
        estimatedHunters,
        successRate,
        males: bucks,
        females: does,
        totalHarvest: bucks + does,
        satisfaction,
        daysHunted
      });
    } catch (e) {
      console.error('Error parsing deer record:', e.message);
    }
  }

  // Try Format 3: Ibex/Oryx/Javelina
  while ((match = ibexPattern.exec(text)) !== null) {
    try {
      const huntType = match[0].split(/\s+/)[0]; // Get first word (hunt type)
      const unit = match[1];
      const huntNum = match[2];
      const dates = match[3].trim();
      const bagLimit = match[4];
      const licenses = parseInt(match[5], 10);
      const huntersReporting = parseInt(match[6], 10);
      const percentReporting = parseInt(match[7], 10);
      const successRate = parseInt(match[8], 10);
      const males = parseInt(match[10], 10);
      const females = parseInt(match[11], 10);
      const satisfaction = parseFloat(match[12]);
      const daysHunted = parseFloat(match[13]);

      // Determine weapon from hunt type
      let weapon = 'rifle';
      if (huntType.toLowerCase().includes('archery')) weapon = 'archery';
      else if (huntType.toLowerCase().includes('muzzleloader')) weapon = 'muzzleloader';

      // Determine species from code
      const codePrefix = match[0].match(/(?:IBX|ORX|JAV)/)[0];
      let speciesName = species;
      if (codePrefix === 'IBX') speciesName = 'ibex';
      else if (codePrefix === 'ORX') speciesName = 'oryx';
      else if (codePrefix === 'JAV') speciesName = 'javelina';

      const huntCode = `${codePrefix}-${unit}-${huntNum}`;
      const sex = bagLimit === 'ES' ? 'either' : (bagLimit === 'F-IM' ? 'female' : 'either');

      records.push({
        huntCode,
        species: speciesName,
        year,
        weapon,
        sex,
        dates,
        bagLimit,
        licenses,
        huntersReporting,
        percentReporting,
        successRate,
        males,
        females,
        totalHarvest: males + females,
        satisfaction,
        daysHunted
      });
    } catch (e) {
      console.error('Error parsing ibex record:', e.message);
    }
  }

  // Try Format 4: Oryx
  while ((match = oryxPattern.exec(text)) !== null) {
    try {
      const unit = match[1];
      const huntNum = match[2];
      const dates = match[3].trim();
      const bagLimit = match[4];
      const licenses = parseInt(match[5], 10);
      const huntersReporting = parseInt(match[6], 10);
      const percentReporting = parseInt(match[7], 10);
      const estimatedHunters = parseInt(match[8], 10);
      const successRate = parseInt(match[9], 10);
      const males = parseInt(match[10], 10);
      const females = parseInt(match[11], 10);
      const satisfaction = parseFloat(match[12]);
      const daysHunted = parseFloat(match[13]);

      const huntCode = `ORX-${unit}-${huntNum}`;
      const weapon = 'rifle'; // Most oryx hunts are rifle
      const sex = bagLimit === 'ES' ? 'either' : 'either';

      records.push({
        huntCode,
        species: 'oryx',
        year,
        weapon,
        sex,
        dates,
        bagLimit,
        licenses,
        huntersReporting,
        percentReporting,
        estimatedHunters,
        successRate,
        males,
        females,
        totalHarvest: males + females,
        satisfaction,
        daysHunted
      });
    } catch (e) {
      console.error('Error parsing oryx record:', e.message);
    }
  }

  // Try Format 5: Javelina
  while ((match = javelinaPattern.exec(text)) !== null) {
    try {
      const unit = match[1];
      const huntNum = match[2];
      const weapon = match[3].toLowerCase().replace(' legal', '');
      const dates = match[4].trim();
      const bagLimit = match[5];
      const licenses = parseInt(match[6], 10);
      const huntersReporting = parseInt(match[7], 10);
      const percentReporting = parseInt(match[8], 10);
      const estimatedHunters = parseInt(match[9], 10);
      const successRate = parseInt(match[10], 10);
      const males = parseInt(match[11], 10);
      const females = parseInt(match[12], 10);
      const satisfaction = parseFloat(match[13]);
      const daysHunted = parseFloat(match[14]);

      const huntCode = `JAV-${unit}-${huntNum}`;
      const sex = 'either';

      records.push({
        huntCode,
        species: 'javelina',
        year,
        weapon: weapon === 'bow' ? 'archery' : 'any-legal-weapon',
        sex,
        dates,
        bagLimit,
        licenses,
        huntersReporting,
        percentReporting,
        estimatedHunters,
        successRate,
        males,
        females,
        totalHarvest: males + females,
        satisfaction,
        daysHunted
      });
    } catch (e) {
      console.error('Error parsing javelina record:', e.message);
    }
  }

  return records;
}

/**
 * Process a single PDF file
 */
async function processPDF(pdfPath) {
  console.log(`\nProcessing: ${path.basename(pdfPath)}`);

  return new Promise((resolve) => {
    const pdfParser = new PDFParser();
    const filename = path.basename(pdfPath);
    const species = extractSpecies(filename, '');
    const year = extractYear(filename);

    console.log(`  Species: ${species}`);
    console.log(`  Year: ${year}`);

    pdfParser.on('pdfParser_dataError', (errData) => {
      console.error(`  ✗ Error:`, errData.parserError);
      resolve([]);
    });

    pdfParser.on('pdfParser_dataReady', (pdfData) => {
      try {
        // Extract text from all pages
        let allText = '';
        pdfData.Pages.forEach(page => {
          page.Texts.forEach(text => {
            const decoded = decodeURIComponent(text.R[0].T);
            allText += decoded + ' ';
          });
        });

        console.log(`  Pages: ${pdfData.Pages.length}`);
        console.log(`  Text length: ${allText.length} characters`);

        // Parse hunt records from continuous text
        const hunts = parseHarvestRecords(allText, species, year);

        console.log(`  ✓ Extracted ${hunts.length} hunt records`);

        resolve(hunts);

      } catch (error) {
        console.error(`  ✗ Processing error:`, error.message);
        resolve([]);
      }
    });

    pdfParser.loadPDF(pdfPath);
  });
}

/**
 * Main function
 */
async function main() {
  console.log('PDF Harvest Report Parser');
  console.log('='.repeat(60));

  try {
    console.log('PDF_DIR:', PDF_DIR);
    console.log('OUTPUT_DIR:', OUTPUT_DIR);

    // Ensure output directory exists
    await fs.mkdir(OUTPUT_DIR, { recursive: true });
    console.log('Output directory created/verified');

    // Get all PDF files
    const files = await fs.readdir(PDF_DIR);
    console.log('Files found:', files.length);

    const pdfFiles = files.filter(f => f.toLowerCase().endsWith('.pdf'));
    console.log('PDF files filtered:', pdfFiles.length);

    if (pdfFiles.length === 0) {
      console.log('\nNo PDF files found in:', PDF_DIR);
      return;
    }

    console.log(`\nFound ${pdfFiles.length} PDF files\n`);

    let allHunts = [];

    // Process each PDF
    for (const file of pdfFiles) {
      const pdfPath = path.join(PDF_DIR, file);
      const hunts = await processPDF(pdfPath);
      allHunts = allHunts.concat(hunts);
    }

    console.log('\n' + '='.repeat(60));
    console.log(`Total harvest records extracted: ${allHunts.length}`);

    // Save to JSON
    const outputPath = path.join(OUTPUT_DIR, 'harvest-data.json');
    await fs.writeFile(outputPath, JSON.stringify(allHunts, null, 2), 'utf-8');
    console.log(`✓ Saved to: ${outputPath}`);

    // Generate summary
    const summary = {
      totalRecords: allHunts.length,
      bySpecies: {},
      byYear: {},
      avgSuccessRate: 0,
      avgSatisfaction: 0,
      lastUpdated: new Date().toISOString()
    };

    let totalSuccess = 0;
    let totalSatisfaction = 0;
    let count = 0;

    allHunts.forEach(h => {
      summary.bySpecies[h.species] = (summary.bySpecies[h.species] || 0) + 1;
      summary.byYear[h.year] = (summary.byYear[h.year] || 0) + 1;
      totalSuccess += h.successRate;
      totalSatisfaction += h.satisfaction;
      count++;
    });

    summary.avgSuccessRate = count > 0 ? (totalSuccess / count).toFixed(2) : 0;
    summary.avgSatisfaction = count > 0 ? (totalSatisfaction / count).toFixed(2) : 0;

    const summaryPath = path.join(OUTPUT_DIR, 'harvest-summary.json');
    await fs.writeFile(summaryPath, JSON.stringify(summary, null, 2), 'utf-8');
    console.log(`✓ Summary saved to: ${summaryPath}`);

    console.log('\nSummary:');
    console.log(JSON.stringify(summary, null, 2));
    console.log('='.repeat(60));

  } catch (error) {
    console.error('Fatal error:', error);
    process.exit(1);
  }
}

// Run if called directly
const isMainModule = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMainModule) {
  main().catch(err => {
    console.error('Unhandled error:', err);
    process.exit(1);
  });
}

export { processPDF, extractHuntCode, extractSpecies, extractYear };
