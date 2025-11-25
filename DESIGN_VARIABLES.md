# Hunt Design Variables - Complete Reference

## Purpose
This document defines all design variables (data fields) that should be tracked for each hunt in the New Mexico hunt selection application. Use this as a reference when building data processing scripts and TypeScript types.

---

## Variable Categories

### 1. Hunt Identification Variables

| Variable | Type | Example | Required | Notes |
|----------|------|---------|----------|-------|
| `huntId` | string | "NM-ELK-051-1-R-2023" | Yes | Unique identifier |
| `huntCode` | string | "051-1-R" | Yes | NMDGF hunt code |
| `year` | number | 2023 | Yes | Application year |
| `species` | string | "elk" | Yes | Normalized species name |
| `speciesDetail` | string | "Rocky Mountain Elk" | No | Full species name |
| `unit` | string | "51" | Yes | Game Management Unit |
| `huntNumber` | number | 1 | Yes | Hunt number within unit |

### 2. Geographic Variables

| Variable | Type | Example | Required | Notes |
|----------|------|---------|----------|-------|
| `unit` | string | "51" | Yes | GMU identifier |
| `unitName` | string | "Gila" | Yes | Common name for unit |
| `region` | string | "Southwest" | No | Geographic grouping |
| `publicLandPercent` | number | 85 | No | % public land access |
| `terrainType` | string | "mountain" | No | Terrain classification |
| `elevation` | object | {min: 5000, max: 10000} | No | Elevation range (feet) |

### 3. Hunt Classification Variables

| Variable | Type | Example | Required | Notes |
|----------|------|---------|----------|-------|
| `weapon` | enum | "rifle" | Yes | rifle, archery, muzzleloader, any |
| `sex` | enum | "bull" | Yes | Species-specific (bull/cow, buck/doe, any) |
| `category` | enum | "trophy" | No | trophy, management, either-sex, youth, quality |
| `huntType` | enum | "regular" | Yes | regular, landowner, youth, disabled, quality |
| `residency` | enum | "both" | Yes | resident, nonresident, both |

### 4. Draw Statistics Variables

| Variable | Type | Example | Required | Notes |
|----------|------|---------|----------|-------|
| `draw.totalApplicants` | number | 3450 | Yes | All applicants |
| `draw.adultApplicants` | number | 3200 | No | Adults only |
| `draw.youthApplicants` | number | 250 | No | Youth only |
| `draw.totalTags` | number | 15 | Yes | Total permits available |
| `draw.randomTags` | number | 3 | No | Tags in random pool |
| `draw.pointTags` | number | 12 | No | Tags in preference point pool |
| `draw.minPointsToDraw` | number | 12 | No | Min points for 100% odds |
| `draw.avgPointsSuccessful` | number | 14.2 | No | Avg points of successful applicants |
| `draw.maxPointsApplied` | number | 20 | No | Highest points in pool |
| `draw.drawOdds.overall` | number | 0.0043 | Yes | Overall draw odds (decimal) |
| `draw.drawOdds.random` | number | 0.0009 | No | Random pool odds |
| `draw.drawOdds.maxPoints` | number | 8.0 | No | Odds with max points |

### 5. Preference Point Variables

| Variable | Type | Example | Required | Notes |
|----------|------|---------|----------|-------|
| `points.required.min` | number | 12 | No | Minimum points to draw |
| `points.required.avg` | number | 14.2 | No | Average successful |
| `points.required.max` | number | 18 | No | Max points that drew |
| `points.distribution` | object | {0: 500, 1: 400, ...} | No | Applicants per point level |
| `points.creep.annual` | number | 0.5 | No | Avg annual point increase |

### 6. Harvest Statistics Variables

| Variable | Type | Example | Required | Notes |
|----------|------|---------|----------|-------|
| `harvest.tagsIssued` | number | 15 | Yes | Tags issued |
| `harvest.tagsReturned` | number | 14 | No | Hunters who reported |
| `harvest.harvested` | number | 11 | Yes | Animals harvested |
| `harvest.successRate` | number | 78.6 | Yes | Percentage (0-100) |
| `harvest.daysHunted` | number | 4.2 | No | Average days hunted |
| `harvest.hunterSatisfaction` | number | 4.5 | No | Rating if available (1-5) |
| `harvest.opportunityScore` | number | 12.3 | No | Days to harvest ratio |

### 7. Trophy Quality Variables

| Variable | Type | Example | Required | Notes |
|----------|------|---------|----------|-------|
| `trophy.avgScore` | number | 345 | No | Average B&C/P&Y score |
| `trophy.medianScore` | number | 338 | No | Median score |
| `trophy.topScore` | number | 389 | No | Highest score |
| `trophy.scoreSystem` | string | "B&C" | No | B&C, P&Y, SCI |
| `trophy.scoreBuckets` | object | {"300-320": 2, ...} | No | Distribution |
| `trophy.ageAvg` | number | 5.5 | No | Average age (years) |
| `trophy.ageRange` | object | {min: 3, max: 9} | No | Age range |

### 8. Season & Date Variables

| Variable | Type | Example | Required | Notes |
|----------|------|---------|----------|-------|
| `season.drawDate` | string | "2023-04-15" | No | ISO date format |
| `season.huntStart` | string | "2023-09-01" | Yes | ISO date format |
| `season.huntEnd` | string | "2023-09-07" | Yes | ISO date format |
| `season.duration` | number | 7 | Yes | Days |
| `season.seasonName` | string | "First Rifle" | No | Common season name |
| `season.applicationDeadline` | string | "2023-03-15" | No | ISO date |

### 9. Financial Variables

| Variable | Type | Example | Required | Notes |
|----------|------|---------|----------|-------|
| `fees.application` | number | 7 | No | Application fee ($) |
| `fees.residentTag` | number | 80 | No | Resident tag cost ($) |
| `fees.nonresidentTag` | number | 625 | No | Non-resident tag ($) |
| `fees.youthTag` | number | 10 | No | Youth tag cost ($) |
| `fees.refundable` | boolean | false | No | Is fee refundable |

### 10. Metadata & Notes Variables

| Variable | Type | Example | Required | Notes |
|----------|------|---------|----------|-------|
| `notes` | string | "High country units..." | No | Special conditions |
| `restrictions` | string[] | ["4x4 required", ...] | No | Access restrictions |
| `highlights` | string[] | ["Trophy bulls", ...] | No | Hunt highlights |
| `lastUpdated` | string | "2024-05-01" | Yes | ISO date |
| `dataSource` | string | "NMDGF Draw Report" | Yes | Source document |
| `dataQuality` | enum | "verified" | No | verified, estimated, incomplete |

### 11. Historical Trend Variables (Multi-year)

| Variable | Type | Example | Required | Notes |
|----------|------|---------|----------|-------|
| `trends.drawOdds.years` | number[] | [2020, 2021, ...] | No | Years with data |
| `trends.drawOdds.values` | number[] | [0.004, 0.003, ...] | No | Odds per year |
| `trends.successRate.years` | number[] | [2020, 2021, ...] | No | Years with data |
| `trends.successRate.values` | number[] | [75, 78, ...] | No | Success rate per year |
| `trends.pointCreep.annual` | number | 0.5 | No | Avg point increase/year |

### 12. Calculated/Derived Variables

| Variable | Type | Example | Required | Notes |
|----------|------|---------|----------|-------|
| `calculated.opportunityIndex` | number | 85 | No | Draw odds × success rate |
| `calculated.trophyPotential` | number | 92 | No | Trophy quality score (0-100) |
| `calculated.pointEfficiency` | number | 5.2 | No | Trophy/points ratio |
| `calculated.competitionLevel` | enum | "high" | No | low, medium, high, extreme |
| `calculated.difficultyScore` | number | 7.5 | No | Overall difficulty (1-10) |
| `calculated.recommendationScore` | number | 78.3 | No | Algorithm score (0-100) |

---

## Species-Specific Variables

### Elk-Specific
- `elkType`: "Rocky Mountain" or "Roosevelt"
- `bullType`: "any bull", "5-point", "6-point", "branch antlered"

### Deer-Specific
- `deerType`: "Mule Deer" or "White-tailed Deer"
- `antlerRestriction`: "any buck", "4-point or better"

### Pronghorn-Specific
- `hornLength`: Average horn length in inches

### Sheep-Specific
- `sheepType`: "Bighorn", "Desert Bighorn"
- `hornCurl`: "full curl", "3/4 curl", etc.

### Oryx/Ibex-Specific
- `huntArea`: Specific ranges (e.g., "McGregor Range")
- `accessRequirements`: Special access rules

---

## Data Quality Flags

Use these flags to indicate data completeness and reliability:

| Flag | Meaning |
|------|---------|
| `verified` | Data confirmed from official source |
| `estimated` | Some values estimated/interpolated |
| `incomplete` | Missing key data points |
| `preliminary` | Preliminary report, may be updated |
| `historical` | Old data, may not reflect current conditions |

---

## Enumerations (Enums)

### Species
```typescript
type Species =
  | "elk"
  | "mule-deer"
  | "whitetail-deer"
  | "pronghorn"
  | "bighorn-sheep"
  | "desert-bighorn-sheep"
  | "oryx"
  | "ibex"
  | "barbary-sheep"
  | "javelina"
  | "bear"
  | "cougar"
  | "turkey";
```

### Weapon Types
```typescript
type WeaponType =
  | "rifle"
  | "archery"
  | "muzzleloader"
  | "any-legal-weapon";
```

### Residency
```typescript
type Residency =
  | "resident"
  | "nonresident"
  | "both";
```

### Hunt Category
```typescript
type HuntCategory =
  | "trophy"
  | "management"
  | "quality"
  | "either-sex"
  | "youth"
  | "disabled"
  | "landowner"
  | "special-permit";
```

---

## Priority Levels for MVP

### P0 (Critical - Must Have)
- Hunt identification (huntId, huntCode, year, species, unit)
- Basic classification (weapon, sex, category)
- Core draw stats (totalApplicants, totalTags, drawOdds)
- Core harvest stats (harvested, successRate)
- Season dates (huntStart, huntEnd, duration)

### P1 (High - Should Have)
- Point requirements (min, avg)
- Detailed draw stats (random/point split)
- Unit name and region
- Trophy scores (avg, median)
- Historical trends (multi-year)

### P2 (Medium - Nice to Have)
- Days hunted average
- Score distributions
- Public land percentage
- Fee information
- Detailed restrictions

### P3 (Low - Future Enhancement)
- Hunter satisfaction
- Age class data
- Terrain details
- Access requirements
- Social features data

---

## Usage Notes

1. **Start with P0 variables** - Get core data flowing first
2. **Validate aggressively** - Use TypeScript strict mode
3. **Handle missing data** - Not all variables available for all hunts
4. **Normalize consistently** - Use standard formats (ISO dates, decimals for percentages)
5. **Document sources** - Always track where data came from
6. **Version data** - Tag each data release with version number

---

## Example Complete Hunt Record

```json
{
  "huntId": "NM-ELK-051-1-R-2023",
  "year": 2023,
  "species": "elk",
  "speciesDetail": "Rocky Mountain Elk",
  "elkType": "Rocky Mountain",
  "bullType": "any bull",
  "unit": "51",
  "unitName": "Gila",
  "region": "Southwest",
  "huntCode": "051-1-R",
  "huntNumber": 1,
  "weapon": "rifle",
  "sex": "bull",
  "category": "trophy",
  "huntType": "regular",
  "residency": "both",
  "draw": {
    "totalApplicants": 3450,
    "adultApplicants": 3200,
    "youthApplicants": 250,
    "totalTags": 15,
    "randomTags": 3,
    "pointTags": 12,
    "minPointsToDraw": 12,
    "avgPointsSuccessful": 14.2,
    "maxPointsApplied": 20,
    "drawOdds": {
      "overall": 0.0043,
      "random": 0.0009,
      "maxPoints": 0.08
    }
  },
  "harvest": {
    "tagsIssued": 15,
    "tagsReturned": 14,
    "harvested": 11,
    "successRate": 78.6,
    "daysHunted": 4.2,
    "opportunityScore": 2.6
  },
  "trophy": {
    "avgScore": 345,
    "medianScore": 338,
    "topScore": 389,
    "scoreSystem": "B&C",
    "scoreBuckets": {
      "300-320": 2,
      "320-340": 5,
      "340-360": 3,
      "360+": 1
    },
    "ageAvg": 5.5
  },
  "season": {
    "drawDate": "2023-04-15",
    "huntStart": "2023-09-01",
    "huntEnd": "2023-09-07",
    "duration": 7,
    "seasonName": "First Rifle",
    "applicationDeadline": "2023-03-15"
  },
  "fees": {
    "application": 7,
    "residentTag": 80,
    "nonresidentTag": 625,
    "refundable": false
  },
  "publicLandPercent": 85,
  "terrainType": "mountain",
  "notes": "High country units, expect cold weather",
  "restrictions": ["4x4 recommended", "High elevation"],
  "highlights": ["Trophy bulls", "High success rate"],
  "lastUpdated": "2024-05-01",
  "dataSource": "NMDGF 2023 Draw Report",
  "dataQuality": "verified",
  "calculated": {
    "opportunityIndex": 85,
    "trophyPotential": 92,
    "pointEfficiency": 5.2,
    "competitionLevel": "extreme",
    "difficultyScore": 8.5,
    "recommendationScore": 78.3
  }
}
```
