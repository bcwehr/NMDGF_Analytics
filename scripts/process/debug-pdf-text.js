/**
 * Debug script to view raw PDF text
 */
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const PDFParser = require('pdf2json');

const pdfPath = process.argv[2];
if (!pdfPath) {
  console.log('Usage: node debug-pdf-text.js <pdf-file>');
  process.exit(1);
}

const pdfParser = new PDFParser();

pdfParser.on('pdfParser_dataError', (errData) => {
  console.error('Error:', errData.parserError);
});

pdfParser.on('pdfParser_dataReady', (pdfData) => {
  let allText = '';
  pdfData.Pages.forEach((page, idx) => {
    console.log(`\n========== PAGE ${idx + 1} ==========`);
    page.Texts.forEach(text => {
      const decoded = decodeURIComponent(text.R[0].T);
      allText += decoded + ' ';
      process.stdout.write(decoded + ' ');
    });
  });
  console.log('\n\n========== FULL TEXT ==========');
  console.log(allText);
});

pdfParser.loadPDF(pdfPath);
