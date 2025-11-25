/**
 * Hunt Data Types for NM Hunt Selector
 * Based on DESIGN_VARIABLES.md
 */

// ============================================================================
// Enumerations
// ============================================================================

export type Species =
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

export type WeaponType =
  | "rifle"
  | "archery"
  | "muzzleloader"
  | "any-legal-weapon";

export type Residency = "resident" | "nonresident" | "both";

export type HuntCategory =
  | "trophy"
  | "management"
  | "quality"
  | "either-sex"
  | "youth"
  | "disabled"
  | "landowner"
  | "special-permit";

export type HuntType =
  | "regular"
  | "landowner"
  | "youth"
  | "disabled"
  | "quality";

export type Sex = "bull" | "cow" | "buck" | "doe" | "any" | "either";

export type CompetitionLevel = "low" | "medium" | "high" | "extreme";

export type DataQuality = "verified" | "estimated" | "incomplete" | "preliminary" | "historical";

export type TerrainType = "mountain" | "desert" | "plains" | "mixed";

// ============================================================================
// Species-Specific Types
// ============================================================================

export interface ElkSpecific {
  elkType: "Rocky Mountain" | "Roosevelt";
  bullType?: "any bull" | "5-point" | "6-point" | "branch antlered";
}

export interface DeerSpecific {
  deerType: "Mule Deer" | "White-tailed Deer";
  antlerRestriction?: "any buck" | "4-point or better";
}

export interface PronghornSpecific {
  hornLength?: number; // inches
}

export interface SheepSpecific {
  sheepType: "Bighorn" | "Desert Bighorn";
  hornCurl?: "full curl" | "3/4 curl";
}

export interface OryxIbexSpecific {
  huntArea: string;
  accessRequirements?: string;
}

// ============================================================================
// Core Data Structures
// ============================================================================

export interface DrawStatistics {
  totalApplicants: number;
  adultApplicants?: number;
  youthApplicants?: number;
  totalTags: number;
  randomTags?: number;
  pointTags?: number;
  minPointsToDraw?: number;
  avgPointsSuccessful?: number;
  maxPointsApplied?: number;
  drawOdds: {
    overall: number; // decimal (e.g., 0.043 for 4.3%)
    random?: number;
    maxPoints?: number;
  };
}

export interface PointRequirements {
  min?: number;
  avg?: number;
  max?: number;
  distribution?: Record<number, number>; // point level -> applicant count
  creep?: {
    annual: number; // average annual increase
  };
}

export interface HarvestStatistics {
  tagsIssued: number;
  tagsReturned?: number;
  harvested: number;
  successRate: number; // percentage (0-100)
  daysHunted?: number;
  hunterSatisfaction?: number; // 1-5 scale
  opportunityScore?: number;
}

export interface TrophyData {
  avgScore?: number;
  medianScore?: number;
  topScore?: number;
  scoreSystem?: "B&C" | "P&Y" | "SCI";
  scoreBuckets?: Record<string, number>; // e.g., "300-320": 2
  ageAvg?: number; // years
  ageRange?: {
    min: number;
    max: number;
  };
}

export interface SeasonInfo {
  drawDate?: string; // ISO date
  huntStart: string; // ISO date
  huntEnd: string; // ISO date
  duration: number; // days
  seasonName?: string; // e.g., "First Rifle"
  applicationDeadline?: string; // ISO date
}

export interface Fees {
  application?: number;
  residentTag?: number;
  nonresidentTag?: number;
  youthTag?: number;
  refundable?: boolean;
}

export interface GeographicInfo {
  unit: string;
  unitName: string;
  region?: string;
  publicLandPercent?: number;
  terrainType?: TerrainType;
  elevation?: {
    min: number;
    max: number;
  };
}

export interface TrendData {
  years: number[];
  values: number[];
}

export interface HistoricalTrends {
  drawOdds?: TrendData;
  successRate?: TrendData;
  pointCreep?: {
    annual: number;
  };
}

export interface CalculatedMetrics {
  opportunityIndex?: number; // 0-100
  trophyPotential?: number; // 0-100
  pointEfficiency?: number;
  competitionLevel?: CompetitionLevel;
  difficultyScore?: number; // 1-10
  recommendationScore?: number; // 0-100
}

// ============================================================================
// Main Hunt Interface
// ============================================================================

export interface Hunt {
  // Identification
  huntId: string; // e.g., "NM-ELK-051-1-R-2023"
  huntCode: string; // e.g., "051-1-R"
  year: number;
  huntNumber: number;

  // Classification
  species: Species;
  speciesDetail?: string; // full name
  weapon: WeaponType;
  sex: Sex;
  category?: HuntCategory;
  huntType: HuntType;
  residency: Residency;

  // Geographic
  geographic: GeographicInfo;

  // Statistics
  draw: DrawStatistics;
  harvest: HarvestStatistics;
  trophy?: TrophyData;
  points?: PointRequirements;

  // Season & Financial
  season: SeasonInfo;
  fees?: Fees;

  // Additional Info
  notes?: string;
  restrictions?: string[];
  highlights?: string[];

  // Metadata
  lastUpdated: string; // ISO date
  dataSource: string;
  dataQuality: DataQuality;

  // Species-Specific (only one will be present)
  elkSpecific?: ElkSpecific;
  deerSpecific?: DeerSpecific;
  pronghornSpecific?: PronghornSpecific;
  sheepSpecific?: SheepSpecific;
  oryxIbexSpecific?: OryxIbexSpecific;

  // Calculated & Trends
  trends?: HistoricalTrends;
  calculated?: CalculatedMetrics;
}

// ============================================================================
// Helper Types
// ============================================================================

export interface HuntSummary {
  huntId: string;
  year: number;
  species: Species;
  unit: string;
  unitName: string;
  weapon: WeaponType;
  drawOdds: number;
  successRate: number;
  recommendationScore?: number;
}

export interface UnitInfo {
  unit: string;
  unitName: string;
  region: string;
  publicLandPercent?: number;
  terrainType?: TerrainType;
  huntsAvailable: number;
  avgDrawOdds?: number;
  avgSuccessRate?: number;
}

export interface SpeciesInfo {
  species: Species;
  displayName: string;
  description: string;
  unitsAvailable: string[];
  totalHunts: number;
}

// ============================================================================
// Filter Types
// ============================================================================

export interface HuntFilters {
  species?: Species[];
  weapon?: WeaponType[];
  units?: string[];
  regions?: string[];
  drawOddsMin?: number;
  drawOddsMax?: number;
  successRateMin?: number;
  successRateMax?: number;
  pointsAvailable?: number;
  residency?: Residency;
  year?: number;
  categories?: HuntCategory[];
}

export interface SortOption {
  field: keyof Hunt | "drawOdds" | "successRate" | "recommendationScore";
  direction: "asc" | "desc";
}

// ============================================================================
// User Preference Types
// ============================================================================

export interface UserPreferences {
  availablePoints: number;
  preferredSpecies: Species[];
  preferredWeapons: WeaponType[];
  preferredRegions?: string[];
  priorityWeights: {
    drawOdds: number; // 0-1
    successRate: number; // 0-1
    trophyQuality: number; // 0-1
    pointEfficiency: number; // 0-1
  };
  maxDistance?: number; // miles from home
  budgetMax?: number; // dollars
  residency: Residency;
}

// ============================================================================
// API/Data Loading Types
// ============================================================================

export interface HuntDatabase {
  hunts: Hunt[];
  units: UnitInfo[];
  species: SpeciesInfo[];
  lastUpdated: string;
  version: string;
}

export interface DataLoadingState {
  loading: boolean;
  error: string | null;
  data: HuntDatabase | null;
}
