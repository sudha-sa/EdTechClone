import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FONT_SIZE, FONT_WEIGHT } from '../../constants/typography';

interface RatingBadgeProps {
  rating: number;
  size?: 'sm' | 'md' | 'lg';
}

const RatingBadge = React.memo(function RatingBadge({ rating, size = 'md' }: RatingBadgeProps) {
  const getColor = () => {
    if (rating >= 8.5) return '#10B981'; // green
    if (rating >= 7.0) return '#F59E0B'; // amber
    return '#EF4444'; // red
  };

  const iconSize = size === 'sm' ? 10 : size === 'md' ? 12 : 16;
  const fontSize = size === 'sm' ? FONT_SIZE.xs : size === 'md' ? FONT_SIZE.sm : FONT_SIZE.base;
  const px = size === 'sm' ? 6 : 8;
  const py = size === 'sm' ? 2 : 4;

  const color = getColor();

  return (
    <View style={[styles.container, { backgroundColor: color + '20', paddingHorizontal: px, paddingVertical: py }]}>
      <Ionicons name="star" size={iconSize} color={color} />
      <Text style={[styles.text, { color, fontSize }]}>
        {rating.toFixed(1)}
      </Text>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  text: {
    fontWeight: FONT_WEIGHT.bold,
  },
});

export default RatingBadge;
