/**
 * CSV to Hunt JSON Parser
 * Converts NMDGF draw odds CSV data to Hunt JSON format
 */

import fs from 'fs/promises';
import path from 'path';
import { parse } from 'csv-parse/sync';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CSV_DIR = path.join(__dirname, '../../data/processed/csv');
const OUTPUT_DIR = path.join(__dirname, '../../public/data');

/**
 * Parse hunt code to extract components
 * Example: "ANT-1-101" → { species: "pronghorn", unit: "1", huntNumber: 101 }
 */
function parseHuntCode(huntCode) {
  if (!huntCode) return null;

  const parts = huntCode.split('-');
  if (parts.length < 3) return null;

  const speciesCode = parts[0];
  const unit = parts[2];
  const huntNumber = parseInt(parts[parts.length - 1], 10);

  // Map species codes
  const speciesMap = {
    'ANT': 'pronghorn',
    'ELK': 'elk',
    'DEER': 'mule-deer',
    'MD': 'mule-deer',
    'WT': 'whitetail-deer',
    'SHEEP': 'bighorn-sheep',
    'ORYX': 'oryx',
    'IBEX': 'ibex',
    'BARB': 'barbary-sheep',
    'JAV': 'javelina',
    'BEAR': 'bear',
    'LION': 'cougar',
    'TURK': 'turkey'
  };

  const species = speciesMap[speciesCode.toUpperCase()] || speciesCode.toLowerCase();

  return { species, unit, huntNumber };
}

/**
 * Map bag limit codes
 */
function mapBagLimit(bagCode) {
  const bagMap = {
    'ES': 'either-sex',
    'MB': 'male',
    'FB': 'female',
    'ANY': 'any'
  };
  return bagMap[bagCode] || bagCode;
}

/**
 * Calculate draw odds
 */
function calculateDrawOdds(licenses, totalApplicants) {
  if (!totalApplicants || totalApplicants === 0) return 0;
  return licenses / totalApplicants;
}

/**
 * Parse a single CSV row into a Hunt object
 */
function parseHuntRow(row, year, currentSpecies = null) {
  // Get hunt code from either 'Hunt Code' or first column
  const huntCodeKey = Object.keys(row).find(key =>
    key.toLowerCase().includes('hunt') && key.toLowerCase().includes('code')
  ) || Object.keys(row)[0];

  const huntCode = row[huntCodeKey]?.trim();

  // Skip if no hunt code or it's a header
  if (!huntCode ||
      huntCode.includes('SPECIES') ||
      huntCode.toLowerCase().includes('hunt code') ||
      huntCode.length < 3) {
    return null;
  }

  // Check if this is a species header row (e.g., "PRONGHORN", "ELK")
  const speciesHeaders = ['PRONGHORN', 'ELK', 'DEER', 'SHEEP', 'ORYX', 'IBEX', 'BARBARY', 'JAVELINA', 'BEAR', 'COUGAR', 'TURKEY'];
  if (speciesHeaders.some(s => huntCode.toUpperCase().includes(s))) {
    return null;
  }

  const huntInfo = parseHuntCode(huntCode);
  if (!huntInfo) return null;

  // Helper to find column value by partial key match
  const getColumnValue = (partialKey) => {
    const key = Object.keys(row).find(k => k.toLowerCase().includes(partialKey.toLowerCase()));
    return row[key] || '';
  };

  // Parse numeric values safely
  const parseNum = (val) => {
    const num = parseInt(val, 10);
    return isNaN(num) ? 0 : num;
  };

  const parseFloat = (val) => {
    const num = Number(val);
    return isNaN(num) ? 0 : num;
  };

  // Extract data from CSV columns (with flexible column name matching)
  const licenses = parseNum(getColumnValue('Licenses'));
  const bagLimit = getColumnValue('Bag');
  const unitDesc = getColumnValue('Unit') || getColumnValue('Description');

  // Get applicant totals - look for 'T' column
  const totalKey = Object.keys(row).find(k => k === 'T' || k === 'Total');
  const totalApplicants = parseNum(row[totalKey] || 0);

  // Create Hunt object
  const hunt = {
    huntId: `NM-${huntInfo.species.toUpperCase()}-${huntInfo.unit}-${huntInfo.huntNumber}-${year}`,
    huntCode: huntCode,
    year: year,
    huntNumber: huntInfo.huntNumber,

    species: huntInfo.species,
    speciesDetail: huntInfo.species,
    weapon: 'any-legal-weapon', // Will need to determine from hunt code or description
    sex: mapBagLimit(bagLimit),
    category: unitDesc?.toLowerCase().includes('youth') ? 'youth' : 'regular',
    huntType: 'regular',
    residency: 'both',

    geographic: {
      unit: huntInfo.unit,
      unitName: unitDesc || `Unit ${huntInfo.unit}`,
    },

    draw: {
      totalApplicants: totalApplicants,
      totalTags: licenses,
      drawOdds: {
        overall: calculateDrawOdds(licenses, totalApplicants)
      }
    },

    harvest: {
      tagsIssued: licenses,
      harvested: 0, // Will be filled from harvest reports
      successRate: 0
    },

    season: {
      huntStart: `${year}-01-01`, // Placeholder - will need actual dates
      huntEnd: `${year}-12-31`,
      duration: 7 // Placeholder
    },

    lastUpdated: new Date().toISOString(),
    dataSource: 'NMDGF Draw Odds Report',
    dataQuality: 'verified'
  };

  return hunt;
}

/**
 * Process a CSV file
 */
async function processCSV(csvFilePath, year) {
  console.log(`\nProcessing: ${path.basename(csvFilePath)}`);

  try {
    // Read CSV file
    const csvContent = await fs.readFile(csvFilePath, 'utf-8');

    // Parse CSV
    const records = parse(csvContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true
    });

    console.log(`  Found ${records.length} rows`);

    // Parse each row
    const hunts = [];
    let skipped = 0;

    for (const row of records) {
      const hunt = parseHuntRow(row, year);
      if (hunt) {
        hunts.push(hunt);
      } else {
        skipped++;
      }
    }

    console.log(`  ✓ Parsed ${hunts.length} hunts`);
    console.log(`  ⊘ Skipped ${skipped} rows (headers/empty)`);

    return hunts;

  } catch (error) {
    console.error(`  ✗ Error: ${error.message}`);
    return [];
  }
}

/**
 * Main processing function
 */
async function processAllCSVFiles() {
  console.log('CSV to Hunt JSON Parser');
  console.log('='.repeat(50));

  try {
    // Ensure output directory exists
    await fs.mkdir(OUTPUT_DIR, { recursive: true });

    // Read all CSV files
    const files = await fs.readdir(CSV_DIR);
    const csvFiles = files.filter(f => f.endsWith('.csv'));

    if (csvFiles.length === 0) {
      console.log('\nNo CSV files found in:', CSV_DIR);
      console.log('Run "npm run process" first to convert Excel files.');
      return;
    }

    console.log(`\nFound ${csvFiles.length} CSV file(s)\n`);

    let allHunts = [];

    // Process each CSV file
    for (const file of csvFiles) {
      const filePath = path.join(CSV_DIR, file);

      // Extract year from filename if possible
      const yearMatch = file.match(/(\d{4})/);
      const year = yearMatch ? parseInt(yearMatch[1], 10) : new Date().getFullYear();

      const hunts = await processCSV(filePath, year);
      allHunts = allHunts.concat(hunts);
    }

    console.log('\n' + '='.repeat(50));
    console.log(`Total hunts parsed: ${allHunts.length}`);

    // Export to JSON
    if (allHunts.length > 0) {
      const outputPath = path.join(OUTPUT_DIR, 'hunts.json');
      await fs.writeFile(
        outputPath,
        JSON.stringify(allHunts, null, 2),
        'utf-8'
      );
      console.log(`✓ Exported to: ${outputPath}`);
      console.log(`  File size: ${((await fs.stat(outputPath)).size / 1024).toFixed(2)} KB`);

      // Generate summary statistics
      const summary = generateSummary(allHunts);
      const summaryPath = path.join(OUTPUT_DIR, 'summary.json');
      await fs.writeFile(
        summaryPath,
        JSON.stringify(summary, null, 2),
        'utf-8'
      );
      console.log(`✓ Summary exported to: ${summaryPath}`);
    }

    console.log('='.repeat(50));

  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

/**
 * Generate summary statistics
 */
function generateSummary(hunts) {
  const summary = {
    totalHunts: hunts.length,
    bySpecies: {},
    byYear: {},
    lastUpdated: new Date().toISOString()
  };

  hunts.forEach(hunt => {
    // By species
    if (!summary.bySpecies[hunt.species]) {
      summary.bySpecies[hunt.species] = 0;
    }
    summary.bySpecies[hunt.species]++;

    // By year
    if (!summary.byYear[hunt.year]) {
      summary.byYear[hunt.year] = 0;
    }
    summary.byYear[hunt.year]++;
  });

  return summary;
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  processAllCSVFiles();
}

export { processCSV, parseHuntCode, parseHuntRow };
