import { processCSV } from './process/parse-draw-csv.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const csvPath = path.join(__dirname, '../data/processed/csv/2025CompleteReport_Applicants_To_Draw__43_.csv');

console.log('Testing CSV parser...');
console.log('CSV path:', csvPath);

const hunts = await processCSV(csvPath, 2025);
console.log(`\nTotal hunts parsed: ${hunts.length}`);

if (hunts.length > 0) {
  console.log('\nFirst hunt example:');
  console.log(JSON.stringify(hunts[0], null, 2));
}
