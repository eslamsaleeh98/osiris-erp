import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { COLORS } from '../theme/colors';

export function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Badge({
  label,
  tone = 'info',
}: {
  label: string;
  tone?: 'info' | 'success' | 'warning' | 'danger' | 'neutral' | 'orange';
}) {
  const palette = {
    info: { bg: COLORS.infoBg, text: COLORS.info },
    success: { bg: COLORS.successBg, text: COLORS.success },
    warning: { bg: COLORS.warningBg, text: COLORS.warning },
    danger: { bg: COLORS.dangerBg, text: COLORS.danger },
    neutral: { bg: '#F1EFEA', text: COLORS.textSecondary },
    orange: { bg: COLORS.orangeLight, text: COLORS.orange },
  }[tone];

  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }]}>
      <Text style={[styles.badgeText, { color: palette.text }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

export function ActionButton({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  disabled?: boolean;
}) {
  const bg =
    variant === 'primary'
      ? COLORS.orange
      : variant === 'secondary'
      ? COLORS.darkBg
      : variant === 'danger'
      ? COLORS.danger
      : '#FFFFFF';
  const textColor = variant === 'outline' ? COLORS.text : '#FFFFFF';

  return (
    <TouchableOpacity
      style={[
        styles.btn,
        { backgroundColor: bg },
        variant === 'outline' && styles.btnOutline,
        disabled && { opacity: 0.5 },
      ]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.8}
    >
      <Text style={[styles.btnText, { color: textColor }]}>{label}</Text>
    </TouchableOpacity>
  );
}

export function SegmentedTabs<T extends string>({
  tabs,
  active,
  onChange,
}: {
  tabs: { key: T; label: string }[];
  active: T;
  onChange: (key: T) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.tabsRow}
      style={styles.tabsScroll}
    >
      {tabs.map((tab) => {
        const isActive = tab.key === active;
        return (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tabPill, isActive && styles.tabPillActive]}
            onPress={() => onChange(tab.key)}
            activeOpacity={0.8}
          >
            <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

export function SectionTitle({
  title,
  isRtl = false,
}: {
  title: string;
  isRtl?: boolean;
}) {
  return (
    <Text style={[styles.sectionTitle, isRtl && { textAlign: 'right' }]}>
      {title}
    </Text>
  );
}

export function BarChartCard({
  title,
  bars,
  isRtl = false,
}: {
  title: string;
  bars: { label: string; value: number; displayValue: string }[];
  isRtl?: boolean;
}) {
  const maxVal = Math.max(...bars.map((b) => b.value), 1);

  return (
    <Card style={{ paddingVertical: 18, paddingHorizontal: 18 }}>
      <Text style={[styles.chartTitle, isRtl && { textAlign: 'right' }]}>{title}</Text>
      <View style={[styles.chartArea, isRtl && { flexDirection: 'row-reverse' }]}>
        {bars.map((b, idx) => {
          const heightPct = Math.max(8, Math.round((b.value / maxVal) * 120));
          return (
            <View key={idx} style={styles.barCol}>
              <Text style={styles.barVal}>{b.displayValue}</Text>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { height: heightPct }]} />
              </View>
              <Text style={styles.barLabel}>{b.label}</Text>
            </View>
          );
        })}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
    shadowColor: '#1E1B18',
    shadowOpacity: 0.03,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  btn: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnOutline: {
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
  },
  btnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  tabsScroll: {
    flexGrow: 0,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tabsRow: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
  },
  tabPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tabPillActive: {
    backgroundColor: COLORS.orangeLight,
    borderColor: COLORS.orange,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  tabTextActive: {
    color: COLORS.orange,
    fontWeight: '700',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 10,
    marginTop: 6,
  },
  chartTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 18,
  },
  chartArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    height: 165,
    paddingTop: 12,
  },
  barCol: {
    alignItems: 'center',
    flex: 1,
  },
  barVal: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginBottom: 6,
  },
  barTrack: {
    height: 120,
    justifyContent: 'flex-end',
    alignItems: 'center',
    width: '100%',
  },
  barFill: {
    width: 28,
    backgroundColor: COLORS.orange,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  barLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 8,
    fontWeight: '600',
  },
});
