import XLSX from 'xlsx';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const excelDir = path.join(__dirname, '../data/raw/excel');
const csvDir = path.join(__dirname, '../data/processed/csv');

const files = await fs.readdir(excelDir);
const excelFiles = files.filter(f => f.endsWith('.xlsx') || f.endsWith('.xls'));

console.log(`Found ${excelFiles.length} Excel files\n`);

await fs.mkdir(csvDir, { recursive: true });

for (const file of excelFiles) {
  console.log(`Converting: ${file}`);
  const filePath = path.join(excelDir, file);
  const basename = path.basename(file, path.extname(file));

  const wb = XLSX.readFile(filePath);

  for (const sheetName of wb.SheetNames) {
    const sheet = wb.Sheets[sheetName];
    const csv = XLSX.utils.sheet_to_csv(sheet);

    const csvFilename = `${basename}_${sheetName.replace(/[^a-zA-Z0-9]/g, '_')}.csv`;
    const csvPath = path.join(csvDir, csvFilename);

    await fs.writeFile(csvPath, csv, 'utf-8');
    console.log(`  ✓ ${csvFilename}`);
  }
}

console.log(`\n✓ All Excel files converted to CSV`);
