# New Mexico Hunt Selection App - Claude Project Context

## Project Overview
This is a web application designed to help hunters in New Mexico identify their top 3 hunt choices by analyzing historical draw and harvest data from the New Mexico Department of Game and Fish (NMDGF).

## Technology Stack
- **Frontend**: React 18+ with TypeScript
- **Build Tool**: Vite
- **Styling**: TailwindCSS
- **State Management**: React Context / Zustand
- **Charts**: Recharts
- **Data Storage**: Static JSON files (pre-processed)

## Project Structure
```
NMDGF_Analytics/
├── .claude/                 # Claude configuration
├── src/                     # React application source
│   ├── components/          # UI components
│   ├── hooks/               # Custom React hooks
│   ├── lib/                 # Utilities and business logic
│   ├── types/               # TypeScript type definitions
│   └── data/                # Data loading utilities
├── public/data/             # Static JSON data files
├── scripts/                 # Data processing scripts
├── data/raw/                # Raw source data (PDFs, CSVs)
└── PROJECT_OUTLINE.md       # Detailed project plan
```

## Key Concepts

### Hunt Data Variables
Each hunt in New Mexico is defined by multiple variables:
- **Species**: Elk, deer, antelope, sheep, etc.
- **Unit**: Geographic Game Management Unit (GMU)
- **Weapon**: Rifle, archery, muzzleloader
- **Category**: Trophy, management, either-sex
- **Draw Statistics**: Applicants, tags, draw odds, point requirements
- **Harvest Statistics**: Success rates, days hunted, trophy quality

### Data Processing Pipeline
1. **Collection**: Gather PDFs, CSVs, and scraped data from NMDGF
2. **Extraction**: Parse tables from various formats
3. **Cleaning**: Standardize and validate data
4. **Aggregation**: Merge draw and harvest data, calculate statistics
5. **Export**: Generate optimized JSON files for the web app

### Core Features
1. **Filter System**: Allow users to filter hunts by species, weapon, unit, draw odds, etc.
2. **Hunt Display**: Show hunts with detailed statistics and trends
3. **Recommendation Engine**: Calculate top 3 hunt recommendations based on user preferences and statistical analysis
4. **Visualizations**: Charts showing draw odds trends, point creep, success rates

## Development Priorities
1. **Data Processing** (Phase 1 Priority)
   - Build robust scripts to process mixed-format source data
   - Validate and clean data thoroughly
   - Generate master JSON database

2. **Application Architecture** (Phase 2 Priority)
   - Set up Vite + React + TypeScript project
   - Define comprehensive TypeScript types
   - Create modular component structure

3. **Core Features** (Phase 3)
   - Implement filtering system
   - Build hunt display components
   - Create recommendation algorithm

## Common Tasks

### Working with Data Processing

#### Directory Structure
```
data/
├── raw/
│   ├── excel/           # Raw Excel draw odds files
│   ├── pdf/             # Raw PDF harvest reports
│   └── .gitkeep
└── processed/
    └── csv/             # Converted CSV files

scripts/
├── package.json         # Script dependencies (xlsx, axios, cheerio, csv-parse)
├── download/
│   └── fetch-draw-data.js    # Downloads Excel files from NMDGF
├── process/
│   └── parse-excel.js        # Converts Excel → CSV
└── validate/
    └── check-data.js          # Validates processed data
```

#### Data Processing Workflow
1. **Download**: Run `cd scripts && npm run download` to fetch Excel files
2. **Convert**: Run `npm run process` to convert Excel → CSV
3. **Parse**: Process CSV files into Hunt JSON format
4. **Validate**: Run `npm run validate` to check data quality
5. **Deploy**: Processed JSON files go to `public/data/`

#### Current Data Files
- **Draw Odds**: `2025CompleteReport.xlsx` (252KB) - Contains Pronghorn, Elk, Deer, etc.
- **Harvest Reports**:
  - 2024-2025 Deer (330KB PDF)
  - 2024-2025 Oryx (22KB PDF)
  - 2024-2025 Pronghorn (228KB PDF)

#### CSV Structure (Draw Odds)
Converted CSV contains columns:
- Hunt Code (e.g., ANT-1-101 for Antelope Unit 1)
- Unit/Description
- Bag Limit (ES = either sex, MB = male/buck)
- Licenses available
- Applicant counts (1st, 2nd, 3rd choice) by Resident/Non-Resident/Outfitter
- Draw success percentages

### Adding New Hunt Variables
1. Update TypeScript types in `/src/types/hunt.ts`
2. Update data processing scripts to extract new field
3. Update UI components to display new field
4. Update filters if applicable

### Creating New Components
- Place in appropriate subfolder under `/src/components/`
- Use TypeScript with proper type imports
- Follow existing component patterns
- Keep components focused and composable

## Important Files
- `PROJECT_OUTLINE.md` - Comprehensive project plan and implementation guide
- `src/types/hunt.ts` - Core Hunt data type definition
- `public/data/hunts.json` - Master hunt database (generated)
- `scripts/process-*.ts` - Data processing scripts

## Design Principles
- **Data First**: Accurate, clean data is the foundation
- **Type Safety**: Use TypeScript strictly
- **Performance**: Optimize for large datasets (thousands of hunts)
- **User-Centric**: Make complex data easy to understand
- **Maintainable**: Plan for annual data updates

## Data Sources

### Draw Odds Data (Excel/CSV)
- **Source**: https://wildlife.dgf.nm.gov/hunting/applications-and-draw-information/how-new-mexico-draw-works/
- **Format**: Excel (.xlsx) files with draw statistics
- **Years Available**: 2023, 2024, 2025 (and likely earlier years)
- **Content**:
  - Hunt codes and unit descriptions
  - Application counts by preference (1st, 2nd, 3rd choice)
  - Broken down by Resident, Non-Resident, Outfitter
  - Tags available and draw percentages
  - Organized by species (Pronghorn, Elk, Deer, etc.)

### Harvest Reports (PDF)
- **Source**: https://wildlife.dgf.nm.gov/downloads/harvest/
- **Format**: PDF reports by species and year
- **Content**:
  - Harvest success rates
  - Days hunted
  - Trophy quality statistics
  - Unit-level harvest data
- **Current Files**: 2024-2025 Deer, Oryx, Pronghorn harvest reports

## Future Enhancements
- User accounts and saved preferences
- Email notifications for draw deadlines
- Mobile app version
- Unit maps and access information
- Social features (reviews, tips)

## Notes for Claude
- When working on data processing, reference the data schema in PROJECT_OUTLINE.md section 3.3
- When adding features, follow the phase order in section 6
- Always maintain type safety
- Consider performance with large datasets
- This is a data-heavy application - accuracy is critical
- User is prioritizing data processing and architecture before UI polish
