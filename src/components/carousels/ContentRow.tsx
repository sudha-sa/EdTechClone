import React, { useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import type { Content } from '../../types';
import { useTheme } from '../../hooks/useTheme';
import ContentCard from '../cards/ContentCard';
import { Ionicons } from '@expo/vector-icons';
import { FONT_SIZE, FONT_WEIGHT } from '../../constants/typography';

interface ContentRowProps {
  title: string;
  data: Content[];
  variant?: 'portrait' | 'landscape';
  onItemPress: (content: Content) => void;
  onSeeAll?: () => void;
}

const ContentRow = React.memo(function ContentRow({
  title,
  data,
  variant = 'portrait',
  onItemPress,
  onSeeAll,
}: ContentRowProps) {
  const { colors } = useTheme();

  const renderItem = useCallback(
    ({ item }: { item: Content }) => (
      <View style={styles.itemWrapper}>
        <ContentCard content={item} variant={variant} onPress={onItemPress} />
      </View>
    ),
    [variant, onItemPress],
  );

  const keyExtractor = useCallback((item: Content) => item.id, []);

  if (!data.length) return null;

  return (
    <View style={styles.container}>
      {/* Section Header */}
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={[styles.titleAccent, { backgroundColor: colors.primary }]} />
          <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
        </View>
        {onSeeAll && (
          <TouchableOpacity
            style={styles.seeAllBtn}
            onPress={onSeeAll}
            activeOpacity={0.7}
          >
            <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
            <Ionicons name="chevron-forward" size={14} color={colors.primary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Horizontal List */}
      <FlatList
        data={data}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        initialNumToRender={4}
        windowSize={5}
        maxToRenderPerBatch={4}
        removeClippedSubviews
        getItemLayout={
          variant === 'portrait'
            ? (_, index) => ({
                length: 130 + 12,
                offset: (130 + 12) * index,
                index,
              })
            : undefined
        }
      />
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    marginBottom: 28,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 14,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  titleAccent: {
    width: 4,
    height: 18,
    borderRadius: 2,
  },
  title: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    letterSpacing: -0.3,
  },
  seeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  seeAll: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
  },
  listContent: {
    paddingHorizontal: 16,
  },
  itemWrapper: {
    marginRight: 12,
  },
});

export default ContentRow;
