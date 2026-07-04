import type { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabNavigationProp, BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeNavigationProp, CompositeScreenProps } from '@react-navigation/native';

export type RootStackParamList = {
  Main: undefined;
  Detail: { contentId: string; title: string };
};

export type BottomTabParamList = {
  Home: undefined;
  Search: undefined;
  Downloads: undefined;
  Profile: undefined;
};

// ─── Navigation prop types ────────────────────────────────────────────────────

export type HomeScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<BottomTabParamList, 'Home'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export type SearchScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<BottomTabParamList, 'Search'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export type ProfileScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<BottomTabParamList, 'Profile'>,
  NativeStackNavigationProp<RootStackParamList>
>;

// ─── Screen props types ────────────────────────────────────────────────────────

export type DetailScreenProps = NativeStackScreenProps<RootStackParamList, 'Detail'>;

export type HomeScreenProps = CompositeScreenProps<
  BottomTabScreenProps<BottomTabParamList, 'Home'>,
  NativeStackScreenProps<RootStackParamList>
>;

export type SearchScreenProps = CompositeScreenProps<
  BottomTabScreenProps<BottomTabParamList, 'Search'>,
  NativeStackScreenProps<RootStackParamList>
>;

export type ProfileScreenProps = BottomTabScreenProps<BottomTabParamList, 'Profile'>;
