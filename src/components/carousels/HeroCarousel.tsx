import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  FlatList,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolate,
  Easing,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import type { Content } from '../../types';
import { useTheme } from '../../hooks/useTheme';
import Badge from '../ui/Badge';
import RatingBadge from '../ui/RatingBadge';
import { FONT_SIZE, FONT_WEIGHT } from '../../constants/typography';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const HERO_HEIGHT = 500;
const BLURHASH = 'L6PZfSi_.AyE_3t7t7R**0o#DgR4';

interface HeroCarouselProps {
  items: Content[];
  onItemPress: (content: Content) => void;
}

function DotIndicator({ count, activeIndex }: { count: number; activeIndex: number }) {
  return (
    <View style={styles.dotsContainer}>
      {Array.from({ length: count }).map((_, i) => (
        <DotItem key={i} isActive={i === activeIndex} />
      ))}
    </View>
  );
}

function DotItem({ isActive }: { isActive: boolean }) {
  const width = useSharedValue(isActive ? 24 : 6);

  useEffect(() => {
    width.value = withTiming(isActive ? 24 : 6, {
      duration: 300,
      easing: Easing.out(Easing.ease),
    });
  }, [isActive, width]);

  const style = useAnimatedStyle(() => ({
    width: width.value,
  }));

  return (
    <Animated.View
      style={[
        styles.dot,
        style,
        { backgroundColor: isActive ? '#7C3AED' : 'rgba(255,255,255,0.4)' },
      ]}
    />
  );
}

const HeroItem = React.memo(function HeroItem({
  item,
  onPress,
}: {
  item: Content;
  onPress: (c: Content) => void;
}) {
  const { colors } = useTheme();

  const handlePress = useCallback(() => onPress(item), [onPress, item]);

  return (
    <View style={styles.heroItem}>
      <Image
        source={{ uri: item.bannerUrl }}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        placeholder={BLURHASH}
        transition={400}
      />

      {/* Deep gradient overlay */}
      <LinearGradient
        colors={[
          'transparent',
          'rgba(8,8,24,0.5)',
          'rgba(8,8,24,0.85)',
          '#080818',
        ]}
        locations={[0, 0.4, 0.75, 1]}
        style={StyleSheet.absoluteFill}
      />

      {/* Top: content rating */}
      <View style={styles.topMeta}>
        <View style={styles.ratingPill}>
          <Text style={styles.contentRating}>{item.contentRating}</Text>
        </View>
        {item.quality.includes('4K') && (
          <View style={[styles.ratingPill, { backgroundColor: '#F59E0B' }]}>
            <Text style={[styles.contentRating, { color: '#000' }]}>4K</Text>
          </View>
        )}
      </View>

      {/* Bottom: info */}
      <View style={styles.heroInfo}>
        {item.isNew && (
          <View style={styles.newTagRow}>
            <Badge label="NEW" variant="new" size="sm" />
          </View>
        )}
        <Text style={styles.heroTitle} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={styles.heroTagline} numberOfLines={1}>
          {item.tagline}
        </Text>

        <View style={styles.genreRow}>
          {item.genres.slice(0, 3).map(g => (
            <Badge key={g} label={g} variant="genre" size="sm" />
          ))}
          <RatingBadge rating={item.rating} size="sm" />
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.playBtn}
            onPress={handlePress}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['#7C3AED', '#DB2777']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.playBtnGradient}
            >
              <Ionicons name="play" size={18} color="#fff" />
              <Text style={styles.playBtnText}>Watch Now</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: 'rgba(255,255,255,0.12)' }]}
            activeOpacity={0.8}
          >
            <Ionicons name="add" size={22} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: 'rgba(255,255,255,0.12)' }]}
            activeOpacity={0.8}
          >
            <Ionicons name="information-circle-outline" size={22} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
});

export default function HeroCarousel({ items, onItemPress }: HeroCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const autoScrollTimer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const currentIndexRef = useRef(0);

  const startAutoScroll = useCallback(() => {
    autoScrollTimer.current = setInterval(() => {
      const nextIndex = (currentIndexRef.current + 1) % items.length;
      currentIndexRef.current = nextIndex;
      flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
      setActiveIndex(nextIndex);
    }, 4500);
  }, [items.length]);

  useEffect(() => {
    startAutoScroll();
    return () => {
      if (autoScrollTimer.current) clearInterval(autoScrollTimer.current);
    };
  }, [startAutoScroll]);

  const onScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
      if (index !== currentIndexRef.current) {
        currentIndexRef.current = index;
        setActiveIndex(index);
      }
    },
    [],
  );

  const onScrollBeginDrag = useCallback(() => {
    if (autoScrollTimer.current) clearInterval(autoScrollTimer.current);
  }, []);

  const onScrollEndDrag = useCallback(() => {
    startAutoScroll();
  }, [startAutoScroll]);

  const renderItem = useCallback(
    ({ item }: { item: Content }) => (
      <HeroItem item={item} onPress={onItemPress} />
    ),
    [onItemPress],
  );

  const keyExtractor = useCallback((item: Content) => item.id, []);

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={items}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        onScrollBeginDrag={onScrollBeginDrag}
        onScrollEndDrag={onScrollEndDrag}
        scrollEventThrottle={16}
        initialNumToRender={2}
        windowSize={3}
        getItemLayout={(_, index) => ({
          length: SCREEN_WIDTH,
          offset: SCREEN_WIDTH * index,
          index,
        })}
      />

      <DotIndicator count={items.length} activeIndex={activeIndex} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: HERO_HEIGHT,
  },
  heroItem: {
    width: SCREEN_WIDTH,
    height: HERO_HEIGHT,
    position: 'relative',
  },
  topMeta: {
    position: 'absolute',
    top: 60,
    right: 16,
    flexDirection: 'row',
    gap: 6,
  },
  ratingPill: {
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  contentRating: {
    color: '#fff',
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.bold,
  },
  heroInfo: {
    position: 'absolute',
    bottom: 80,
    left: 16,
    right: 16,
    gap: 10,
  },
  newTagRow: {
    flexDirection: 'row',
  },
  heroTitle: {
    fontSize: FONT_SIZE['3xl'],
    fontWeight: FONT_WEIGHT.extrabold,
    color: '#FFFFFF',
    lineHeight: 36,
    letterSpacing: -0.5,
  },
  heroTagline: {
    fontSize: FONT_SIZE.md,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: FONT_WEIGHT.medium,
    fontStyle: 'italic',
  },
  genreRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
  },
  playBtn: {
    flex: 1,
    maxWidth: 200,
    borderRadius: 28,
    overflow: 'hidden',
  },
  playBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    paddingHorizontal: 20,
  },
  playBtnText: {
    color: '#fff',
    fontSize: FONT_SIZE.base,
    fontWeight: FONT_WEIGHT.bold,
  },
  actionBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotsContainer: {
    position: 'absolute',
    bottom: 48,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    alignItems: 'center',
  },
  dot: {
    height: 4,
    borderRadius: 2,
  },
});
