import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useCallback } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { useGame } from "@/context/GameContext";
import { UPGRADES, UpgradeDefinition } from "@/types/game";
import { formatFarts } from "@/utils/numberFormat";

function UpgradeRow({ def }: { def: UpgradeDefinition }) {
  const colors = useColors();
  const { farts, upgradeLevels, getUpgradeCost, buyUpgrade } = useGame();
  const level = upgradeLevels[def.id] ?? 0;
  const cost = getUpgradeCost(def.id);
  const affordable = farts >= cost;

  const handleBuy = useCallback(() => {
    const success = buyUpgrade(def.id);
    if (success && Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  }, [buyUpgrade, def.id]);

  return (
    <Pressable
      onPress={handleBuy}
      disabled={!affordable}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          opacity: pressed && affordable ? 0.85 : 1,
        },
      ]}
    >
      <View
        style={[
          styles.iconWrap,
          { backgroundColor: def.kind === "click" ? colors.accent : colors.primary },
        ]}
      >
        <Feather name={def.icon} size={22} color={colors.primaryForeground} />
      </View>
      <View style={styles.cardBody}>
        <View style={styles.cardTitleRow}>
          <Text style={[styles.cardTitle, { color: colors.cardForeground }]}>{def.name}</Text>
          {level > 0 && (
            <View style={[styles.levelBadge, { backgroundColor: colors.secondary }]}>
              <Text style={[styles.levelText, { color: colors.secondaryForeground }]}>
                Lv {level}
              </Text>
            </View>
          )}
        </View>
        <Text style={[styles.cardDescription, { color: colors.mutedForeground }]} numberOfLines={1}>
          {def.description}
        </Text>
        <Text style={[styles.effectText, { color: colors.mutedForeground }]}>
          +{formatFarts(def.baseEffect)} {def.kind === "click" ? "per tap" : "per sec"}
        </Text>
      </View>
      <View
        style={[
          styles.costPill,
          { backgroundColor: affordable ? colors.primary : colors.muted },
        ]}
      >
        <Text
          style={[
            styles.costText,
            { color: affordable ? colors.primaryForeground : colors.mutedForeground },
          ]}
        >
          {formatFarts(cost)}
        </Text>
      </View>
    </Pressable>
  );
}

export default function ShopScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { farts } = useGame();
  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  const clickUpgrades = UPGRADES.filter((u) => u.kind === "click");
  const passiveUpgrades = UPGRADES.filter((u) => u.kind === "passive");

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topInset + 16 }]}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Shop</Text>
        <Text style={[styles.balance, { color: colors.mutedForeground }]}>
          {formatFarts(farts)} farts available
        </Text>
      </View>
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomInset + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>TAP POWER</Text>
        <View style={styles.section}>
          {clickUpgrades.map((u) => (
            <UpgradeRow key={u.id} def={u} />
          ))}
        </View>

        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>PASSIVE PRODUCTION</Text>
        <View style={styles.section}>
          {passiveUpgrades.map((u) => (
            <UpgradeRow key={u.id} def={u} />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "800",
  },
  balance: {
    fontSize: 14,
    fontWeight: "600",
    marginTop: 4,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginTop: 16,
    marginBottom: 10,
  },
  section: {
    gap: 10,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 18,
    padding: 12,
    gap: 12,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  cardBody: {
    flex: 1,
    gap: 2,
  },
  cardTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  levelBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  levelText: {
    fontSize: 11,
    fontWeight: "700",
  },
  cardDescription: {
    fontSize: 12.5,
  },
  effectText: {
    fontSize: 12,
    fontWeight: "600",
  },
  costPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    minWidth: 74,
    alignItems: "center",
  },
  costText: {
    fontSize: 13,
    fontWeight: "700",
  },
});
