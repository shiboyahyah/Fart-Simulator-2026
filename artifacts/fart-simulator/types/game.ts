import type { Feather } from "@expo/vector-icons";

export type UpgradeKind = "click" | "passive";

export interface UpgradeDefinition {
  id: string;
  name: string;
  description: string;
  icon: keyof typeof Feather.glyphMap;
  kind: UpgradeKind;
  baseCost: number;
  costGrowth: number;
  baseEffect: number;
}

export const UPGRADES: UpgradeDefinition[] = [
  {
    id: "fiber-diet",
    name: "Fiber Diet",
    description: "A well-balanced diet keeps things moving.",
    icon: "coffee",
    kind: "click",
    baseCost: 10,
    costGrowth: 1.15,
    baseEffect: 1,
  },
  {
    id: "bean-burrito",
    name: "Bean Burrito",
    description: "Beans, beans, the magical fruit.",
    icon: "sun",
    kind: "click",
    baseCost: 100,
    costGrowth: 1.16,
    baseEffect: 5,
  },
  {
    id: "spicy-wings",
    name: "Spicy Wings",
    description: "Ghost pepper sauce hits different.",
    icon: "zap",
    kind: "click",
    baseCost: 1100,
    costGrowth: 1.17,
    baseEffect: 25,
  },
  {
    id: "protein-shake",
    name: "Protein Shake",
    description: "Extra whey, extra way too much gas.",
    icon: "activity",
    kind: "click",
    baseCost: 12000,
    costGrowth: 1.18,
    baseEffect: 150,
  },
  {
    id: "taco-tuesday",
    name: "Taco Tuesday",
    description: "Every day is Taco Tuesday now.",
    icon: "star",
    kind: "click",
    baseCost: 130000,
    costGrowth: 1.19,
    baseEffect: 800,
  },
  {
    id: "gassy-friend",
    name: "Gassy Friend",
    description: "Hired help, purely for their talents.",
    icon: "user",
    kind: "passive",
    baseCost: 50,
    costGrowth: 1.15,
    baseEffect: 1,
  },
  {
    id: "baked-beans-farm",
    name: "Baked Beans Farm",
    description: "Acres and acres of legumes.",
    icon: "grid",
    kind: "passive",
    baseCost: 500,
    costGrowth: 1.16,
    baseEffect: 8,
  },
  {
    id: "fart-factory",
    name: "Fart Factory",
    description: "Industrial-grade gas production.",
    icon: "settings",
    kind: "passive",
    baseCost: 6000,
    costGrowth: 1.17,
    baseEffect: 50,
  },
  {
    id: "methane-refinery",
    name: "Methane Refinery",
    description: "Refined, distilled, and bottled.",
    icon: "layers",
    kind: "passive",
    baseCost: 70000,
    costGrowth: 1.18,
    baseEffect: 300,
  },
  {
    id: "toxic-cloud-generator",
    name: "Toxic Cloud Generator",
    description: "Do not breathe near this thing.",
    icon: "cloud",
    kind: "passive",
    baseCost: 800000,
    costGrowth: 1.19,
    baseEffect: 2000,
  },
];

export const OGRE_THRESHOLD = 1e12;
export const REBIRTH_BASE_COST = 50000;
export const REBIRTH_COST_GROWTH = 12;
export const REBIRTH_MULTIPLIER_GROWTH = 1.8;
