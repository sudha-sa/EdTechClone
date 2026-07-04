import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { GENRE_COLORS } from '../../constants/colors';
import { FONT_SIZE, FONT_WEIGHT, BORDER_RADIUS } from '../../constants/typography';

interface BadgeProps {
  label: string;
  variant?: 'genre' | 'quality' | 'rating' | 'new' | 'premium';
  size?: 'sm' | 'md';
}

const Badge = React.memo(function Badge({ label, variant = 'genre', size = 'sm' }: BadgeProps) {
  const { isDark } = useTheme();

  const getBgColor = () => {
    switch (variant) {
      case 'genre':
        return (GENRE_COLORS[label] ?? '#7C3AED') + '30';
      case 'quality':
        return '#F59E0B20';
      case 'rating':
        return '#10B98120';
      case 'new':
        return '#7C3AED';
      case 'premium':
        return '#F59E0B';
      default:
        return '#47556930';
    }
  };

  const getTextColor = () => {
    switch (variant) {
      case 'genre':
        return GENRE_COLORS[label] ?? '#A78BFA';
      case 'quality':
        return '#F59E0B';
      case 'rating':
        return '#10B981';
      case 'new':
        return '#FFFFFF';
      case 'premium':
        return '#000000';
      default:
        return isDark ? '#94A3B8' : '#475569';
    }
  };

  const padding = size === 'sm'
    ? { paddingHorizontal: 8, paddingVertical: 3 }
    : { paddingHorizontal: 12, paddingVertical: 5 };

  const fontSize = size === 'sm' ? FONT_SIZE.xs : FONT_SIZE.sm;

  return (
    <View style={[styles.badge, padding, { backgroundColor: getBgColor(), borderRadius: BORDER_RADIUS.full }]}>
      <Text style={[styles.text, { color: getTextColor(), fontSize }]}>
        {label}
      </Text>
    </View>
  );
});

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
  },
  text: {
    fontWeight: FONT_WEIGHT.semibold,
    letterSpacing: 0.3,
  },
});

export default Badge;
