import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  interpolate,
  Easing,
} from 'react-native-reanimated';
import { useTheme } from '../../hooks/useTheme';

interface SkeletonBaseProps {
  width?: number | `${number}%`;
  height: number;
  borderRadius?: number;
  style?: object;
}

function SkeletonBase({ width = '100%', height, borderRadius = 8, style }: SkeletonBaseProps) {
  const { isDark } = useTheme();
  const shimmer = useSharedValue(0);

  useEffect(() => {
    shimmer.value = withRepeat(
      withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
  }, [shimmer]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(shimmer.value, [0, 1], [0.4, 0.8]),
  }));

  const baseColor = isDark ? '#1A1A40' : '#E2E8F0';
  const shimmerColor = isDark ? '#2D2D60' : '#F1F5F9';

  const bgAnimStyle = useAnimatedStyle(() => ({
    backgroundColor: isDark
      ? `rgba(45, 45, 96, ${interpolate(shimmer.value, [0, 1], [0.5, 1])})`
      : `rgba(241, 245, 249, ${interpolate(shimmer.value, [0, 1], [0.5, 1])})`,
  }));

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: baseColor,
          overflow: 'hidden',
        },
        style,
        animatedStyle,
      ]}
    >
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: shimmerColor },
          bgAnimStyle,
        ]}
      />
    </Animated.View>
  );
}

// ─── Skeleton Variants ────────────────────────────────────────────────────────

export const SkeletonHero = React.memo(function SkeletonHero() {
  return (
    <View style={{ gap: 12 }}>
      <SkeletonBase height={460} borderRadius={0} />
      <View style={{ paddingHorizontal: 16, gap: 8 }}>
        <SkeletonBase width="60%" height={28} borderRadius={6} />
        <SkeletonBase width="80%" height={14} borderRadius={4} />
        <SkeletonBase width="50%" height={14} borderRadius={4} />
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
          <SkeletonBase width={120} height={44} borderRadius={22} />
          <SkeletonBase width={44} height={44} borderRadius={22} />
          <SkeletonBase width={44} height={44} borderRadius={22} />
        </View>
      </View>
    </View>
  );
});

export const SkeletonContentCard = React.memo(function SkeletonContentCard({ landscape = false }: { landscape?: boolean }) {
  return (
    <View style={{ gap: 8, width: landscape ? 240 : 130 }}>
      <SkeletonBase
        height={landscape ? 135 : 185}
        width={landscape ? 240 : 130}
        borderRadius={12}
      />
      <SkeletonBase width="70%" height={12} borderRadius={4} />
      <SkeletonBase width="50%" height={10} borderRadius={4} />
    </View>
  );
});

export const SkeletonRow = React.memo(function SkeletonRow({ count = 4, landscape = false }: { count?: number; landscape?: boolean }) {
  return (
    <View>
      <View style={{ paddingHorizontal: 16, marginBottom: 12 }}>
        <SkeletonBase width={160} height={18} borderRadius={6} />
      </View>
      <View style={{ flexDirection: 'row', paddingHorizontal: 16, gap: 12 }}>
        {Array.from({ length: count }).map((_, i) => (
          <SkeletonContentCard key={i} landscape={landscape} />
        ))}
      </View>
    </View>
  );
});

export const SkeletonProfile = React.memo(function SkeletonProfile() {
  return (
    <View style={{ padding: 24, gap: 20 }}>
      <View style={{ alignItems: 'center', gap: 12 }}>
        <SkeletonBase width={100} height={100} borderRadius={50} />
        <SkeletonBase width={140} height={20} borderRadius={6} />
        <SkeletonBase width={100} height={14} borderRadius={4} />
      </View>
      <View style={{ flexDirection: 'row', gap: 12, justifyContent: 'center' }}>
        {[0, 1, 2].map(i => (
          <SkeletonBase key={i} width={90} height={70} borderRadius={14} />
        ))}
      </View>
      {Array.from({ length: 5 }).map((_, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
          <SkeletonBase width={40} height={40} borderRadius={20} />
          <SkeletonBase width="60%" height={14} borderRadius={4} />
        </View>
      ))}
    </View>
  );
});

export const SkeletonDetail = React.memo(function SkeletonDetail() {
  return (
    <View style={{ gap: 16 }}>
      <SkeletonBase height={300} borderRadius={0} />
      <View style={{ paddingHorizontal: 16, gap: 10 }}>
        <SkeletonBase width="70%" height={28} borderRadius={6} />
        <SkeletonBase width="40%" height={14} borderRadius={4} />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {[0, 1, 2].map(i => (
            <SkeletonBase key={i} width={70} height={24} borderRadius={12} />
          ))}
        </View>
        <SkeletonBase height={14} borderRadius={4} />
        <SkeletonBase height={14} borderRadius={4} />
        <SkeletonBase width="80%" height={14} borderRadius={4} />
      </View>
    </View>
  );
});
