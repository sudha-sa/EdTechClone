import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  interpolate,
  SharedValue,
} from 'react-native-reanimated';
import { useTheme } from '../../hooks/useTheme';
import { FONT_SIZE, FONT_WEIGHT } from '../../constants/typography';

interface GlassHeaderProps {
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
  rightActions?: React.ReactNode;
  scrollY?: SharedValue<number>;
  /** When provided, header becomes opaque after this scroll offset */
  solidAfter?: number;
  transparent?: boolean;
}

export default function GlassHeader({
  title,
  showBack = false,
  onBack,
  rightActions,
  scrollY,
  solidAfter = 80,
  transparent = false,
}: GlassHeaderProps) {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  const HEADER_HEIGHT = 56 + insets.top;

  // Animated opacity based on scroll position
  const animatedContainerStyle = useAnimatedStyle(() => {
    if (!scrollY) return {};
    const opacity = interpolate(
      scrollY.value,
      [0, solidAfter],
      [0, 1],
      'clamp',
    );
    return { opacity };
  });

  const animatedTitleStyle = useAnimatedStyle(() => {
    if (!scrollY) return {};
    const opacity = interpolate(
      scrollY.value,
      [solidAfter * 0.6, solidAfter],
      [0, 1],
      'clamp',
    );
    return { opacity };
  });

  return (
    <View
      style={[
        styles.wrapper,
        {
          height: HEADER_HEIGHT,
          paddingTop: insets.top,
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
        },
      ]}
    >
      {/* Background layer */}
      {scrollY ? (
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            animatedContainerStyle,
            { backgroundColor: colors.background },
          ]}
        />
      ) : !transparent ? (
        Platform.OS === 'ios' ? (
          <BlurView
            intensity={80}
            tint={isDark ? 'dark' : 'light'}
            style={StyleSheet.absoluteFill}
          />
        ) : (
          <View
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: colors.tabBar },
            ]}
          />
        )
      ) : null}

      {/* Border bottom */}
      {!transparent && (
        <View
          style={[
            styles.border,
            { backgroundColor: colors.border },
          ]}
        />
      )}

      {/* Content */}
      <View style={styles.content}>
        {/* Left: Back button */}
        {showBack ? (
          <TouchableOpacity
            onPress={onBack}
            style={styles.backBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons
              name="chevron-back"
              size={24}
              color={colors.textPrimary}
            />
          </TouchableOpacity>
        ) : (
          <View style={styles.logoContainer}>
            <Text style={styles.logoText}>CINE</Text>
            <Text style={[styles.logoAccent]}>STREAM</Text>
          </View>
        )}

        {/* Center: Title (animated) */}
        {title && (
          <Animated.View style={[styles.titleContainer, scrollY ? animatedTitleStyle : {}]}>
            <Text
              style={[styles.title, { color: colors.textPrimary }]}
              numberOfLines={1}
            >
              {title}
            </Text>
          </Animated.View>
        )}

        {/* Right: Actions */}
        <View style={styles.rightActions}>
          {rightActions}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    overflow: 'hidden',
  },
  border: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoText: {
    fontSize: FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.extrabold,
    color: '#7C3AED',
    letterSpacing: 2,
  },
  logoAccent: {
    fontSize: FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.extrabold,
    color: '#DB2777',
    letterSpacing: 2,
  },
  titleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    fontSize: FONT_SIZE.base,
    fontWeight: FONT_WEIGHT.bold,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginLeft: 'auto',
  },
});
