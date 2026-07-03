import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { MAX_FARTS } from "@/utils/numberFormat";
import {
  OGRE_THRESHOLD,
  REBIRTH_BASE_COST,
  REBIRTH_COST_GROWTH,
  REBIRTH_MULTIPLIER_GROWTH,
  UPGRADES,
} from "@/types/game";

const STORAGE_KEY = "fart-simulator/save-v1";
const TICK_MS = 250;

interface SaveData {
  farts: number;
  lifetimeFarts: number;
  rebirths: number;
  upgradeLevels: Record<string, number>;
}

interface GameContextValue {
  loaded: boolean;
  farts: number;
  lifetimeFarts: number;
  rebirths: number;
  upgradeLevels: Record<string, number>;
  clickPower: number;
  passiveRate: number;
  rebirthMultiplier: number;
  isOgre: boolean;
  ogreProgress: number;
  rebirthCost: number;
  canRebirth: boolean;
  tap: () => number;
  getUpgradeCost: (id: string) => number;
  buyUpgrade: (id: string) => boolean;
  rebirth: () => boolean;
}

const GameContext = createContext<GameContextValue | undefined>(undefined);

function getUpgradeCostFor(baseCost: number, growth: number, level: number): number {
  return Math.ceil(baseCost * Math.pow(growth, level));
}

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [loaded, setLoaded] = useState(false);
  const [farts, setFarts] = useState(0);
  const [lifetimeFarts, setLifetimeFarts] = useState(0);
  const [rebirths, setRebirths] = useState(0);
  const [upgradeLevels, setUpgradeLevels] = useState<Record<string, number>>({});

  const stateRef = useRef({ farts, lifetimeFarts, rebirths, upgradeLevels });
  stateRef.current = { farts, lifetimeFarts, rebirths, upgradeLevels };

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const data: SaveData = JSON.parse(raw);
          setFarts(data.farts ?? 0);
          setLifetimeFarts(data.lifetimeFarts ?? 0);
          setRebirths(data.rebirths ?? 0);
          setUpgradeLevels(data.upgradeLevels ?? {});
        }
      } catch {
        // Corrupt save, start fresh
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const data: SaveData = {
      farts,
      lifetimeFarts,
      rebirths,
      upgradeLevels,
    };
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch(() => {});
  }, [loaded, farts, lifetimeFarts, rebirths, upgradeLevels]);

  const rebirthMultiplier = useMemo(
    () => Math.pow(REBIRTH_MULTIPLIER_GROWTH, rebirths),
    [rebirths],
  );

  const clickPower = useMemo(() => {
    const base = UPGRADES.filter((u) => u.kind === "click").reduce(
      (sum, u) => sum + (upgradeLevels[u.id] ?? 0) * u.baseEffect,
      1,
    );
    return base * rebirthMultiplier;
  }, [upgradeLevels, rebirthMultiplier]);

  const passiveRate = useMemo(() => {
    const base = UPGRADES.filter((u) => u.kind === "passive").reduce(
      (sum, u) => sum + (upgradeLevels[u.id] ?? 0) * u.baseEffect,
      0,
    );
    return base * rebirthMultiplier;
  }, [upgradeLevels, rebirthMultiplier]);

  const passiveRateRef = useRef(passiveRate);
  passiveRateRef.current = passiveRate;

  useEffect(() => {
    if (!loaded) return;
    const interval = setInterval(() => {
      const gain = passiveRateRef.current * (TICK_MS / 1000);
      if (gain <= 0) return;
      setFarts((prev) => Math.min(MAX_FARTS, prev + gain));
      setLifetimeFarts((prev) => Math.min(MAX_FARTS, prev + gain));
    }, TICK_MS);
    return () => clearInterval(interval);
  }, [loaded]);

  const tap = useCallback(() => {
    const gain = clickPower;
    setFarts((prev) => Math.min(MAX_FARTS, prev + gain));
    setLifetimeFarts((prev) => Math.min(MAX_FARTS, prev + gain));
    return gain;
  }, [clickPower]);

  const getUpgradeCost = useCallback((id: string) => {
    const def = UPGRADES.find((u) => u.id === id);
    if (!def) return Infinity;
    const level = stateRef.current.upgradeLevels[id] ?? 0;
    return getUpgradeCostFor(def.baseCost, def.costGrowth, level);
  }, []);

  const buyUpgrade = useCallback(
    (id: string) => {
      const def = UPGRADES.find((u) => u.id === id);
      if (!def) return false;
      const cost = getUpgradeCost(id);
      if (stateRef.current.farts < cost) return false;
      setFarts((prev) => prev - cost);
      setUpgradeLevels((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
      return true;
    },
    [getUpgradeCost],
  );

  const rebirthCost = useMemo(
    () => Math.ceil(REBIRTH_BASE_COST * Math.pow(REBIRTH_COST_GROWTH, rebirths)),
    [rebirths],
  );

  const canRebirth = farts >= rebirthCost;

  const rebirth = useCallback(() => {
    if (stateRef.current.farts < rebirthCost) return false;
    setFarts(0);
    setUpgradeLevels({});
    setRebirths((prev) => prev + 1);
    return true;
  }, [rebirthCost]);

  const isOgre = lifetimeFarts >= OGRE_THRESHOLD;
  const ogreProgress = Math.min(1, lifetimeFarts / OGRE_THRESHOLD);

  const value: GameContextValue = {
    loaded,
    farts,
    lifetimeFarts,
    rebirths,
    upgradeLevels,
    clickPower,
    passiveRate,
    rebirthMultiplier,
    isOgre,
    ogreProgress,
    rebirthCost,
    canRebirth,
    tap,
    getUpgradeCost,
    buyUpgrade,
    rebirth,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) {
    throw new Error("useGame must be used within a GameProvider");
  }
  return ctx;
}
