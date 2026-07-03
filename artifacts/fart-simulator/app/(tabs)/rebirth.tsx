import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useCallback } from "react";
import { Alert, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { useGame } from "@/context/GameContext";
import { useGameSounds } from "@/hooks/useGameSounds";
import { OGRE_THRESHOLD, REBIRTH_MULTIPLIER_GROWTH } from "@/types/game";
import { formatFarts } from "@/utils/numberFormat";

export default function RebirthScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { farts, lifetimeFarts, rebirths, rebirthMultiplier, rebirthCost, canRebirth, isOgre, ogreProgress, rebirth } =
    useGame();
  const { playRebirth } = useGameSounds();

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  const nextMultiplier = rebirthMultiplier * REBIRTH_MULTIPLIER_GROWTH;

  const handleRebirth = useCallback(() => {
    if (!canRebirth) return;
    Alert.alert(
      "Rebirth?",
      "This resets your farts and upgrades, but permanently boosts every fart you earn from now on.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Rebirth",
          style: "destructive",
          onPress: () => {
            const success = rebirth();
            if (success) {
              playRebirth();
              if (Platform.OS !== "web") {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              }
            }
          },
        },
      ],
    );
  }, [canRebirth, rebirth, playRebirth]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topInset + 16 }]}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Rebirth</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          Reset your progress for a permanent boost
        </Text>
      </View>

      <View style={styles.body}>
        <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.statRow}>
            <Feather name="refresh-cw" size={18} color={colors.primary} />
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Rebirths</Text>
            <Text style={[styles.statValue, { color: colors.foreground }]}>{rebirths}</Text>
          </View>
          <View style={styles.statRow}>
            <Feather name="trending-up" size={18} color={colors.primary} />
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Current boost</Text>
            <Text style={[styles.statValue, { color: colors.foreground }]}>
              x{formatFarts(rebirthMultiplier)}
            </Text>
          </View>
          <View style={styles.statRow}>
            <Feather name="arrow-up-right" size={18} color={colors.mutedForeground} />
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Next boost</Text>
            <Text style={[styles.statValue, { color: colors.mutedForeground }]}>
              x{formatFarts(nextMultiplier)}
            </Text>
          </View>
        </View>

        <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardHeading, { color: colors.foreground }]}>
            {isOgre ? "Ogre form achieved" : "Ogre form progress"}
          </Text>
          <View style={[styles.progressTrack, { backgroundColor: colors.muted }]}>
            <View
              style={[
                styles.progressFill,
                { width: `${ogreProgress * 100}%`, backgroundColor: colors.accent },
              ]}
            />
          </View>
          <Text style={[styles.progressText, { color: colors.mutedForeground }]}>
            {formatFarts(lifetimeFarts)} / {formatFarts(OGRE_THRESHOLD)} lifetime farts
          </Text>
          {isOgre && (
            <Text style={[styles.ogreNote, { color: colors.primary }]}>
              Your chicken permanently transformed into an ogre. Legendary.
            </Text>
          )}
        </View>

        <Pressable
          onPress={handleRebirth}
          disabled={!canRebirth}
          style={({ pressed }) => [
            styles.rebirthButton,
            {
              backgroundColor: canRebirth ? colors.primary : colors.muted,
              opacity: pressed && canRebirth ? 0.85 : 1,
            },
          ]}
        >
          <Feather
            name="refresh-cw"
            size={20}
            color={canRebirth ? colors.primaryForeground : colors.mutedForeground}
          />
          <Text
            style={[
              styles.rebirthButtonText,
              { color: canRebirth ? colors.primaryForeground : colors.mutedForeground },
            ]}
          >
            Rebirth for {formatFarts(rebirthCost)} farts
          </Text>
        </Pressable>
        <Text style={[styles.balanceText, { color: colors.mutedForeground }]}>
          You have {formatFarts(farts)} farts
        </Text>
      </View>

      <View style={{ paddingBottom: bottomInset }} />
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
  subtitle: {
    fontSize: 14,
    marginTop: 4,
  },
  body: {
    paddingHorizontal: 20,
    gap: 14,
    flex: 1,
  },
  statCard: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
    gap: 12,
  },
  statRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  statLabel: {
    fontSize: 14,
    fontWeight: "500",
    flex: 1,
  },
  statValue: {
    fontSize: 15,
    fontWeight: "700",
  },
  cardHeading: {
    fontSize: 15,
    fontWeight: "700",
  },
  progressTrack: {
    height: 10,
    borderRadius: 999,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 999,
  },
  progressText: {
    fontSize: 12.5,
    fontWeight: "500",
  },
  ogreNote: {
    fontSize: 13,
    fontWeight: "600",
    marginTop: 2,
  },
  rebirthButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    borderRadius: 18,
    paddingVertical: 16,
    marginTop: 4,
  },
  rebirthButtonText: {
    fontSize: 16,
    fontWeight: "700",
  },
  balanceText: {
    textAlign: "center",
    fontSize: 13,
    fontWeight: "500",
  },
});
