# NMDGF Data Inventory & Gap Analysis

## Current Data Status

### ✅ What We Have

#### Draw Odds Data (Excel)
| Year | Status | File | Hunts | Species |
|------|--------|------|-------|---------|
| 2025 | ✅ **Processed** | 2025CompleteReport.xlsx | 574 | Pronghorn, Deer, Oryx, Sheep, Ibex, Javelina |

#### Harvest Reports (PDF)
| Year | Species | Status | File | Size |
|------|---------|--------|------|------|
| 2024-2025 | Deer | ✅ **Downloaded** | 2024-2025 deer harvest report.pdf | 330KB |
| 2024-2025 | Oryx | ✅ **Downloaded** | 2024-2025 oryx harvest report.pdf | 22KB |
| 2024-2025 | Pronghorn | ✅ **Downloaded** | 2024-2025 pronghorn harvest report.pdf | 228KB |

---

## ❌ What We Need

### Priority 1: Draw Odds Data (Excel) - Historical Years

These are the URLs you provided earlier:

| Year | URL | Priority | Notes |
|------|-----|----------|-------|
| 2024 | https://wildlife.dgf.nm.gov/download/2024-drawing-odds-complete-report/?wpdmdl=48997 | 🔥 **HIGH** | Most recent complete year |
| 2023 | https://wildlife.dgf.nm.gov/download/2023-big-game-draw-odds-complete-report/?wpdmdl=48734 | 🔥 **HIGH** | Build 3-year trend |
| 2022 | *Need to find* | Medium | |
| 2021 | *Need to find* | Medium | |
| 2020 | *Need to find* | Low | Historical data |

**Action**: Download 2024 and 2023 Excel files first.

---

### Priority 2: Harvest Reports (PDF) - Missing Species

#### Critical Missing Species for 2024-2025:
| Species | Priority | Notes |
|---------|----------|-------|
| **Elk** | 🔥 **CRITICAL** | Most popular big game hunt in NM |
| Bear | Medium | |
| Turkey | Low | Separate season |
| Cougar | Low | |
| Barbary Sheep | Low | Limited units |
| Bighorn Sheep | Low | Very limited tags |
| Ibex | Low | McGregor Range only |

**Action**: Find and download 2024-2025 Elk harvest report.

---

### Priority 3: Historical Harvest Reports

Need harvest reports for previous years to match with draw odds data:

| Year | Species Needed | Status |
|------|----------------|--------|
| 2023-2024 | All species | ❌ Not downloaded |
| 2022-2023 | All species | ❌ Not downloaded |
| 2021-2022 | All species | ❌ Not downloaded |

---

## Data Processing Status

### Draw Odds
- ✅ 2025: **Processed** (574 hunts in hunts.json)
- ❌ 2024: Need to download → convert → parse
- ❌ 2023: Need to download → convert → parse

### Harvest Data
- ❌ 2024-2025: Downloaded but **not yet parsed** (PDFs need extraction)
- ❌ Earlier years: Not downloaded

---

## Recommended Next Steps

### Step 1: Download More Draw Odds Data (10 minutes)
```bash
cd scripts
npm run download  # Will fetch 2024 and 2023 Excel files
```

### Step 2: Process Historical Draw Odds (5 minutes)
```bash
npm run process   # Convert Excel → CSV → JSON
```
**Expected Output**: ~1,500-2,000 total hunts across 3 years

### Step 3: Build PDF Parser for Harvest Data (30-60 minutes)
Create script to extract tables from harvest PDFs and merge with draw data.

### Step 4: Find Missing Harvest Reports
- Search NMDGF website for 2024-2025 Elk harvest report
- Download historical harvest reports for 2023, 2022, 2021

---

## Data Completeness Goals

### MVP (Minimum Viable Product)
- ✅ 2025 draw odds
- ⚠️  2024-2025 harvest data (have PDFs, need parsing)
- Total: ~574 hunts with partial harvest data

### Version 1.0 (Full Featured)
- 2023-2025 draw odds (3 years)
- 2023-2025 harvest data (3 years, all major species)
- Total: ~1,500-2,000 hunts with:
  - Draw odds
  - Harvest success rates
  - 3-year trend data

### Version 2.0 (Historical Analysis)
- 2020-2025 draw odds (5+ years)
- 2020-2025 harvest data (5+ years)
- Point creep analysis
- Long-term trend visualization

---

## Data Sources Reference

### Draw Odds
- **Main Page**: https://wildlife.dgf.nm.gov/hunting/applications-and-draw-information/how-new-mexico-draw-works/
- **Format**: Excel (.xlsx)
- **Update Frequency**: Annual (after spring draw)

### Harvest Reports
- **Main Page**: https://wildlife.dgf.nm.gov/downloads/harvest/
- **Format**: PDF
- **Update Frequency**: Annual (after hunting seasons end)

---

## Current Gaps Summary

| Data Type | Years Complete | Years Needed | Species Complete | Species Needed |
|-----------|----------------|--------------|------------------|----------------|
| **Draw Odds** | 2025 (1 year) | 2023-2024 (2 years) | All (7 species) | None |
| **Harvest Reports** | None parsed | 2023-2025 (3 years) | 3 species (Deer, Oryx, Pronghorn) | Elk, Bear, Turkey, Others |

---

## Next Immediate Action

**PRIORITY 1**: Download 2024 and 2023 draw odds Excel files

Run this:
```bash
cd scripts
npm run download
```

This will automatically fetch:
- 2024 Complete Draw Odds Report
- 2023 Complete Draw Odds Report

Then process them with:
```bash
npm run process
```

**Expected Result**: hunts.json will grow from 574 hunts → ~1,700+ hunts
