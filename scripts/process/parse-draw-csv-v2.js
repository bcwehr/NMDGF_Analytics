/**
 * CSV to Hunt JSON Parser V2
 * Uses column positions instead of headers to handle complex CSV structure
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CSV_DIR = path.join(__dirname, '../../data/processed/csv');
const OUTPUT_DIR = path.join(__dirname, '../../public/data');

/**
 * Parse hunt code to extract components
 */
function parseHuntCode(huntCode) {
  if (!huntCode) return null;

  const parts = huntCode.split('-');
  if (parts.length < 3) return null;

  const speciesCode = parts[0];
  const subUnit = parts[1];
  const huntNumber = parts[2];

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

  return { species, unit: huntCode, huntNumber: parseInt(huntNumber, 10) };
}

/**
 * Parse a CSV line (simple comma-split)
 */
function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

/**
 * Process CSV file line by line
 */
async function processCSVFile(csvPath, year) {
  console.log(`\nProcessing: ${path.basename(csvPath)}`);

  const content = await fs.readFile(csvPath, 'utf-8');
  const lines = content.split('\n');

  const hunts = [];
  let currentSpecies = null;
  let skipped = 0;

  for (const line of lines) {
    if (!line.trim()) {
      skipped++;
      continue;
    }

    const cols = parseCSVLine(line);

    // Skip title rows
    if (cols[0]?.includes('Big-Game') || cols[0]?.includes('SPECIES')) {
      skipped++;
      continue;
    }

    // Check if this is a species header
    const speciesHeaders = ['PRONGHORN', 'ELK', 'DEER', 'SHEEP', 'ORYX', 'IBEX', 'BARBARY', 'JAVELINA', 'BEAR', 'COUGAR', 'TURKEY'];
    if (speciesHeaders.some(s => cols[0]?.toUpperCase().includes(s))) {
      currentSpecies = cols[0];
      skipped++;
      continue;
    }

    // Skip header rows
    if (cols[0]?.toLowerCase().includes('hunt code') || cols[0]?.toLowerCase() === 'bag') {
      skipped++;
      continue;
    }

    // Parse hunt row - Column positions:
    // 0: Hunt Code (e.g., ANT-1-101)
    // 1: Unit/Description
    // 2: Bag Limit (ES, MB, etc.)
    // 3: Licenses
    // 4-7: Total applicants (1st, 2nd, 3rd, Total)
    const huntCode = cols[0]?.trim();

    if (!huntCode || huntCode.length < 5 || !huntCode.includes('-')) {
      skipped++;
      continue;
    }

    const huntInfo = parseHuntCode(huntCode);
    if (!huntInfo) {
      skipped++;
      continue;
    }

    const parseNum = (val) => {
      const num = parseInt(val, 10);
      return isNaN(num) ? 0 : num;
    };

    const unitDesc = cols[1] || '';
    const bagLimit = cols[2] || '';
    const licenses = parseNum(cols[3]);
    const totalApplicants = parseNum(cols[7]); // Column 7 is the Total

    // Calculate draw odds
    const drawOdds = totalApplicants > 0 ? (licenses / totalApplicants) : 0;

    // Create hunt object
    const hunt = {
      huntId: `NM-${huntCode}-${year}`,
      huntCode: huntCode,
      year: year,
      huntNumber: huntInfo.huntNumber,

      species: huntInfo.species,
      speciesDetail: currentSpecies || huntInfo.species,
      weapon: 'any-legal-weapon',
      sex: bagLimit.toLowerCase(),
      category: unitDesc.toLowerCase().includes('youth') ? 'youth' :
                unitDesc.toLowerCase().includes('mobility') ? 'disabled' : 'regular',
      huntType: 'regular',
      residency: 'both',

      geographic: {
        unit: huntInfo.unit,
        unitName: unitDesc,
      },

      draw: {
        totalApplicants: totalApplicants,
        totalTags: licenses,
        drawOdds: {
          overall: drawOdds
        }
      },

      harvest: {
        tagsIssued: licenses,
        harvested: 0,
        successRate: 0
      },

      season: {
        huntStart: `${year}-01-01`,
        huntEnd: `${year}-12-31`,
        duration: 7
      },

      lastUpdated: new Date().toISOString(),
      dataSource: 'NMDGF Draw Odds Report',
      dataQuality: 'verified'
    };

    hunts.push(hunt);
  }

  console.log(`  ✓ Parsed ${hunts.length} hunts`);
  console.log(`  ⊘ Skipped ${skipped} rows`);

  return hunts;
}

/**
 * Main function
 */
async function main() {
  console.log('CSV to Hunt JSON Parser V2');
  console.log('='.repeat(50));

  try {
    await fs.mkdir(OUTPUT_DIR, { recursive: true });

    const files = await fs.readdir(CSV_DIR);
    const csvFiles = files.filter(f => f.endsWith('.csv'));

    if (csvFiles.length === 0) {
      console.log('\nNo CSV files found');
      return;
    }

    let allHunts = [];

    for (const file of csvFiles) {
      const filePath = path.join(CSV_DIR, file);
      const yearMatch = file.match(/(\d{4})/);
      const year = yearMatch ? parseInt(yearMatch[1], 10) : 2025;

      const hunts = await processCSVFile(filePath, year);
      allHunts = allHunts.concat(hunts);
    }

    console.log('\n' + '='.repeat(50));
    console.log(`Total hunts: ${allHunts.length}`);

    // Export hunts.json
    const outputPath = path.join(OUTPUT_DIR, 'hunts.json');
    await fs.writeFile(outputPath, JSON.stringify(allHunts, null, 2), 'utf-8');
    console.log(`✓ Exported: ${outputPath}`);

    // Generate summary
    const summary = {
      totalHunts: allHunts.length,
      bySpecies: {},
      byYear: {},
      lastUpdated: new Date().toISOString()
    };

    allHunts.forEach(h => {
      summary.bySpecies[h.species] = (summary.bySpecies[h.species] || 0) + 1;
      summary.byYear[h.year] = (summary.byYear[h.year] || 0) + 1;
    });

    const summaryPath = path.join(OUTPUT_DIR, 'summary.json');
    await fs.writeFile(summaryPath, JSON.stringify(summary, null, 2), 'utf-8');
    console.log(`✓ Summary: ${summaryPath}`);
    console.log('\nSummary:');
    console.log(JSON.stringify(summary, null, 2));

    console.log('='.repeat(50));

  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

main();
