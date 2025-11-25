# New Mexico Hunt Selection Web Application
## Project Outline & Implementation Guide

---

## 1. Project Overview

### Goal
Build a web application that helps hunters identify their top 3 hunt choices in New Mexico by analyzing historical draw and harvest data with intelligent filtering and statistical analysis.

### Core Features
- Archive and process historical NMDGF draw and harvest data
- Calculate and display draw odds and harvest success rates
- Intelligent hunt recommendation based on user preferences
- Interactive filtering system for hunt selection
- Top 3 hunt recommendations with statistical justification

---

## 2. Design Variables (Hunt Data Schema)

### 2.1 Core Hunt Identifiers
- **Hunt Code** (e.g., "NM-E-101-1-R")
  - State code
  - Species code
  - Unit number
  - Hunt number
  - Weapon code
- **Year** - Application year
- **Season** - Hunt season/period

### 2.2 Geographic Variables
- **Game Management Unit (GMU)** - Unit number (e.g., 2A, 16A, 51)
- **Unit Name** - Descriptive name
- **Region** - Geographic region grouping
- **Public Land %** - Percentage of public land in unit
- **Terrain Type** - Mountain, desert, plains, mixed

### 2.3 Species & Game Type
- **Species**
  - Elk (Rocky Mountain, Roosevelt)
  - Mule Deer
  - White-tailed Deer
  - Pronghorn Antelope
  - Bighorn Sheep
  - Oryx
  - Ibex
  - Barbary Sheep
  - Javelina
  - Bear
  - Cougar
  - Turkey
- **Sex** - Bull/Cow, Buck/Doe, Any, Either
- **Trophy Category** - Trophy, Management, Youth, etc.

### 2.4 Weapon & Method
- **Weapon Type**
  - Rifle
  - Archery (Bow)
  - Muzzleloader
  - Any Legal Weapon
- **Hunt Type**
  - Regular Draw
  - Landowner
  - Youth
  - Disabled
  - Quality
  - High Fence

### 2.5 Draw Statistics
- **Total Applicants** - Number of applicants
- **Adult Applicants** - Adult-only applicants
- **Youth Applicants** - Youth applicants
- **Total Tags Available** - Number of permits
- **Tags Drawn** - Actual tags issued
- **Point Requirements**
  - Minimum points to draw (100% odds)
  - Average points of successful applicants
  - Random pool percentage
  - Preference point pool percentage

### 2.6 Harvest Statistics
- **Tags Returned** - Hunters who reported
- **Harvest Success Rate** - Percentage who harvested
- **Animals Harvested** - Total harvest count
- **Days Hunted Average** - Average days per hunter
- **Hunter Satisfaction** - If available

### 2.7 Trophy Quality (if available)
- **Average Score** - B&C or P&Y score
- **Median Score**
- **Top Score**
- **Score Distribution** - Ranges (e.g., 300-320, 320-340)
- **Age Class Data** - Average age of harvest

### 2.8 Additional Metadata
- **Draw Date** - When draw occurs
- **Hunt Start Date**
- **Hunt End Date**
- **Hunt Duration** - Days
- **Residency** - Resident/Non-resident/Both
- **License Fee** - Cost of tag
- **Application Fee** - Cost to apply
- **Notes** - Special restrictions or conditions

---

## 3. Data Architecture

### 3.1 Raw Data Sources (Input)
```
/data/raw/
├── pdfs/                    # PDF reports from NMDGF
│   ├── draw_reports/
│   │   ├── 2023_elk_draw.pdf
│   │   ├── 2023_deer_draw.pdf
│   │   └── ...
│   └── harvest_reports/
│       ├── 2023_elk_harvest.pdf
│       └── ...
├── csv/                     # CSV files
│   ├── draw_data_2020-2023.csv
│   └── harvest_data_2020-2023.csv
└── scraped/                 # Web-scraped data
    └── unit_info.json
```

### 3.2 Processed Data (Output)
```
/public/data/
├── hunts.json              # Master hunt database
├── units.json              # GMU information
├── species.json            # Species metadata
└── stats/
    ├── draw_odds_by_year.json
    ├── harvest_trends.json
    └── point_creep.json
```

### 3.3 Data Schema Example

```json
{
  "huntId": "NM-ELK-051-1-R-2023",
  "year": 2023,
  "species": "elk",
  "speciesDetail": "Rocky Mountain Elk",
  "unit": "51",
  "unitName": "Gila",
  "huntCode": "051-1-R",
  "weapon": "rifle",
  "sex": "bull",
  "category": "trophy",
  "residency": "both",
  "draw": {
    "totalApplicants": 3450,
    "totalTags": 15,
    "adultApplicants": 3200,
    "youthApplicants": 250,
    "randomTags": 3,
    "pointTags": 12,
    "minPointsToDraw": 12,
    "avgPointsSuccessful": 14.2,
    "drawOdds": {
      "overall": 0.43,
      "random": 0.09,
      "maxPoints": 8.0
    }
  },
  "harvest": {
    "tagsIssued": 15,
    "tagsReturned": 14,
    "harvested": 11,
    "successRate": 78.6,
    "daysHunted": 4.2
  },
  "trophy": {
    "avgScore": 345,
    "medianScore": 338,
    "topScore": 389,
    "scoreBuckets": {
      "300-320": 2,
      "320-340": 5,
      "340-360": 3,
      "360+": 1
    }
  },
  "season": {
    "drawDate": "2023-04-15",
    "huntStart": "2023-09-01",
    "huntEnd": "2023-09-07",
    "duration": 7
  },
  "fees": {
    "application": 7,
    "residentTag": 80,
    "nonresidentTag": 625
  },
  "notes": "First rifle season, high country units"
}
```

---

## 4. Data Processing Pipeline

### Phase 1: Data Collection
1. **Gather source files**
   - Download NMDGF draw reports (PDFs)
   - Download harvest reports (PDFs)
   - Identify CSV sources if available
   - Document web scraping targets

2. **Organize raw data**
   - Create directory structure
   - Name files consistently
   - Document data sources and dates

### Phase 2: Data Extraction
1. **PDF Processing**
   - Use PDF parsing library (pdf-parse, pdfjs-dist, or tabula-js)
   - Extract tables from draw reports
   - Extract tables from harvest reports
   - Handle multiple page formats

2. **CSV Processing**
   - Parse CSV files
   - Standardize column names
   - Handle missing values

3. **Web Scraping** (if needed)
   - Scrape unit descriptions
   - Scrape current regulations
   - Respect robots.txt and rate limits

### Phase 3: Data Cleaning & Normalization
1. **Standardization**
   - Normalize hunt codes
   - Standardize species names
   - Consistent weapon type naming
   - Clean unit numbers

2. **Validation**
   - Check for missing required fields
   - Validate numeric ranges
   - Flag suspicious data
   - Cross-reference draw vs harvest data

3. **Enrichment**
   - Calculate derived metrics (draw odds, success rates)
   - Add multi-year averages
   - Calculate trends
   - Generate rankings

### Phase 4: Data Aggregation
1. **Combine sources**
   - Merge draw and harvest data by hunt code
   - Join multi-year data
   - Create master hunt database

2. **Generate analytics**
   - Calculate point creep trends
   - Compute success rate trends
   - Generate unit summaries
   - Create species-level statistics

### Phase 5: Export for App
1. **Create static JSON files**
   - Export master hunts.json
   - Create indexed lookups
   - Generate summary statistics files
   - Optimize file sizes

2. **Version control**
   - Tag data versions
   - Document data updates
   - Changelog for data releases

---

## 5. Application Architecture

### 5.1 Technology Stack
- **Frontend Framework**: React 18+
- **Build Tool**: Vite
- **Language**: TypeScript
- **Styling**: TailwindCSS or CSS Modules
- **State Management**: React Context + useReducer (or Zustand for complexity)
- **Data Fetching**: Static JSON imports
- **Charts/Visualizations**: Recharts or Chart.js
- **UI Components**: shadcn/ui or custom components
- **Routing**: React Router (if multi-page)

### 5.2 Application Structure
```
nm-hunt-app/
├── .claude/                 # Claude configuration
├── src/
│   ├── components/          # React components
│   │   ├── filters/
│   │   │   ├── SpeciesFilter.tsx
│   │   │   ├── WeaponFilter.tsx
│   │   │   ├── UnitFilter.tsx
│   │   │   └── DrawOddsFilter.tsx
│   │   ├── hunt/
│   │   │   ├── HuntCard.tsx
│   │   │   ├── HuntDetails.tsx
│   │   │   └── HuntStats.tsx
│   │   ├── recommendations/
│   │   │   ├── TopThree.tsx
│   │   │   └── RecommendationCard.tsx
│   │   └── ui/              # Reusable UI components
│   ├── hooks/               # Custom React hooks
│   │   ├── useHuntFilter.ts
│   │   ├── useRecommendations.ts
│   │   └── useStats.ts
│   ├── lib/                 # Utilities and helpers
│   │   ├── huntCalculations.ts
│   │   ├── filterLogic.ts
│   │   └── rankings.ts
│   ├── types/               # TypeScript types
│   │   ├── hunt.ts
│   │   ├── filters.ts
│   │   └── stats.ts
│   ├── data/                # Type-safe data imports
│   │   └── index.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── public/
│   └── data/                # Static JSON data files
│       ├── hunts.json
│       ├── units.json
│       └── stats/
├── scripts/                 # Data processing scripts
│   ├── process-pdfs.ts
│   ├── process-csv.ts
│   ├── merge-data.ts
│   └── generate-json.ts
├── data/                    # Raw data (not in public)
│   └── raw/
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.js
```

### 5.3 Core Features & Components

#### Filter System
- Species selection (multi-select)
- Weapon type (multi-select)
- Unit/region selection
- Draw odds range slider
- Success rate range slider
- Point requirement filter
- Residency toggle
- Date range for seasons

#### Hunt Display
- Sortable hunt table/grid
- Detailed hunt cards
- Statistics visualization
- Historical trends charts
- Comparison view (compare multiple hunts)

#### Recommendation Engine
- Scoring algorithm based on:
  - Draw odds (weighted)
  - Harvest success (weighted)
  - Trophy quality (weighted)
  - User's available points
  - User preferences
- Top 3 display with justification
- "Why this hunt?" explanations

#### Data Visualization
- Draw odds trends over time
- Point creep visualization
- Success rate trends
- Trophy quality distributions
- Unit comparison charts

---

## 6. Step-by-Step Implementation Plan

### PHASE 1: Project Setup & Data Processing Foundation
**Duration: Foundation for everything**

#### Step 1.1: Initialize Project
```bash
# Create Vite + React + TypeScript project
npm create vite@latest nm-hunt-selector -- --template react-ts
cd nm-hunt-selector
npm install

# Install dependencies
npm install -D tailwindcss postcss autoprefixer
npm install recharts react-router-dom zustand
```

#### Step 1.2: Set Up Directory Structure
- Create data processing directories
- Set up public/data folder
- Create TypeScript types folder
- Initialize .claude configuration

#### Step 1.3: Define TypeScript Types
- Create hunt.ts with comprehensive Hunt interface
- Create filters.ts for filter types
- Create stats.ts for analytics types
- Export all types from index.ts

#### Step 1.4: Data Collection
- Document all NMDGF data sources
- Download available PDF reports
- Identify CSV sources
- Create data inventory spreadsheet

---

### PHASE 2: Data Processing Scripts
**Priority: HIGH - Must complete before UI development**

#### Step 2.1: PDF Processing Script
- Install PDF parsing library (`npm install pdf-parse`)
- Create script to extract tables from PDFs
- Handle different PDF formats
- Output intermediate CSV/JSON

#### Step 2.2: CSV Processing Script
- Create CSV parser
- Standardize column names
- Handle missing data
- Validate data types

#### Step 2.3: Data Merger Script
- Combine draw and harvest data
- Match by hunt code and year
- Handle mismatches
- Generate warnings for missing data

#### Step 2.4: Analytics Generator
- Calculate draw odds
- Calculate success rates
- Generate multi-year averages
- Calculate trends and rankings

#### Step 2.5: JSON Exporter
- Export hunts.json
- Create indexed lookup files
- Generate summary statistics
- Optimize file sizes
- Validate output JSON

---

### PHASE 3: Core Application Development
**After data processing is working**

#### Step 3.1: Basic App Shell
- Set up routing (if needed)
- Create main layout
- Add navigation
- Set up global state management

#### Step 3.2: Data Loading Layer
- Create data fetching utilities
- Load and parse JSON files
- Set up data context
- Add loading states

#### Step 3.3: Hunt Display Components
- Create HuntCard component
- Build HuntList component
- Add sorting functionality
- Implement pagination

#### Step 3.4: Filter Components
- Build filter sidebar/panel
- Create individual filter components
- Wire up filter state
- Implement filter logic

#### Step 3.5: Statistics Display
- Create stats cards
- Add basic charts
- Show aggregated statistics
- Display trends

---

### PHASE 4: Recommendation Engine
**After basic filtering works**

#### Step 4.1: Recommendation Algorithm
- Design scoring formula
- Implement ranking logic
- Add weighting system
- Handle edge cases

#### Step 4.2: Top 3 Display
- Create TopThree component
- Show recommendation cards
- Add "why" explanations
- Include statistics justification

#### Step 4.3: User Preference System
- Add preference inputs
- Store user preferences (localStorage)
- Adjust recommendations based on preferences
- Allow preference editing

---

### PHASE 5: Advanced Features
**Nice-to-have features**

#### Step 5.1: Advanced Visualizations
- Multi-year trend charts
- Point creep visualization
- Unit comparison tools
- Success rate heatmaps

#### Step 5.2: Hunt Comparison
- Side-by-side hunt comparison
- Comparison table view
- Highlight differences
- Export comparison

#### Step 5.3: Search & Discovery
- Full-text hunt search
- Smart suggestions
- Recently viewed
- Saved hunts (localStorage)

---

### PHASE 6: Polish & Deployment
**Final touches**

#### Step 6.1: UI/UX Polish
- Responsive design
- Mobile optimization
- Accessibility improvements
- Loading states and skeletons

#### Step 6.2: Performance Optimization
- Code splitting
- Lazy loading
- JSON optimization
- Caching strategy

#### Step 6.3: Testing
- Unit tests for calculations
- Integration tests
- E2E tests (optional)
- Data validation tests

#### Step 6.4: Documentation
- User guide
- Data source documentation
- Development documentation
- API documentation (if applicable)

#### Step 6.5: Deployment
- Build production bundle
- Deploy to hosting (Vercel, Netlify, GitHub Pages)
- Set up CI/CD
- Configure domain

---

## 7. Data Processing Workflow (Detailed)

### Recommended Approach

#### Option A: Node.js/TypeScript Scripts (Recommended)
**Best for: Full control, type safety, integration with app**

```typescript
// scripts/process-pdfs.ts
import pdf from 'pdf-parse';
import fs from 'fs/promises';

async function processPDF(filepath: string) {
  const dataBuffer = await fs.readFile(filepath);
  const data = await pdf(dataBuffer);
  // Parse tables from text
  return extractTables(data.text);
}
```

#### Option B: Python Scripts
**Best for: Complex PDF parsing, data science libraries**

```python
# scripts/process_pdfs.py
import tabula
import pandas as pd

def process_draw_report(pdf_path):
    # Extract tables
    tables = tabula.read_pdf(pdf_path, pages='all')
    # Process and clean
    df = process_tables(tables)
    return df
```

### Data Processing Best Practices

1. **Version Control for Data**
   - Git LFS for large files
   - Tag data versions
   - Keep raw data immutable

2. **Validation**
   - JSON Schema validation
   - Range checks
   - Referential integrity

3. **Error Handling**
   - Log all errors
   - Create error reports
   - Manual review process

4. **Incremental Updates**
   - Only process new data
   - Merge with existing
   - Maintain history

---

## 8. Recommendation Algorithm Design

### Scoring Formula (Initial)

```typescript
function calculateHuntScore(hunt: Hunt, userPreferences: UserPrefs): number {
  // Weights (should sum to 1.0)
  const DRAW_ODDS_WEIGHT = 0.4;
  const SUCCESS_RATE_WEIGHT = 0.3;
  const TROPHY_QUALITY_WEIGHT = 0.2;
  const POINT_EFFICIENCY_WEIGHT = 0.1;

  // Normalize each metric to 0-100 scale
  const drawScore = hunt.draw.drawOdds.overall * 100;
  const successScore = hunt.harvest.successRate;
  const trophyScore = normalizeTrophyScore(hunt.trophy?.avgScore);
  const pointScore = calculatePointEfficiency(hunt, userPreferences.availablePoints);

  // Calculate weighted score
  const totalScore =
    (drawScore * DRAW_ODDS_WEIGHT) +
    (successScore * SUCCESS_RATE_WEIGHT) +
    (trophyScore * TROPHY_QUALITY_WEIGHT) +
    (pointScore * POINT_EFFICIENCY_WEIGHT);

  return totalScore;
}
```

### User Preference Factors
- Available preference points
- Weapon preference priority
- Trophy vs. opportunity
- Distance willing to travel
- Preferred hunt dates
- Budget constraints

---

## 9. Future Enhancements

### V2 Features
- User accounts and saved preferences
- Email notifications for draw results
- Application deadline reminders
- Social features (hunt reviews, tips)
- Weather data integration
- Unit access information (land ownership maps)

### V3 Features
- Mobile app (React Native)
- Offline mode
- AI-powered hunt suggestions
- Integration with GPS/mapping
- Harvest reporting integration

---

## 10. Questions to Answer Before Starting

### Data Questions
1. Which years of data are available and accessible?
2. Are PDFs text-based or scanned images (OCR needed)?
3. Is trophy score data available in reports?
4. Do we have access to point holder distribution data?

### Feature Questions
5. Should we include both resident and non-resident data?
6. Do we want to include youth/disabled hunt data?
7. Should we show private land (landowner) hunts?
8. What's the primary user persona (new hunter vs. experienced)?

### Technical Questions
9. Do you need offline functionality?
10. Should we support mobile from day 1?
11. Do you want user accounts eventually?
12. Analytics/tracking needed?

---

## 11. Success Metrics

### MVP Success Criteria
- [ ] All historical data successfully processed and validated
- [ ] Filter system works for all major variables
- [ ] Top 3 recommendations generated for any filter combination
- [ ] Responsive design works on desktop and mobile
- [ ] Load time < 3 seconds on average connection

### Long-term Success
- User engagement metrics
- Recommendation accuracy (user feedback)
- Data freshness (annual updates)
- Community adoption

---

## Next Immediate Steps

1. **Data Audit**: Identify and catalog all available data sources
2. **Sample Processing**: Process one year of data end-to-end as proof of concept
3. **Initialize Project**: Set up Vite + React + TypeScript
4. **Create Types**: Define comprehensive TypeScript interfaces
5. **Build First Script**: Create PDF processor for one report type
6. **Validate Output**: Manually verify processed data accuracy

---

## Notes & Considerations

- **Data Accuracy**: This app provides statistical insights but cannot guarantee draw success
- **Legal Disclaimer**: Include disclaimer about official NMDGF regulations
- **Update Frequency**: Plan for annual data updates post-draw and post-season
- **Performance**: With thousands of hunts, implement virtual scrolling for large lists
- **Accessibility**: Ensure WCAG 2.1 AA compliance for filters and data display
