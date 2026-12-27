import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useWindowDimensions } from 'react-native';
import { useErp } from '../../context/ErpContext';
import { t } from '../../i18n/translations';
import { COLORS } from '../../theme/colors';

export default function TabLayout() {
  const { width } = useWindowDimensions();
  const isWide = width >= 900;
  const { language, role } = useErp();
  const strings = t(language);
  const isClient = role === 'ClientPortal';

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.orange,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarStyle: isWide
          ? { display: 'none' }
          : {
              backgroundColor: '#FFFFFF',
              borderTopColor: COLORS.border,
              height: 60,
              paddingBottom: 6,
              paddingTop: 4,
            },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '700',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: isClient ? strings.clientPortal : strings.dashboard,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name={isClient ? 'globe-outline' : 'grid-outline'} size={size} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="crm"
        options={{
          title: strings.crm,
          href: isClient ? null : '/crm',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="people-outline" size={size} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="shipments"
        options={{
          title: strings.shipments,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="boat-outline" size={size} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="finance"
        options={{
          title: strings.finance,
          href: isClient ? null : '/finance',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="cash-outline" size={size} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="admin"
        options={{
          title: strings.more,
          href: isClient ? null : '/admin',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="layers-outline" size={size} color={color as string} />
          ),
        }}
      />
    </Tabs>
  );
}
