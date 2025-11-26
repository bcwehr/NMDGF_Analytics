/**
 * Merge Draw Odds and Harvest Data
 * Combines draw statistics from CSV with harvest statistics from PDFs
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DRAW_DATA_PATH = path.join(__dirname, '../../public/data/hunts.json');
const HARVEST_DATA_PATH = path.join(__dirname, '../../data/processed/json/harvest-data.json');
const OUTPUT_PATH = path.join(__dirname, '../../public/data/hunts.json');
const BACKUP_PATH = path.join(__dirname, '../../public/data/hunts.backup.json');

/**
 * Normalize hunt code for matching
 */
function normalizeHuntCode(code) {
  return code.toUpperCase().trim();
}

/**
 * Map species code to species type
 */
function mapSpecies(code) {
  const speciesMap = {
    'ANT': 'pronghorn',
    'ELK': 'elk',
    'DEER': 'mule-deer',
    'MD': 'mule-deer',
    'WT': 'whitetail-deer',
    'SHEEP': 'bighorn-sheep',
    'BHS': 'bighorn-sheep',
    'ORYX': 'oryx',
    'ORX': 'oryx',
    'IBEX': 'ibex',
    'IBX': 'ibex',
    'BARBARY': 'barbary-sheep',
    'BBY': 'barbary-sheep',
    'JAVELINA': 'javelina',
    'JAV': 'javelina'
  };

  return speciesMap[code.toUpperCase()] || code.toLowerCase();
}

/**
 * Create a hunt from harvest data only
 */
function createHuntFromHarvest(harvestRecord) {
  // Parse hunt code to extract unit
  const parts = harvestRecord.huntCode.split('-');
  const speciesCode = parts[0];
  const unit = parts[1];
  const huntNum = parts[2];

  const species = mapSpecies(harvestRecord.species);

  return {
    huntId: `NM-${harvestRecord.huntCode}-${harvestRecord.year}`,
    huntCode: harvestRecord.huntCode,
    year: harvestRecord.year,
    huntNumber: parseInt(huntNum, 10),

    species: species,
    speciesDetail: speciesCode,
    weapon: harvestRecord.weapon,
    sex: harvestRecord.sex,
    category: 'regular',
    huntType: 'regular',
    residency: 'both',

    geographic: {
      unit: harvestRecord.huntCode,
      unitName: `Unit ${unit}`
    },

    draw: {
      totalApplicants: 0,
      totalTags: harvestRecord.licenses || 0,
      drawOdds: {
        overall: 0
      }
    },

    harvest: {
      tagsIssued: harvestRecord.licenses || 0,
      harvested: harvestRecord.totalHarvest || 0,
      successRate: harvestRecord.successRate || 0,
      hunterSatisfaction: harvestRecord.satisfaction || 0,
      daysHunted: harvestRecord.daysHunted || 0
    },

    season: {
      huntStart: `${harvestRecord.year}-01-01`,
      huntEnd: `${harvestRecord.year}-12-31`,
      duration: 7,
      seasonName: harvestRecord.dates || ''
    },

    lastUpdated: new Date().toISOString(),
    dataSource: 'NMDGF Harvest Report',
    dataQuality: 'verified'
  };
}

/**
 * Merge harvest data into draw hunt
 */
function mergeHarvestIntoHunt(hunt, harvestRecord) {
  return {
    ...hunt,
    harvest: {
      tagsIssued: harvestRecord.licenses || hunt.draw.totalTags,
      harvested: harvestRecord.totalHarvest || 0,
      successRate: harvestRecord.successRate || 0,
      hunterSatisfaction: harvestRecord.satisfaction,
      daysHunted: harvestRecord.daysHunted
    },
    season: {
      ...hunt.season,
      seasonName: harvestRecord.dates || hunt.season.seasonName
    },
    weapon: harvestRecord.weapon || hunt.weapon,
    lastUpdated: new Date().toISOString(),
    dataSource: 'NMDGF Draw Odds + Harvest Report'
  };
}

/**
 * Main merge function
 */
async function mergeData() {
  console.log('Hunt Data Merger');
  console.log('='.repeat(60));

  try {
    // Read both datasets
    console.log('\nReading data files...');
    const drawData = JSON.parse(await fs.readFile(DRAW_DATA_PATH, 'utf-8'));
    const harvestData = JSON.parse(await fs.readFile(HARVEST_DATA_PATH, 'utf-8'));

    console.log(`  Draw data: ${drawData.length} hunts`);
    console.log(`  Harvest data: ${harvestData.length} records`);

    // Backup existing draw data
    console.log('\nCreating backup...');
    await fs.writeFile(BACKUP_PATH, JSON.stringify(drawData, null, 2), 'utf-8');
    console.log(`  ✓ Backup saved: ${BACKUP_PATH}`);

    // Create index of harvest data by hunt code + year for fast lookup
    const harvestIndex = new Map();
    harvestData.forEach(record => {
      const key = `${normalizeHuntCode(record.huntCode)}-${record.year}`;
      if (!harvestIndex.has(key)) {
        harvestIndex.set(key, []);
      }
      harvestIndex.get(key).push(record);
    });

    console.log(`\nIndexed ${harvestIndex.size} unique hunt-year combinations`);

    // Merge datasets
    console.log('\nMerging data...');
    const mergedHunts = [];
    const usedHarvestKeys = new Set();
    let mergeCount = 0;
    let drawOnlyCount = 0;

    // Process draw data and merge where possible
    for (const hunt of drawData) {
      const key = `${normalizeHuntCode(hunt.huntCode)}-${hunt.year}`;
      const harvestRecords = harvestIndex.get(key);

      if (harvestRecords && harvestRecords.length > 0) {
        // Merge with first matching harvest record
        const merged = mergeHarvestIntoHunt(hunt, harvestRecords[0]);
        mergedHunts.push(merged);
        usedHarvestKeys.add(key);
        mergeCount++;
      } else {
        // Keep draw-only hunt
        mergedHunts.push(hunt);
        drawOnlyCount++;
      }
    }

    // Add harvest-only records (not in draw data)
    let harvestOnlyCount = 0;
    harvestData.forEach(record => {
      const key = `${normalizeHuntCode(record.huntCode)}-${record.year}`;
      if (!usedHarvestKeys.has(key)) {
        const hunt = createHuntFromHarvest(record);
        mergedHunts.push(hunt);
        harvestOnlyCount++;
        usedHarvestKeys.add(key);
      }
    });

    // Sort by year (desc) then species then hunt code
    mergedHunts.sort((a, b) => {
      if (b.year !== a.year) return b.year - a.year;
      if (a.species !== b.species) return a.species.localeCompare(b.species);
      return a.huntCode.localeCompare(b.huntCode);
    });

    // Save merged data
    console.log('\nSaving merged data...');
    await fs.writeFile(OUTPUT_PATH, JSON.stringify(mergedHunts, null, 2), 'utf-8');
    console.log(`  ✓ Saved: ${OUTPUT_PATH}`);

    // Generate summary
    const summary = {
      totalHunts: mergedHunts.length,
      mergedHunts: mergeCount,
      drawOnlyHunts: drawOnlyCount,
      harvestOnlyHunts: harvestOnlyCount,
      byYear: {},
      bySpecies: {},
      lastUpdated: new Date().toISOString()
    };

    mergedHunts.forEach(h => {
      summary.byYear[h.year] = (summary.byYear[h.year] || 0) + 1;
      summary.bySpecies[h.species] = (summary.bySpecies[h.species] || 0) + 1;
    });

    const summaryPath = path.join(__dirname, '../../public/data/summary.json');
    await fs.writeFile(summaryPath, JSON.stringify(summary, null, 2), 'utf-8');

    // Print summary
    console.log('\n' + '='.repeat(60));
    console.log('MERGE SUMMARY');
    console.log('='.repeat(60));
    console.log(`Total hunts: ${summary.totalHunts}`);
    console.log(`  - Merged (draw + harvest): ${mergeCount}`);
    console.log(`  - Draw only: ${drawOnlyCount}`);
    console.log(`  - Harvest only: ${harvestOnlyCount}`);
    console.log('\nBy Year:');
    Object.entries(summary.byYear)
      .sort(([a], [b]) => b - a)
      .forEach(([year, count]) => {
        console.log(`  ${year}: ${count} hunts`);
      });
    console.log('\nBy Species:');
    Object.entries(summary.bySpecies)
      .sort(([, a], [, b]) => b - a)
      .forEach(([species, count]) => {
        console.log(`  ${species}: ${count} hunts`);
      });
    console.log('='.repeat(60));

  } catch (error) {
    console.error('\n✗ Error:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

// Run if called directly
const isMainModule = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMainModule) {
  mergeData().catch(err => {
    console.error('Unhandled error:', err);
    process.exit(1);
  });
}

export { mergeData };
