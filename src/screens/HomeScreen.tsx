import React, { useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { Content } from '../types';
import type { HomeScreenProps } from '../navigation/types';
import { useHomeContent } from '../hooks/useContent';
import { useTheme } from '../hooks/useTheme';
import HeroCarousel from '../components/carousels/HeroCarousel';
import ContentRow from '../components/carousels/ContentRow';
import GlassHeader from '../components/layout/GlassHeader';
import {
  SkeletonHero,
  SkeletonRow,
} from '../components/skeleton/SkeletonLoader';
import { FONT_SIZE, FONT_WEIGHT } from '../constants/typography';

export default function HomeScreen({ navigation }: HomeScreenProps) {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const { data, state, error, refresh } = useHomeContent();

  const isLoading = state === 'loading' || state === 'idle';
  const isError = state === 'error';
  const isRefreshing = state === 'loading' && data !== null;

  const handleContentPress = useCallback(
    (content: Content) => {
      navigation.navigate('Detail', {
        contentId: content.id,
        title: content.title,
      });
    },
    [navigation],
  );

  const handleSeeAll = useCallback(() => {
    navigation.navigate('Search');
  }, [navigation]);

  const rightActions = (
    <View style={styles.headerRight}>
      <TouchableOpacity style={[styles.headerBtn, { backgroundColor: colors.surface }]}>
        <Ionicons name="notifications-outline" size={20} color={colors.textPrimary} />
      </TouchableOpacity>
      <TouchableOpacity style={[styles.headerBtn, { backgroundColor: colors.surface }]}>
        <Ionicons name="person-circle-outline" size={22} color={colors.textPrimary} />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        translucent
        backgroundColor="transparent"
      />

      {/* Header */}
      <GlassHeader rightActions={rightActions} transparent />

      {/* Error State */}
      {isError && !data && (
        <View style={[styles.errorContainer, { paddingTop: insets.top + 60 }]}>
          <Ionicons name="cloud-offline-outline" size={64} color={colors.textMuted} />
          <Text style={[styles.errorTitle, { color: colors.textPrimary }]}>
            Connection Lost
          </Text>
          <Text style={[styles.errorSubtitle, { color: colors.textSecondary }]}>
            We couldn't load your content. Check your internet connection and try again.
          </Text>
          <TouchableOpacity
            style={[styles.retryBtn, { backgroundColor: colors.primary }]}
            onPress={refresh}
            activeOpacity={0.8}
          >
            <Ionicons name="refresh" size={18} color="#fff" />
            <Text style={styles.retryText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Loading Skeleton */}
      {isLoading && !data && (
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingTop: insets.top + 56, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
        >
          <SkeletonHero />
          <View style={{ height: 24 }} />
          <SkeletonRow count={4} />
          <View style={{ height: 16 }} />
          <SkeletonRow count={3} landscape />
          <View style={{ height: 16 }} />
          <SkeletonRow count={4} />
        </ScrollView>
      )}

      {/* Main Content */}
      {data && (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingTop: insets.top + 56, paddingBottom: insets.bottom + 90 },
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={refresh}
              tintColor={colors.primary}
              colors={[colors.primary]}
              progressViewOffset={insets.top + 56}
            />
          }
        >
          {/* Hero Carousel */}
          <HeroCarousel
            items={data.featured}
            onItemPress={handleContentPress}
          />

          <View style={{ height: 28 }} />

          {/* Category Pills */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryScroll}
          >
            {data.categories.slice(0, 8).map(cat => (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.categoryPill,
                  { backgroundColor: cat.color + '18', borderColor: cat.color + '40' },
                ]}
                activeOpacity={0.75}
              >
                <Ionicons name={cat.icon as any} size={14} color={cat.color} />
                <Text style={[styles.categoryPillText, { color: cat.color }]}>
                  {cat.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View style={{ height: 24 }} />

          {/* Continue Watching */}
          {data.continueWatching.length > 0 && (
            <ContinueWatchingRow
              data={data.continueWatching}
              onItemPress={handleContentPress}
              colors={colors}
            />
          )}

          {/* Trending Now */}
          <ContentRow
            title="🔥 Trending Now"
            data={data.trending}
            variant="portrait"
            onItemPress={handleContentPress}
            onSeeAll={handleSeeAll}
          />

          {/* New Releases */}
          <ContentRow
            title="✨ New Releases"
            data={data.newReleases}
            variant="landscape"
            onItemPress={handleContentPress}
            onSeeAll={handleSeeAll}
          />

          {/* Premium Picks */}
          {data.premiumContent.length > 0 && (
            <ContentRow
              title="⭐ Premium Picks"
              data={data.premiumContent}
              variant="portrait"
              onItemPress={handleContentPress}
              onSeeAll={handleSeeAll}
            />
          )}

          {/* Action & Thrillers */}
          <ContentRow
            title="💥 Action & Thrillers"
            data={data.actionMovies}
            variant="landscape"
            onItemPress={handleContentPress}
            onSeeAll={handleSeeAll}
          />

          {/* Docs & Series */}
          <ContentRow
            title="🎬 Series & Documentaries"
            data={data.documentariesAndSeries}
            variant="portrait"
            onItemPress={handleContentPress}
            onSeeAll={handleSeeAll}
          />
        </ScrollView>
      )}
    </View>
  );
}

// ─── Continue Watching Row (inline component) ─────────────────────────────────
function ContinueWatchingRow({
  data,
  onItemPress,
  colors,
}: {
  data: Content[];
  onItemPress: (c: Content) => void;
  colors: ReturnType<typeof useTheme>['colors'];
}) {
  return (
    <View style={styles.continueSection}>
      <View style={styles.continueSectionHeader}>
        <View style={[styles.titleAccent, { backgroundColor: colors.accent }]} />
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          Continue Watching
        </Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 14 }}
      >
        {data.map(item => (
          <TouchableOpacity
            key={item.id}
            style={[styles.continueCard, { backgroundColor: colors.card }]}
            onPress={() => onItemPress(item)}
            activeOpacity={0.85}
          >
            <View
              style={[styles.continueThumb, { backgroundColor: colors.surface }]}
            >
              <Text style={[styles.continuePlaceholder, { color: colors.textMuted }]}>
                {item.title[0]}
              </Text>
            </View>
            <View style={styles.continueInfo}>
              <Text
                style={[styles.continueTitle, { color: colors.textPrimary }]}
                numberOfLines={1}
              >
                {item.title}
              </Text>
              <Text style={[styles.continueSubtitle, { color: colors.textSecondary }]}>
                {item.type === 'series' ? `S1 · E4` : '1h 12m remaining'}
              </Text>
              {/* Progress bar */}
              <View style={[styles.progressBg, { backgroundColor: colors.surface }]}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      backgroundColor: colors.primary,
                      width: `${item.type === 'series' ? 42 : 65}%`,
                    },
                  ]}
                />
              </View>
            </View>
            <View style={[styles.continuePlayBtn, { backgroundColor: colors.primary }]}>
              <Ionicons name="play" size={14} color="#fff" />
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
      <View style={{ height: 24 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {},
  headerRight: {
    flexDirection: 'row',
    gap: 8,
  },
  headerBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 12,
  },
  errorTitle: {
    fontSize: FONT_SIZE['2xl'],
    fontWeight: FONT_WEIGHT.bold,
    textAlign: 'center',
    marginTop: 8,
  },
  errorSubtitle: {
    fontSize: FONT_SIZE.md,
    textAlign: 'center',
    lineHeight: 22,
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 28,
    marginTop: 12,
  },
  retryText: {
    color: '#fff',
    fontSize: FONT_SIZE.base,
    fontWeight: FONT_WEIGHT.semibold,
  },
  categoryScroll: {
    paddingHorizontal: 16,
    gap: 10,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  categoryPillText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
  },
  continueSection: {},
  continueSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    marginBottom: 14,
  },
  titleAccent: {
    width: 4,
    height: 18,
    borderRadius: 2,
  },
  sectionTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    letterSpacing: -0.3,
  },
  continueCard: {
    width: 280,
    flexDirection: 'row',
    borderRadius: 14,
    padding: 12,
    gap: 12,
    alignItems: 'center',
  },
  continueThumb: {
    width: 60,
    height: 60,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continuePlaceholder: {
    fontSize: FONT_SIZE['2xl'],
    fontWeight: FONT_WEIGHT.bold,
  },
  continueInfo: {
    flex: 1,
    gap: 4,
  },
  continueTitle: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
  },
  continueSubtitle: {
    fontSize: FONT_SIZE.xs,
  },
  progressBg: {
    height: 3,
    borderRadius: 2,
    marginTop: 4,
    width: '100%',
  },
  progressFill: {
    height: 3,
    borderRadius: 2,
  },
  continuePlayBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
