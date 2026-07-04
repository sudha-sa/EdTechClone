import React, { useCallback, useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  FlatList,
  NativeSyntheticEvent,
  NativeScrollEvent,
  StatusBar,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  interpolate,
  withSpring,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { DetailScreenProps } from '../navigation/types';
import type { Episode, CastMember } from '../types';
import { useContentDetail } from '../hooks/useContent';
import { useTheme } from '../hooks/useTheme';
import { toggleWatchlist } from '../services/profileService';
import Badge from '../components/ui/Badge';
import RatingBadge from '../components/ui/RatingBadge';
import ContentCard from '../components/cards/ContentCard';
import { SkeletonDetail } from '../components/skeleton/SkeletonLoader';
import { FONT_SIZE, FONT_WEIGHT, BORDER_RADIUS } from '../constants/typography';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const HERO_HEIGHT = 320;
const HEADER_SOLID_AFTER = 200;
const BLURHASH = 'L6PZfSi_.AyE_3t7t7R**0o#DgR4';

const AnimatedScrollView = Animated.createAnimatedComponent(ScrollView);

export default function DetailScreen({ route, navigation }: DetailScreenProps) {
  const { contentId } = route.params;
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const { content, related, state, error, refresh } = useContentDetail(contentId);

  const scrollY = useSharedValue(0);
  const [isInWatchlist, setIsInWatchlist] = useState(false);
  const [watchlistLoading, setWatchlistLoading] = useState(false);
  const heartScale = useSharedValue(1);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  // Animated header background opacity
  const headerBgStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [HEADER_SOLID_AFTER * 0.5, HEADER_SOLID_AFTER], [0, 1], 'clamp'),
    backgroundColor: colors.background,
  }));

  // Animated header title opacity
  const headerTitleStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [HEADER_SOLID_AFTER * 0.7, HEADER_SOLID_AFTER], [0, 1], 'clamp'),
  }));

  // Hero parallax
  const heroParallaxStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(scrollY.value, [0, HERO_HEIGHT], [0, -HERO_HEIGHT * 0.4], 'clamp'),
      },
    ],
  }));

  const heartAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: heartScale.value }],
  }));

  const handleWatchlist = useCallback(async () => {
    heartScale.value = withSpring(1.4, { damping: 10, stiffness: 400 }, () => {
      heartScale.value = withSpring(1, { damping: 12, stiffness: 300 });
    });
    setIsInWatchlist(prev => !prev);
    try {
      await toggleWatchlist(contentId, !isInWatchlist);
    } catch {
      setIsInWatchlist(prev => !prev);
    }
  }, [contentId, isInWatchlist, heartScale]);

  const handleContentPress = useCallback(
    (c: typeof related[0]) => {
      navigation.replace('Detail', { contentId: c.id, title: c.title });
    },
    [navigation],
  );

  const isLoading = state === 'idle' || state === 'loading';
  const isError = state === 'error';

  const HEADER_HEIGHT = 56 + insets.top;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Floating Header */}
      <View style={[styles.floatingHeader, { height: HEADER_HEIGHT, paddingTop: insets.top }]}>
        <Animated.View style={[StyleSheet.absoluteFill, headerBgStyle]} />
        <View style={[StyleSheet.absoluteFill, { height: StyleSheet.hairlineWidth, top: HEADER_HEIGHT - 1 }]} />
        <View style={styles.headerContent}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backBtn}
            activeOpacity={0.8}
          >
            <Ionicons name="chevron-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>

          <Animated.View style={[styles.headerTitleContainer, headerTitleStyle]}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {content?.title ?? route.params.title}
            </Text>
          </Animated.View>

          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.headerActionBtn} activeOpacity={0.8}>
              <Ionicons name="share-social-outline" size={20} color="#FFFFFF" />
            </TouchableOpacity>
            <Animated.View style={heartAnimStyle}>
              <TouchableOpacity
                style={[styles.headerActionBtn, isInWatchlist && { backgroundColor: colors.accent + '30' }]}
                onPress={handleWatchlist}
                activeOpacity={0.8}
              >
                <Ionicons
                  name={isInWatchlist ? 'heart' : 'heart-outline'}
                  size={20}
                  color={isInWatchlist ? '#DB2777' : '#FFFFFF'}
                />
              </TouchableOpacity>
            </Animated.View>
          </View>
        </View>
      </View>

      {/* Loading */}
      {isLoading && (
        <ScrollView contentContainerStyle={{ paddingTop: HEADER_HEIGHT }}>
          <SkeletonDetail />
        </ScrollView>
      )}

      {/* Error */}
      {isError && (
        <View style={[styles.errorContainer, { paddingTop: HEADER_HEIGHT + 40 }]}>
          <Ionicons name="warning-outline" size={52} color={colors.textMuted} />
          <Text style={[styles.errorTitle, { color: colors.textPrimary }]}>
            Failed to Load
          </Text>
          <TouchableOpacity
            style={[styles.retryBtn, { backgroundColor: colors.primary }]}
            onPress={refresh}
          >
            <Text style={styles.retryText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Main Content */}
      {content && (
        <AnimatedScrollView
          onScroll={scrollHandler}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
        >
          {/* Hero Banner */}
          <View style={[styles.heroContainer, { height: HERO_HEIGHT }]}>
            <Animated.View style={[StyleSheet.absoluteFill, heroParallaxStyle]}>
              <Image
                source={{ uri: content.bannerUrl }}
                style={StyleSheet.absoluteFill}
                contentFit="cover"
                placeholder={BLURHASH}
                transition={400}
              />
            </Animated.View>
            <LinearGradient
              colors={['transparent', 'rgba(8,8,24,0.6)', colors.background]}
              locations={[0.3, 0.7, 1]}
              style={StyleSheet.absoluteFill}
            />

            {/* Floating info at bottom of hero */}
            <View style={styles.heroBottomInfo}>
              <View style={styles.qualityRow}>
                {content.quality.map(q => (
                  <View key={q} style={[styles.qualityTag, { borderColor: colors.border }]}>
                    <Text style={[styles.qualityText, { color: colors.textSecondary }]}>{q}</Text>
                  </View>
                ))}
                <View style={[styles.qualityTag, { borderColor: colors.border }]}>
                  <Text style={[styles.qualityText, { color: colors.textSecondary }]}>
                    {content.contentRating}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* Content Info */}
          <View style={styles.infoSection}>
            {/* Title & Meta */}
            <Text style={[styles.title, { color: colors.textPrimary }]}>
              {content.title}
            </Text>
            <Text style={[styles.tagline, { color: colors.primary }]}>
              "{content.tagline}"
            </Text>

            {/* Meta row */}
            <View style={styles.metaRow}>
              <RatingBadge rating={content.rating} size="md" />
              <Text style={[styles.metaDot, { color: colors.textMuted }]}>•</Text>
              <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                {content.releaseYear}
              </Text>
              {content.duration && (
                <>
                  <Text style={[styles.metaDot, { color: colors.textMuted }]}>•</Text>
                  <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                    {Math.floor(content.duration / 60)}h {content.duration % 60}m
                  </Text>
                </>
              )}
              {content.seasons && (
                <>
                  <Text style={[styles.metaDot, { color: colors.textMuted }]}>•</Text>
                  <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                    {content.seasons} Season{content.seasons > 1 ? 's' : ''}
                  </Text>
                </>
              )}
            </View>

            {/* Genre badges */}
            <View style={styles.genreRow}>
              {content.genres.map(g => (
                <Badge key={g} label={g} variant="genre" size="md" />
              ))}
            </View>

            {/* CTA buttons */}
            <View style={styles.ctaRow}>
              <TouchableOpacity style={styles.playBtn} activeOpacity={0.85}>
                <LinearGradient
                  colors={[colors.primary, colors.accent]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.playBtnGradient}
                >
                  <Ionicons name="play" size={20} color="#fff" />
                  <Text style={styles.playBtnText}>
                    {content.type === 'series' ? 'Watch S1 E1' : 'Watch Now'}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.secondaryBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
                onPress={handleWatchlist}
                activeOpacity={0.85}
              >
                <Ionicons
                  name={isInWatchlist ? 'checkmark' : 'add'}
                  size={18}
                  color={colors.textPrimary}
                />
                <Text style={[styles.secondaryBtnText, { color: colors.textPrimary }]}>
                  {isInWatchlist ? 'Added' : 'Watchlist'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Description */}
            <Text style={[styles.description, { color: colors.textSecondary }]}>
              {content.description}
            </Text>

            {/* Details Grid */}
            <View style={[styles.detailsGrid, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <DetailGridItem
                label="Director"
                value={content.director}
                colors={colors}
              />
              <View style={[styles.gridDivider, { backgroundColor: colors.border }]} />
              <DetailGridItem
                label="Language"
                value={content.language}
                colors={colors}
              />
              <View style={[styles.gridDivider, { backgroundColor: colors.border }]} />
              <DetailGridItem
                label="Type"
                value={content.type.charAt(0).toUpperCase() + content.type.slice(1)}
                colors={colors}
              />
              <View style={[styles.gridDivider, { backgroundColor: colors.border }]} />
              <DetailGridItem
                label="Category"
                value={content.category}
                colors={colors}
              />
            </View>

            {/* Tags */}
            <View style={styles.tagsRow}>
              {content.tags.map(tag => (
                <View key={tag} style={[styles.tag, { backgroundColor: colors.surface }]}>
                  <Text style={[styles.tagText, { color: colors.textSecondary }]}>#{tag}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Cast Section */}
          {content.cast.length > 0 && (
            <CastSection cast={content.cast} colors={colors} />
          )}

          {/* Episodes Section */}
          {content.episodes && content.episodes.length > 0 && (
            <EpisodesSection episodes={content.episodes} colors={colors} />
          )}

          {/* Related Content */}
          {related.length > 0 && (
            <View style={styles.relatedSection}>
              <View style={styles.sectionHeader}>
                <View style={[styles.sectionAccent, { backgroundColor: colors.primary }]} />
                <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                  More Like This
                </Text>
              </View>
              <FlatList
                data={related}
                horizontal
                showsHorizontalScrollIndicator={false}
                keyExtractor={item => item.id}
                renderItem={({ item }) => (
                  <View style={{ marginRight: 12, marginLeft: item === related[0] ? 16 : 0 }}>
                    <ContentCard content={item} variant="portrait" onPress={handleContentPress} />
                  </View>
                )}
                initialNumToRender={3}
                windowSize={3}
              />
            </View>
          )}
        </AnimatedScrollView>
      )}
    </View>
  );
}

// ─── Sub-components ────────────────────────────────────────────────────────────

function DetailGridItem({
  label,
  value,
  colors,
}: {
  label: string;
  value: string;
  colors: ReturnType<typeof useTheme>['colors'];
}) {
  return (
    <View style={styles.gridItem}>
      <Text style={[styles.gridLabel, { color: colors.textMuted }]}>{label}</Text>
      <Text style={[styles.gridValue, { color: colors.textPrimary }]} numberOfLines={2}>
        {value}
      </Text>
    </View>
  );
}

function CastSection({
  cast,
  colors,
}: {
  cast: CastMember[];
  colors: ReturnType<typeof useTheme>['colors'];
}) {
  return (
    <View style={styles.castSection}>
      <View style={[styles.sectionHeader, { paddingHorizontal: 16 }]}>
        <View style={[styles.sectionAccent, { backgroundColor: colors.primary }]} />
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Cast & Crew</Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.castScroll}
      >
        {cast.map(member => (
          <View key={member.id} style={styles.castItem}>
            <View style={[styles.castAvatarBg, { borderColor: colors.border }]}>
              <Image
                source={{ uri: member.imageUrl }}
                style={styles.castAvatar}
                contentFit="cover"
                placeholder={BLURHASH}
                transition={300}
              />
            </View>
            <Text style={[styles.castName, { color: colors.textPrimary }]} numberOfLines={2}>
              {member.name}
            </Text>
            <Text style={[styles.castRole, { color: colors.textMuted }]} numberOfLines={1}>
              {member.role}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

function EpisodesSection({
  episodes,
  colors,
}: {
  episodes: Episode[];
  colors: ReturnType<typeof useTheme>['colors'];
}) {
  return (
    <View style={styles.episodesSection}>
      <View style={[styles.sectionHeader, { paddingHorizontal: 16 }]}>
        <View style={[styles.sectionAccent, { backgroundColor: colors.primary }]} />
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Episodes</Text>
      </View>
      {episodes.slice(0, 6).map(ep => (
        <TouchableOpacity
          key={ep.id}
          style={[styles.episodeRow, { backgroundColor: colors.card, borderColor: colors.border }]}
          activeOpacity={0.8}
        >
          <View style={[styles.epThumbnail, { backgroundColor: colors.surface }]}>
            <Image
              source={{ uri: ep.thumbnailUrl }}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              placeholder={BLURHASH}
              transition={200}
            />
            {/* Watch progress overlay */}
            {ep.watchProgress > 0 && (
              <View style={styles.epProgressBar}>
                <View
                  style={[
                    styles.epProgressFill,
                    { backgroundColor: colors.primary, width: `${ep.watchProgress * 100}%` },
                  ]}
                />
              </View>
            )}
            {ep.isWatched && (
              <View style={styles.watchedOverlay}>
                <Ionicons name="checkmark-circle" size={22} color="#10B981" />
              </View>
            )}
          </View>
          <View style={styles.epInfo}>
            <Text style={[styles.epNumber, { color: colors.textMuted }]}>
              E{ep.number}
            </Text>
            <Text style={[styles.epTitle, { color: colors.textPrimary }]} numberOfLines={2}>
              {ep.title}
            </Text>
            <Text style={[styles.epDuration, { color: colors.textMuted }]}>
              {ep.duration} min
            </Text>
          </View>
          <Ionicons name="play-circle" size={32} color={colors.primary} />
        </TouchableOpacity>
      ))}
      {episodes.length > 6 && (
        <TouchableOpacity style={[styles.showMoreBtn, { borderColor: colors.border }]}>
          <Text style={[styles.showMoreText, { color: colors.primary }]}>
            Show all {episodes.length} episodes
          </Text>
          <Ionicons name="chevron-down" size={16} color={colors.primary} />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  floatingHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    overflow: 'hidden',
  },
  headerContent: {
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
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleContainer: {
    flex: 1,
  },
  headerTitle: {
    color: '#fff',
    fontSize: FONT_SIZE.base,
    fontWeight: FONT_WEIGHT.bold,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  headerActionBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 32,
  },
  errorTitle: {
    fontSize: FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.bold,
  },
  retryBtn: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    marginTop: 8,
  },
  retryText: {
    color: '#fff',
    fontWeight: FONT_WEIGHT.semibold,
    fontSize: FONT_SIZE.base,
  },
  heroContainer: {
    position: 'relative',
    overflow: 'hidden',
  },
  heroBottomInfo: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
  },
  qualityRow: {
    flexDirection: 'row',
    gap: 8,
  },
  qualityTag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  qualityText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
  },
  infoSection: {
    paddingHorizontal: 16,
    paddingTop: 4,
    gap: 14,
  },
  title: {
    fontSize: FONT_SIZE['3xl'],
    fontWeight: FONT_WEIGHT.extrabold,
    letterSpacing: -0.5,
    lineHeight: 36,
  },
  tagline: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.medium,
    fontStyle: 'italic',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  metaDot: {
    fontSize: FONT_SIZE.base,
  },
  metaText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.medium,
  },
  genreRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  ctaRow: {
    flexDirection: 'row',
    gap: 12,
  },
  playBtn: {
    flex: 1,
    borderRadius: BORDER_RADIUS.full,
    overflow: 'hidden',
  },
  playBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
  },
  playBtnText: {
    color: '#fff',
    fontSize: FONT_SIZE.base,
    fontWeight: FONT_WEIGHT.bold,
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
  },
  secondaryBtnText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
  },
  description: {
    fontSize: FONT_SIZE.md,
    lineHeight: 24,
  },
  detailsGrid: {
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
    overflow: 'hidden',
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  gridItem: {
    width: '50%',
    padding: 14,
  },
  gridDivider: {
    width: StyleSheet.hairlineWidth,
  },
  gridLabel: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.medium,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  gridValue: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
  },
  tagsRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: BORDER_RADIUS.full,
  },
  tagText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.medium,
  },
  castSection: {
    marginTop: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
    marginTop: 8,
  },
  sectionAccent: {
    width: 4,
    height: 18,
    borderRadius: 2,
  },
  sectionTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    letterSpacing: -0.3,
  },
  castScroll: {
    paddingHorizontal: 16,
    gap: 16,
  },
  castItem: {
    width: 80,
    alignItems: 'center',
    gap: 6,
  },
  castAvatarBg: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 2,
    overflow: 'hidden',
  },
  castAvatar: {
    width: '100%',
    height: '100%',
  },
  castName: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
    textAlign: 'center',
  },
  castRole: {
    fontSize: FONT_SIZE.xs,
    textAlign: 'center',
  },
  episodesSection: {
    marginTop: 8,
  },
  episodeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: 16,
    marginBottom: 10,
    borderRadius: BORDER_RADIUS.lg,
    padding: 12,
    borderWidth: 1,
  },
  epThumbnail: {
    width: 100,
    height: 60,
    borderRadius: BORDER_RADIUS.md,
    overflow: 'hidden',
    position: 'relative',
  },
  epProgressBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  epProgressFill: {
    height: 3,
    borderRadius: 1.5,
  },
  watchedOverlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  epInfo: {
    flex: 1,
    gap: 2,
  },
  epNumber: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.medium,
  },
  epTitle: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    lineHeight: 18,
  },
  epDuration: {
    fontSize: FONT_SIZE.xs,
  },
  showMoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginHorizontal: 16,
    paddingVertical: 12,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    marginTop: 4,
  },
  showMoreText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
  },
  relatedSection: {
    marginTop: 12,
    paddingBottom: 8,
  },
});
