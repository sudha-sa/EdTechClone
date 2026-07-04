import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  StatusBar,
  Alert,
  Pressable,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { ProfileScreenProps } from '../navigation/types';
import type { UserProfile, WatchHistoryItem } from '../types';
import { getUserProfile, getWatchHistory } from '../services/profileService';
import { useTheme } from '../hooks/useTheme';
import { SkeletonProfile } from '../components/skeleton/SkeletonLoader';
import { FONT_SIZE, FONT_WEIGHT, BORDER_RADIUS } from '../constants/typography';

const BLURHASH = 'L6PZfSi_.AyE_3t7t7R**0o#DgR4';

const PLAN_LABELS: Record<string, { label: string; color: string }> = {
  free: { label: 'Free', color: '#64748B' },
  premium: { label: 'Premium', color: '#7C3AED' },
  ultra: { label: 'Ultra', color: '#F59E0B' },
};

const SETTINGS_ITEMS = [
  { id: 's1', icon: 'notifications-outline', label: 'Notifications', hasArrow: true },
  { id: 's2', icon: 'lock-closed-outline', label: 'Privacy & Security', hasArrow: true },
  { id: 's3', icon: 'globe-outline', label: 'Language', value: 'English', hasArrow: true },
  { id: 's4', icon: 'wifi-outline', label: 'Download Quality', value: 'HD', hasArrow: true },
  { id: 's5', icon: 'help-circle-outline', label: 'Help & Support', hasArrow: true },
  { id: 's6', icon: 'information-circle-outline', label: 'About CineStream', hasArrow: true },
];

export default function ProfileScreen({ navigation }: ProfileScreenProps) {
  const { colors, isDark, toggleTheme } = useTheme();
  const insets = useSafeAreaInsets();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [history, setHistory] = useState<WatchHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const avatarScale = useSharedValue(0.8);
  const contentOpacity = useSharedValue(0);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [p, h] = await Promise.all([getUserProfile(), getWatchHistory()]);
      setProfile(p);
      setHistory(h);
      // Entrance animation
      avatarScale.value = withSpring(1, { damping: 12, stiffness: 200 });
      contentOpacity.value = withTiming(1, { duration: 600 });
    } catch (e) {
      console.error('Profile loading error:', e);
      setError('Failed to load profile');
    } finally {
      setIsLoading(false);
    }
  }, [avatarScale, contentOpacity]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const avatarAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: avatarScale.value }],
  }));

  const contentAnimStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
  }));

  const handleLogout = useCallback(() => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive' },
    ]);
  }, []);

  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
        <ScrollView contentContainerStyle={{ paddingTop: insets.top + 56 }}>
          <SkeletonProfile />
        </ScrollView>
      </View>
    );
  }

  if (error || !profile) {
    return (
      <View style={[styles.container, styles.centered, { backgroundColor: colors.background }]}>
        <Ionicons name="warning-outline" size={52} color={colors.textMuted} />
        <Text style={[styles.errorText, { color: colors.textPrimary }]}>
          Failed to load profile
        </Text>
        <Pressable
          onPress={loadData}
          style={[styles.retryBtn, { backgroundColor: colors.primary }]}
        >
          <Text style={styles.retryBtnText}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  const plan = PLAN_LABELS[profile.plan];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} translucent backgroundColor="transparent" />

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + 100, paddingTop: insets.top },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header gradient */}
        <LinearGradient
          colors={[colors.primary + '25', 'transparent']}
          style={styles.headerGradient}
        />

        {/* Avatar section */}
        <View style={styles.avatarSection}>
          <Animated.View style={[styles.avatarWrapper, avatarAnimStyle]}>
            {/* Level ring */}
            <View style={[styles.levelRingOuter, { borderColor: colors.primary + '40' }]}>
              <View style={[styles.levelRingInner, { borderColor: colors.primary }]}>
                <Image
                  source={{ uri: profile.avatarUrl }}
                  style={styles.avatar}
                  contentFit="cover"
                  placeholder={BLURHASH}
                  transition={400}
                />
              </View>
            </View>
            {/* Level badge */}
            <View style={[styles.levelBadge, { backgroundColor: colors.primary }]}>
              <Text style={styles.levelBadgeText}>Lv.{profile.level}</Text>
            </View>
          </Animated.View>

          <Animated.View style={[styles.profileInfo, contentAnimStyle]}>
            <Text style={[styles.profileName, { color: colors.textPrimary }]}>
              {profile.name}
            </Text>
            <Text style={[styles.profileEmail, { color: colors.textSecondary }]}>
              {profile.email}
            </Text>

            {/* Plan badge */}
            <View style={[styles.planBadge, { backgroundColor: plan.color + '20', borderColor: plan.color + '40' }]}>
              <Ionicons name="star" size={12} color={plan.color} />
              <Text style={[styles.planText, { color: plan.color }]}>
                {plan.label} Member
              </Text>
            </View>

            {/* Level progress */}
            <View style={styles.levelProgressContainer}>
              <Text style={[styles.levelProgressLabel, { color: colors.textMuted }]}>
                Level {profile.level} → {profile.level + 1}
              </Text>
              <View style={[styles.levelProgressBg, { backgroundColor: colors.surface }]}>
                <View
                  style={[
                    styles.levelProgressFill,
                    {
                      backgroundColor: colors.primary,
                      width: `${profile.levelProgress * 100}%`,
                    },
                  ]}
                />
              </View>
              <Text style={[styles.levelProgressPct, { color: colors.primary }]}>
                {Math.round(profile.levelProgress * 100)}%
              </Text>
            </View>
          </Animated.View>
        </View>

        <Animated.View style={[{ gap: 24 }, contentAnimStyle]}>
          {/* Stats Row */}
          <View style={[styles.statsRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <StatItem label="Watched" value={profile.watchedCount} icon="film" colors={colors} />
            <View style={[styles.statsDivider, { backgroundColor: colors.border }]} />
            <StatItem label="Watchlist" value={profile.watchlistCount} icon="bookmark" colors={colors} />
            <View style={[styles.statsDivider, { backgroundColor: colors.border }]} />
            <StatItem label="Hours" value={profile.hoursWatched} icon="time" colors={colors} />
          </View>

          {/* Upgrade Banner */}
          {profile.plan === 'free' && (
            <TouchableOpacity style={styles.upgradeBanner} activeOpacity={0.9}>
              <LinearGradient
                colors={['#7C3AED', '#DB2777']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.upgradeBannerGradient}
              >
                <Ionicons name="star" size={24} color="#FFD700" />
                <View style={styles.upgradeTextCol}>
                  <Text style={styles.upgradeTitle}>Go Premium</Text>
                  <Text style={styles.upgradeSubtitle}>4K · Downloads · No Ads</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.7)" />
              </LinearGradient>
            </TouchableOpacity>
          )}

          {/* Watch History */}
          {history.length > 0 && (
            <View style={styles.historySection}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                Recent Activity
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.historyScroll}
              >
                {history.map(item => (
                  <TouchableOpacity
                    key={item.contentId}
                    style={[styles.historyCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                    activeOpacity={0.85}
                  >
                    <View style={[styles.historyThumb, { backgroundColor: colors.surface }]}>
                      <Text style={[styles.historyThumbText, { color: colors.textMuted }]}>
                        {item.content.title[0]}
                      </Text>
                    </View>
                    <View style={styles.historyInfo}>
                      <Text style={[styles.historyTitle, { color: colors.textPrimary }]} numberOfLines={1}>
                        {item.content.title}
                      </Text>
                      {item.episodeNumber && (
                        <Text style={[styles.historyMeta, { color: colors.textSecondary }]}>
                          Episode {item.episodeNumber}
                        </Text>
                      )}
                      {/* Progress bar */}
                      <View style={[styles.historyProgress, { backgroundColor: colors.surface }]}>
                        <View
                          style={[
                            styles.historyProgressFill,
                            { backgroundColor: colors.primary, width: `${item.progress * 100}%` },
                          ]}
                        />
                      </View>
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Theme Toggle */}
          <View style={[styles.settingsGroup, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.settingRow}>
              <View style={[styles.settingIconBg, { backgroundColor: colors.primary + '20' }]}>
                <Ionicons
                  name={isDark ? 'moon' : 'sunny'}
                  size={18}
                  color={colors.primary}
                />
              </View>
              <Text style={[styles.settingLabel, { color: colors.textPrimary }]}>
                Dark Mode
              </Text>
              <Switch
                value={isDark}
                onValueChange={toggleTheme}
                trackColor={{ false: '#ccc', true: colors.primary }}
                thumbColor={isDark ? '#fff' : '#fff'}
              />
            </View>
          </View>

          {/* Settings List */}
          <View style={[styles.settingsGroup, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {SETTINGS_ITEMS.map((item, index) => (
              <React.Fragment key={item.id}>
                <TouchableOpacity style={styles.settingRow} activeOpacity={0.75}>
                  <View style={[styles.settingIconBg, { backgroundColor: colors.surface }]}>
                    <Ionicons name={item.icon as any} size={18} color={colors.textSecondary} />
                  </View>
                  <Text style={[styles.settingLabel, { color: colors.textPrimary }]}>
                    {item.label}
                  </Text>
                  <View style={styles.settingRight}>
                    {item.value && (
                      <Text style={[styles.settingValue, { color: colors.textMuted }]}>
                        {item.value}
                      </Text>
                    )}
                    {item.hasArrow && (
                      <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
                    )}
                  </View>
                </TouchableOpacity>
                {index < SETTINGS_ITEMS.length - 1 && (
                  <View style={[styles.itemDivider, { backgroundColor: colors.border }]} />
                )}
              </React.Fragment>
            ))}
          </View>

          {/* Sign out */}
          <TouchableOpacity
            style={[styles.signOutBtn, { backgroundColor: colors.card, borderColor: colors.error + '40' }]}
            onPress={handleLogout}
            activeOpacity={0.8}
          >
            <Ionicons name="log-out-outline" size={20} color={colors.error} />
            <Text style={[styles.signOutText, { color: colors.error }]}>Sign Out</Text>
          </TouchableOpacity>

          {/* App version */}
          <Text style={[styles.version, { color: colors.textMuted }]}>
            CineStream v1.0.0 • House of EdTech · 2026
          </Text>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

// ─── Sub-components ─────────────────────────────────────────────────────────

function StatItem({
  label,
  value,
  icon,
  colors,
}: {
  label: string;
  value: number;
  icon: string;
  colors: ReturnType<typeof useTheme>['colors'];
}) {
  return (
    <View style={styles.statItem}>
      <Ionicons name={icon as any} size={20} color={colors.primary} />
      <Text style={[styles.statValue, { color: colors.textPrimary }]}>
        {value >= 1000 ? `${(value / 1000).toFixed(1)}k` : value}
      </Text>
      <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { alignItems: 'center', justifyContent: 'center' },
  scroll: { paddingHorizontal: 16, gap: 24 },
  headerGradient: {
    position: 'absolute',
    top: 0,
    left: -16,
    right: -16,
    height: 300,
  },
  avatarSection: {
    alignItems: 'center',
    paddingTop: 20,
    gap: 16,
  },
  avatarWrapper: {
    position: 'relative',
  },
  levelRingOuter: {
    width: 116,
    height: 116,
    borderRadius: 58,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelRingInner: {
    width: 104,
    height: 104,
    borderRadius: 52,
    borderWidth: 2,
    overflow: 'hidden',
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  levelBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BORDER_RADIUS.full,
  },
  levelBadgeText: {
    color: '#fff',
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.bold,
  },
  profileInfo: {
    alignItems: 'center',
    gap: 6,
  },
  profileName: {
    fontSize: FONT_SIZE['2xl'],
    fontWeight: FONT_WEIGHT.bold,
    letterSpacing: -0.3,
  },
  profileEmail: {
    fontSize: FONT_SIZE.sm,
  },
  planBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
    marginTop: 4,
  },
  planText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
  },
  levelProgressContainer: {
    width: 200,
    gap: 6,
    marginTop: 4,
  },
  levelProgressLabel: {
    fontSize: FONT_SIZE.xs,
    textAlign: 'center',
  },
  levelProgressBg: {
    height: 4,
    borderRadius: 2,
    width: '100%',
  },
  levelProgressFill: {
    height: 4,
    borderRadius: 2,
  },
  levelProgressPct: {
    fontSize: FONT_SIZE.xs,
    textAlign: 'right',
    fontWeight: FONT_WEIGHT.semibold,
  },
  statsRow: {
    flexDirection: 'row',
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
    overflow: 'hidden',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 16,
    gap: 4,
  },
  statsDivider: {
    width: StyleSheet.hairlineWidth,
  },
  statValue: {
    fontSize: FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.extrabold,
  },
  statLabel: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.medium,
  },
  upgradeBanner: {
    borderRadius: BORDER_RADIUS.xl,
    overflow: 'hidden',
  },
  upgradeBannerGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 14,
  },
  upgradeTextCol: {
    flex: 1,
    gap: 2,
  },
  upgradeTitle: {
    color: '#fff',
    fontSize: FONT_SIZE.base,
    fontWeight: FONT_WEIGHT.bold,
  },
  upgradeSubtitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: FONT_SIZE.sm,
  },
  historySection: {
    gap: 14,
  },
  sectionTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    letterSpacing: -0.3,
  },
  historyScroll: {
    gap: 12,
  },
  historyCard: {
    width: 200,
    flexDirection: 'row',
    padding: 10,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    gap: 10,
    alignItems: 'center',
  },
  historyThumb: {
    width: 44,
    height: 44,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyThumbText: {
    fontSize: FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.bold,
  },
  historyInfo: {
    flex: 1,
    gap: 4,
  },
  historyTitle: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
  },
  historyMeta: {
    fontSize: FONT_SIZE.xs,
  },
  historyProgress: {
    height: 3,
    borderRadius: 1.5,
    width: '100%',
  },
  historyProgressFill: {
    height: 3,
    borderRadius: 1.5,
  },
  settingsGroup: {
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
  },
  settingIconBg: {
    width: 36,
    height: 36,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingLabel: {
    flex: 1,
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.medium,
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  settingValue: {
    fontSize: FONT_SIZE.sm,
  },
  itemDivider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 62,
  },
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
  },
  signOutText: {
    fontSize: FONT_SIZE.base,
    fontWeight: FONT_WEIGHT.semibold,
  },
  version: {
    fontSize: FONT_SIZE.xs,
    textAlign: 'center',
    paddingBottom: 8,
  },
  errorText: {
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.semibold,
    marginTop: 12,
    marginBottom: 8,
  },
  retryBtn: {
    marginTop: 16,
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: BORDER_RADIUS.full,
  },
  retryBtnText: {
    color: '#fff',
    fontSize: FONT_SIZE.base,
    fontWeight: FONT_WEIGHT.semibold,
  },
});
