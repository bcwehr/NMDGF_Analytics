# New Mexico Hunt Selector

A data-driven web application to help hunters identify their top 3 hunt choices in New Mexico by analyzing historical draw and harvest data from the New Mexico Department of Game and Fish (NMDGF).

## Overview

This application processes years of historical hunting data to provide insights on:
- Draw odds and success rates
- Harvest statistics and trophy quality
- Point requirements and competition levels
- Intelligent hunt recommendations based on user preferences

## Technology Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: CSS Modules (TailwindCSS planned)
- **Data Storage**: Static JSON files (pre-processed)

## Project Structure

```
nm-hunt-selector/
├── .claude/                 # Claude Code configuration
├── src/                     # React application source
│   ├── components/          # UI components
│   │   ├── filters/         # Filter components
│   │   ├── hunt/            # Hunt display components
│   │   ├── recommendations/ # Recommendation components
│   │   └── ui/              # Reusable UI components
│   ├── hooks/               # Custom React hooks
│   ├── lib/                 # Utilities and business logic
│   ├── types/               # TypeScript type definitions
│   └── data/                # Data loading utilities
├── public/data/             # Static JSON data files
├── scripts/                 # Data processing scripts
├── data/raw/                # Raw source data (gitignored)
├── PROJECT_OUTLINE.md       # Detailed project plan
└── DESIGN_VARIABLES.md      # Complete data variable reference
```

## Getting Started

### Prerequisites
- Node.js 20.11.1 or higher
- npm 10.x or higher

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd NMDGF_Analytics
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser to `http://localhost:3000`

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Development Phases

### Phase 1: Data Processing (Current Priority)
- Collect NMDGF draw and harvest reports
- Build PDF and CSV processing scripts
- Clean and normalize data
- Export to JSON format

### Phase 2: Core Application
- Implement hunt display components
- Build filtering system
- Create data visualization charts

### Phase 3: Recommendation Engine
- Develop scoring algorithm
- Implement top 3 recommendations
- Add user preference system

### Phase 4: Polish & Deploy
- UI/UX improvements
- Performance optimization
- Deploy to production

## Documentation

- **[PROJECT_OUTLINE.md](./PROJECT_OUTLINE.md)** - Comprehensive project plan with implementation steps
- **[DESIGN_VARIABLES.md](./DESIGN_VARIABLES.md)** - Complete reference of all hunt data variables
- **[.claude/claude_project.md](./.claude/claude_project.md)** - Claude Code project context

## Data Sources

All hunting data is sourced from official New Mexico Department of Game and Fish reports:
- Annual draw statistics reports
- Harvest success reports
- Public hunt information

## License

Private project - All rights reserved

## Contributing

This is a personal project. For questions or suggestions, please open an issue.

---

**Note**: This application provides statistical insights based on historical data. Always consult official NMDGF regulations and current draw information before applying for hunts.
