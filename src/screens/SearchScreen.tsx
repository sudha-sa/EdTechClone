import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  ScrollView,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import type { SearchScreenProps } from '../navigation/types';
import type { Content, Category } from '../types';
import { useSearch } from '../hooks/useContent';
import { useTheme } from '../hooks/useTheme';
import { CATEGORIES } from '../constants/mockData';
import { CATEGORY_GRADIENTS } from '../constants/colors';
import ContentCard from '../components/cards/ContentCard';
import { FONT_SIZE, FONT_WEIGHT, BORDER_RADIUS } from '../constants/typography';

const TRENDING_SEARCHES = [
  'Action', 'Crime Drama', 'Sci-Fi 2025', 'Documentary', 'Award Winner',
  'Bollywood', 'Period Drama', 'Malayalam', 'Fantasy', 'Limited Series',
];

export default function SearchScreen({ navigation }: SearchScreenProps) {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const { results, state, query, setQuery } = useSearch();
  const [isFocused, setIsFocused] = useState(false);

  const handleContentPress = useCallback(
    (content: Content) => {
      navigation.navigate('Detail', { contentId: content.id, title: content.title });
    },
    [navigation],
  );

  const handleCategoryPress = useCallback(
    (category: Category) => {
      setQuery(category.name);
    },
    [setQuery],
  );

  const handleTrendingPress = useCallback(
    (term: string) => {
      setQuery(term);
    },
    [setQuery],
  );

  const renderResultItem = useCallback(
    ({ item }: { item: Content }) => (
      <TouchableOpacity
        style={[styles.resultItem, { backgroundColor: colors.card, borderColor: colors.border }]}
        onPress={() => handleContentPress(item)}
        activeOpacity={0.8}
      >
        <View style={[styles.resultThumb, { backgroundColor: colors.surface }]}>
          <Text style={[styles.resultThumbText, { color: colors.textMuted }]}>
            {item.title[0]}
          </Text>
        </View>
        <View style={styles.resultInfo}>
          <Text style={[styles.resultTitle, { color: colors.textPrimary }]} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={[styles.resultMeta, { color: colors.textSecondary }]}>
            {item.type.charAt(0).toUpperCase() + item.type.slice(1)} · {item.releaseYear} · {item.genres[0]}
          </Text>
          <Text style={[styles.resultDesc, { color: colors.textMuted }]} numberOfLines={2}>
            {item.description}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
      </TouchableOpacity>
    ),
    [colors, handleContentPress],
  );

  const keyExtractor = useCallback((item: Content) => item.id, []);

  const showResults = query.trim().length > 0;
  const isLoading = state === 'loading';
  const noResults = state === 'success' && results.length === 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} translucent backgroundColor="transparent" />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
          Discover
        </Text>
        <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
          Find your next favourite
        </Text>

        {/* Search Bar */}
        <View
          style={[
            styles.searchBar,
            {
              backgroundColor: colors.surface,
              borderColor: isFocused ? colors.primary : colors.border,
            },
          ]}
        >
          <Ionicons
            name="search"
            size={20}
            color={isFocused ? colors.primary : colors.textMuted}
          />
          <TextInput
            style={[styles.searchInput, { color: colors.textPrimary }]}
            value={query}
            onChangeText={setQuery}
            placeholder="Search movies, shows, genres..."
            placeholderTextColor={colors.textMuted}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            returnKeyType="search"
            autoCapitalize="none"
            autoCorrect={false}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          )}
          {isLoading && (
            <View style={[styles.loadingDot, { backgroundColor: colors.primary }]} />
          )}
        </View>
      </View>

      {/* Results */}
      {showResults && (
        <View style={styles.resultsContainer}>
          {/* Loading state */}
          {isLoading && (
            <View style={styles.statusContainer}>
              <Text style={[styles.statusText, { color: colors.textMuted }]}>
                Searching...
              </Text>
            </View>
          )}

          {/* No results */}
          {noResults && (
            <View style={styles.emptyState}>
              <Ionicons name="search-outline" size={56} color={colors.textMuted} />
              <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
                No Results Found
              </Text>
              <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                Try a different keyword or explore categories below
              </Text>
            </View>
          )}

          {/* Results list */}
          {results.length > 0 && (
            <FlatList
              data={results}
              renderItem={renderResultItem}
              keyExtractor={keyExtractor}
              contentContainerStyle={[
                styles.resultsList,
                { paddingBottom: insets.bottom + 90 },
              ]}
              showsVerticalScrollIndicator={false}
              initialNumToRender={8}
              windowSize={5}
              ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
            />
          )}
        </View>
      )}

      {/* Discovery View (no query) */}
      {!showResults && (
        <ScrollView
          contentContainerStyle={[
            styles.discoveryContent,
            { paddingBottom: insets.bottom + 100 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {/* Trending Searches */}
          <View style={styles.trendingSection}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              🔍 Trending Searches
            </Text>
            <View style={styles.trendingChips}>
              {TRENDING_SEARCHES.map(term => (
                <TouchableOpacity
                  key={term}
                  style={[styles.trendingChip, { backgroundColor: colors.surface, borderColor: colors.border }]}
                  onPress={() => handleTrendingPress(term)}
                  activeOpacity={0.75}
                >
                  <Ionicons name="trending-up" size={12} color={colors.primary} />
                  <Text style={[styles.trendingChipText, { color: colors.textSecondary }]}>
                    {term}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Browse Categories */}
          <View style={styles.categoriesSection}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              Browse Categories
            </Text>
            <View style={styles.categoriesGrid}>
              {CATEGORIES.map(cat => (
                <TouchableOpacity
                  key={cat.id}
                  style={styles.categoryCard}
                  onPress={() => handleCategoryPress(cat)}
                  activeOpacity={0.85}
                >
                  <LinearGradient
                    colors={cat.gradientColors as [string, string]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.categoryGradient}
                  >
                    <Ionicons name={cat.icon as any} size={28} color="#fff" />
                    <Text style={styles.categoryName}>{cat.name}</Text>
                    <Text style={styles.categoryCount}>{cat.contentCount} titles</Text>
                  </LinearGradient>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 4,
  },
  headerTitle: {
    fontSize: FONT_SIZE['3xl'],
    fontWeight: FONT_WEIGHT.extrabold,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: FONT_SIZE.md,
    marginBottom: 16,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: BORDER_RADIUS.full,
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderWidth: 1.5,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: FONT_SIZE.base,
    padding: 0,
  },
  loadingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  resultsContainer: {
    flex: 1,
  },
  statusContainer: {
    padding: 24,
    alignItems: 'center',
  },
  statusText: {
    fontSize: FONT_SIZE.md,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
    paddingHorizontal: 32,
    gap: 10,
  },
  emptyTitle: {
    fontSize: FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.bold,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: FONT_SIZE.md,
    textAlign: 'center',
    lineHeight: 22,
  },
  resultsList: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: BORDER_RADIUS.lg,
    gap: 12,
    borderWidth: 1,
  },
  resultThumb: {
    width: 56,
    height: 56,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  resultThumbText: {
    fontSize: FONT_SIZE['2xl'],
    fontWeight: FONT_WEIGHT.bold,
  },
  resultInfo: {
    flex: 1,
    gap: 3,
  },
  resultTitle: {
    fontSize: FONT_SIZE.base,
    fontWeight: FONT_WEIGHT.semibold,
  },
  resultMeta: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.medium,
  },
  resultDesc: {
    fontSize: FONT_SIZE.xs,
    lineHeight: 16,
  },
  discoveryContent: {
    paddingTop: 8,
    gap: 28,
  },
  trendingSection: {
    paddingHorizontal: 16,
    gap: 14,
  },
  sectionTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    letterSpacing: -0.3,
  },
  trendingChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  trendingChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
  },
  trendingChipText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.medium,
  },
  categoriesSection: {
    paddingHorizontal: 16,
    gap: 14,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  categoryCard: {
    width: '47%',
    borderRadius: BORDER_RADIUS.xl,
    overflow: 'hidden',
  },
  categoryGradient: {
    padding: 20,
    gap: 8,
    minHeight: 110,
    justifyContent: 'flex-end',
  },
  categoryName: {
    color: '#fff',
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
  },
  categoryCount: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.medium,
  },
});
