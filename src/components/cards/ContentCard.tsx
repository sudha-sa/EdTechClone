import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Image } from 'expo-image';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import type { Content } from '../../types';
import { useTheme } from '../../hooks/useTheme';
import Badge from '../ui/Badge';
import RatingBadge from '../ui/RatingBadge';
import { FONT_SIZE, FONT_WEIGHT, BORDER_RADIUS } from '../../constants/typography';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const CARD_WIDTH_PORTRAIT = 130;
const CARD_WIDTH_LANDSCAPE = 230;
const CARD_WIDTH_FEATURED = SCREEN_WIDTH - 48;

type CardVariant = 'portrait' | 'landscape' | 'featured';

interface ContentCardProps {
  content: Content;
  variant?: CardVariant;
  onPress?: (content: Content) => void;
}

const BLURHASH = 'L6PZfSi_.AyE_3t7t7R**0o#DgR4';

const ContentCard = React.memo(function ContentCard({
  content,
  variant = 'portrait',
  onPress,
}: ContentCardProps) {
  const { colors, isDark } = useTheme();
  const scale = useSharedValue(1);

  const cardWidth =
    variant === 'portrait'
      ? CARD_WIDTH_PORTRAIT
      : variant === 'landscape'
      ? CARD_WIDTH_LANDSCAPE
      : CARD_WIDTH_FEATURED;

  const imageHeight =
    variant === 'portrait' ? 185 : variant === 'landscape' ? 130 : 200;

  const imageUrl =
    variant === 'portrait' ? content.posterUrl : content.bannerUrl;

  const onPressIn = useCallback(() => {
    scale.value = withSpring(0.95, { damping: 15, stiffness: 300 });
  }, [scale]);

  const onPressOut = useCallback(() => {
    scale.value = withSpring(1, { damping: 15, stiffness: 300 });
  }, [scale]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = useCallback(() => {
    onPress?.(content);
  }, [onPress, content]);

  return (
    <Animated.View style={[animStyle, { width: cardWidth }]}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={handlePress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
      >
        {/* Thumbnail */}
        <View
          style={[
            styles.imageContainer,
            {
              width: cardWidth,
              height: imageHeight,
              borderRadius: BORDER_RADIUS.lg,
              backgroundColor: colors.card,
            },
          ]}
        >
          <Image
            source={{ uri: imageUrl }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            placeholder={BLURHASH}
            transition={300}
          />

          {/* Gradient overlay at bottom */}
          <View style={styles.imageOverlay} />

          {/* NEW badge */}
          {content.isNew && (
            <View style={styles.newBadgeContainer}>
              <Badge label="NEW" variant="new" size="sm" />
            </View>
          )}

          {/* Premium lock icon */}
          {content.isPremium && (
            <View style={styles.premiumIcon}>
              <Ionicons name="star" size={12} color="#F59E0B" />
            </View>
          )}

          {/* Play indicator for landscape */}
          {variant === 'landscape' && (
            <View style={styles.playButton}>
              <Ionicons name="play" size={16} color="#FFFFFF" />
            </View>
          )}
        </View>

        {/* Text content */}
        <View style={styles.textContent}>
          <Text
            style={[styles.title, { color: colors.textPrimary }]}
            numberOfLines={2}
          >
            {content.title}
          </Text>

          <View style={styles.metaRow}>
            <Text style={[styles.year, { color: colors.textMuted }]}>
              {content.releaseYear}
            </Text>
            {content.type === 'movie' && content.duration && (
              <Text style={[styles.duration, { color: colors.textMuted }]}>
                {' · '}{Math.floor(content.duration / 60)}h {content.duration % 60}m
              </Text>
            )}
            {content.type === 'series' && content.seasons && (
              <Text style={[styles.duration, { color: colors.textMuted }]}>
                {' · '}{content.seasons}S
              </Text>
            )}
          </View>

          {variant !== 'portrait' && (
            <View style={styles.ratingRow}>
              <RatingBadge rating={content.rating} size="sm" />
            </View>
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  imageContainer: {
    overflow: 'hidden',
    position: 'relative',
  },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 50,
    backgroundColor: 'transparent',
  },
  newBadgeContainer: {
    position: 'absolute',
    top: 8,
    left: 8,
  },
  premiumIcon: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 12,
    padding: 4,
  },
  playButton: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 20,
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContent: {
    marginTop: 8,
    gap: 2,
  },
  title: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    lineHeight: 16,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  year: {
    fontSize: FONT_SIZE.xs,
  },
  duration: {
    fontSize: FONT_SIZE.xs,
  },
  ratingRow: {
    marginTop: 4,
  },
});

export default ContentCard;
