import { Image } from "expo-image";
import * as Haptics from "expo-haptics";
import React, { useCallback, useRef, useState } from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useGame } from "@/context/GameContext";
import { useGameSounds } from "@/hooks/useGameSounds";
import { useColors } from "@/hooks/useColors";
import { formatFarts } from "@/utils/numberFormat";

const chickenImage = require("@/assets/images/chicken.png");
const ogreImage = require("@/assets/images/ogre.png");

interface Particle {
  id: string;
  x: number;
  amount: number;
}

function TapParticle({ particle, onDone }: { particle: Particle; onDone: (id: string) => void }) {
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(1);
  const colors = useColors();

  React.useEffect(() => {
    translateY.value = withTiming(-90, { duration: 900 });
    opacity.value = withSequence(
      withTiming(1, { duration: 100 }),
      withTiming(0, { duration: 700 }, () => {
        // Cleanup happens on JS side via timer below.
      }),
    );
    const timer = setTimeout(() => onDone(particle.id), 900);
    return () => clearTimeout(timer);
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.particle, { left: particle.x }, style]}
    >
      <Text style={[styles.particleText, { color: colors.primary }]}>
        +{formatFarts(particle.amount)}
      </Text>
    </Animated.View>
  );
}

export default function FarmScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { farts, lifetimeFarts, passiveRate, clickPower, isOgre, tap } = useGame();
  const { playTap } = useGameSounds();
  const [particles, setParticles] = useState<Particle[]>([]);
  const particleId = useRef(0);

  const scale = useSharedValue(1);
  const animatedButtonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const removeParticle = useCallback((id: string) => {
    setParticles((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const handleTap = useCallback(() => {
    const gain = tap();
    playTap();
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    scale.value = withSequence(
      withTiming(0.88, { duration: 70 }),
      withTiming(1, { duration: 140 }),
    );
    particleId.current += 1;
    const id = `${Date.now()}-${particleId.current}`;
    const x = Math.random() * 140 - 70;
    setParticles((prev) => [...prev.slice(-8), { id, x, amount: gain }]);
  }, [tap, playTap, scale]);

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topInset + 16 }]}>
        <Text style={[styles.fartsLabel, { color: colors.mutedForeground }]}>
          {isOgre ? "OGRE FARTS" : "FARTS"}
        </Text>
        <Text style={[styles.fartsValue, { color: colors.foreground }]}>
          {formatFarts(farts)}
        </Text>
        <View style={styles.statsRow}>
          <View style={[styles.statPill, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statText, { color: colors.mutedForeground }]}>
              {formatFarts(passiveRate)}/sec
            </Text>
          </View>
          <View style={[styles.statPill, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statText, { color: colors.mutedForeground }]}>
              +{formatFarts(clickPower)}/tap
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.centerArea}>
        <View style={styles.particleLayer}>
          {particles.map((p) => (
            <TapParticle key={p.id} particle={p} onDone={removeParticle} />
          ))}
        </View>
        <Pressable onPress={handleTap} testID="chicken-button" hitSlop={20}>
          <Animated.View style={[styles.chickenWrap, animatedButtonStyle]}>
            <Image
              source={isOgre ? ogreImage : chickenImage}
              style={styles.chickenImage}
              contentFit="contain"
              transition={150}
            />
          </Animated.View>
        </Pressable>
        <Text style={[styles.tapHint, { color: colors.mutedForeground }]}>
          {isOgre ? "Tap the ogre for farts" : "Tap the chicken for farts"}
        </Text>
      </View>

      <View style={[styles.footer, { paddingBottom: bottomInset + 16 }]}>
        <Text style={[styles.lifetimeText, { color: colors.mutedForeground }]}>
          Lifetime: {formatFarts(lifetimeFarts)} farts
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    alignItems: "center",
    paddingHorizontal: 24,
  },
  fartsLabel: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 2,
  },
  fartsValue: {
    fontSize: 52,
    fontWeight: "800",
    marginTop: 4,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
  },
  statPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  statText: {
    fontSize: 13,
    fontWeight: "600",
  },
  centerArea: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  particleLayer: {
    position: "absolute",
    top: -20,
    width: "100%",
    height: 120,
    alignItems: "center",
    zIndex: 10,
  },
  particle: {
    position: "absolute",
  },
  particleText: {
    fontSize: 22,
    fontWeight: "800",
  },
  chickenWrap: {
    width: 240,
    height: 240,
    alignItems: "center",
    justifyContent: "center",
  },
  chickenImage: {
    width: 240,
    height: 240,
  },
  tapHint: {
    marginTop: 18,
    fontSize: 14,
    fontWeight: "500",
  },
  footer: {
    alignItems: "center",
  },
  lifetimeText: {
    fontSize: 13,
    fontWeight: "500",
  },
});
