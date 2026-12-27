import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { usePathname, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useErp } from '../context/ErpContext';
import { ROLE_LABELS, t } from '../i18n/translations';
import { COLORS } from '../theme/colors';
import { UserRole } from '../types/erp';

const ROLES: UserRole[] = [
  'Management',
  'Operations',
  'CustomerService',
  'Freight',
  'HR',
  'Finance',
  'ClientPortal',
];

interface NavItem {
  key: string;
  route: '/(tabs)' | '/(tabs)/crm' | '/(tabs)/shipments' | '/(tabs)/finance' | '/(tabs)/admin';
  labelAr: string;
  labelEn: string;
  icon: keyof typeof Ionicons.glyphMap;
  hideForClient?: boolean;
}

interface NavGroup {
  titleAr: string;
  titleEn: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    titleAr: 'العمليات والتسعير',
    titleEn: 'CRM & QUOTATIONS',
    items: [
      { key: 'index', route: '/(tabs)', labelAr: 'الرئيسية', labelEn: 'Dashboard', icon: 'grid-outline' },
      { key: 'crm', route: '/(tabs)/crm', labelAr: 'العملاء والأسعار', labelEn: 'CRM & Quotes', icon: 'people-outline', hideForClient: true },
    ],
  },
  {
    titleAr: 'التشغيل والمستندات',
    titleEn: 'OPERATIONS',
    items: [
      { key: 'shipments', route: '/(tabs)/shipments', labelAr: 'الشحنات والمستندات', labelEn: 'Shipments & Docs', icon: 'boat-outline' },
    ],
  },
  {
    titleAr: 'المالية والموردون',
    titleEn: 'FINANCE & VENDORS',
    items: [
      { key: 'finance', route: '/(tabs)/finance', labelAr: 'المالية والموردون', labelEn: 'Finance & Vendors', icon: 'receipt-outline', hideForClient: true },
    ],
  },
  {
    titleAr: 'الموارد والإدارة',
    titleEn: 'HR & ADMIN',
    items: [
      { key: 'admin', route: '/(tabs)/admin', labelAr: 'الموارد والرواتب والتدقيق', labelEn: 'HR, Payroll & Audit', icon: 'layers-outline', hideForClient: true },
    ],
  },
];

export function DashboardShell({
  pageTitle,
  children,
}: {
  pageTitle: string;
  children: React.ReactNode;
}) {
  const { width } = useWindowDimensions();
  const isWide = width >= 900;
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const router = useRouter();
  const { language, toggleLanguage, role, setRole, logout } = useErp();
  const isRtl = language === 'ar';
  const strings = t(language);
  const isClient = role === 'ClientPortal';

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [roleModalOpen, setRoleModalOpen] = useState(false);

  const isRouteActive = (item: NavItem) => {
    if (item.key === 'index') {
      return pathname === '/' || pathname === '/index' || pathname === '/(tabs)';
    }
    return pathname.includes(item.key);
  };

  const sidebarContent = (
    <View style={[styles.sidebar, { paddingTop: isWide ? 18 : Math.max(insets.top, 14) + 8 }]}>
      {/* Brand Logo */}
      <View style={[styles.brandBox, isRtl && styles.rowReverse]}>
        <View style={styles.logoBadge}>
          <Text style={styles.logoBadgeText}>OS</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.brandTitle, isRtl && styles.textRight]}>OSIRIS ERP</Text>
          <Text style={[styles.brandSub, isRtl && styles.textRight]}>
            {isRtl ? 'لوحة إدارة العمليات' : 'Logistics Control'}
          </Text>
        </View>
      </View>

      <View style={styles.sidebarDivider} />

      {/* Nav Groups */}
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        {NAV_GROUPS.map((grp, gIdx) => {
          const visibleItems = grp.items.filter((it) => !(isClient && it.hideForClient));
          if (visibleItems.length === 0) return null;
          return (
            <View key={gIdx} style={styles.navGroup}>
              <Text style={[styles.groupTitle, isRtl && styles.textRight]}>
                {isRtl ? grp.titleAr : grp.titleEn}
              </Text>
              {visibleItems.map((item) => {
                const active = isRouteActive(item);
                const label =
                  item.key === 'index' && isClient
                    ? strings.clientPortal
                    : isRtl
                    ? item.labelAr
                    : item.labelEn;
                return (
                  <TouchableOpacity
                    key={item.key}
                    style={[
                      styles.navItem,
                      isRtl && styles.rowReverse,
                      active && styles.navItemActive,
                      active && (isRtl ? styles.navActiveBorderRight : styles.navActiveBorderLeft),
                    ]}
                    onPress={() => {
                      router.replace(item.route);
                      setDrawerOpen(false);
                    }}
                    activeOpacity={0.8}
                  >
                    <Ionicons
                      name={item.icon}
                      size={18}
                      color={active ? COLORS.orange : COLORS.darkTextMuted}
                    />
                    <Text
                      style={[
                        styles.navLabel,
                        isRtl && styles.textRight,
                        active && styles.navLabelActive,
                      ]}
                    >
                      {label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          );
        })}
      </ScrollView>

      {/* Bottom Promo Card */}
      <View style={styles.promoCard}>
        <Ionicons
          name="sparkles-outline"
          size={18}
          color={COLORS.orange}
          style={isRtl ? { alignSelf: 'flex-end' } : { alignSelf: 'flex-start' }}
        />
        <Text style={[styles.promoTitle, isRtl && styles.textRight]}>
          {isRtl ? 'كل أعمالك، في مكان واحد' : 'All operations, one place'}
        </Text>
        <Text style={[styles.promoSub, isRtl && styles.textRight]}>
          {isRtl
            ? 'دورة متكاملة من الاستفسار حتى الإغلاق المالي.'
            : 'End-to-end flow from inquiry to financial closure.'}
        </Text>
      </View>

      {/* User Footer */}
      <View style={styles.sidebarDivider} />
      <View style={[styles.userFooter, isRtl && styles.rowReverse]}>
        <TouchableOpacity
          style={[styles.userInfoBtn, isRtl && styles.rowReverse]}
          onPress={() => setRoleModalOpen(true)}
        >
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>{role.slice(0, 2).toUpperCase()}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.userName, isRtl && styles.textRight]} numberOfLines={1}>
              {ROLE_LABELS[role][language]}
            </Text>
            <Text style={[styles.userSub, isRtl && styles.textRight]}>
              {isRtl ? 'تبديل الصلاحية' : 'Switch Role'}
            </Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <Ionicons name="log-out-outline" size={18} color={COLORS.darkTextMuted} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View
      style={[
        styles.root,
        isWide && (isRtl ? { flexDirection: 'row' } : { flexDirection: 'row-reverse' }),
      ]}
    >
      {/* Main Content Area */}
      <View style={styles.mainArea}>
        {/* Top Breadcrumb Bar */}
        <View style={[styles.topBar, { paddingTop: isWide ? 10 : Math.max(insets.top, 8) + 4 }]}>
          <View style={[styles.topBarInner, isRtl && styles.rowReverse]}>
            <View style={[styles.topLeft, isRtl && styles.rowReverse]}>
              {!isWide && (
                <TouchableOpacity
                  style={styles.menuBtn}
                  onPress={() => setDrawerOpen(true)}
                >
                  <Ionicons name="menu-outline" size={22} color={COLORS.text} />
                </TouchableOpacity>
              )}
              <Text style={styles.breadcrumbMuted}>
                {isRtl ? 'مساحة العمل' : 'Workspace'}
              </Text>
              <Ionicons
                name={isRtl ? 'chevron-back' : 'chevron-forward'}
                size={13}
                color={COLORS.textMuted}
              />
              <Text style={styles.breadcrumbActive}>{pageTitle}</Text>
            </View>

            <View style={[styles.topRight, isRtl && styles.rowReverse]}>
              <View style={styles.statusPill}>
                <View style={styles.statusDot} />
                <Text style={styles.statusPillText}>
                  {isRtl ? 'منطق أمامي نشط' : 'Frontend Active'}
                </Text>
              </View>

              <TouchableOpacity
                style={styles.topActionPill}
                onPress={() => setRoleModalOpen(true)}
              >
                <Ionicons name="shield-checkmark-outline" size={14} color={COLORS.orange} />
                <Text style={styles.topActionText}>{ROLE_LABELS[role][language]}</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.langBtn} onPress={toggleLanguage}>
                <Text style={styles.langBtnText}>{strings.language}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Page Body */}
        <View style={{ flex: 1, backgroundColor: COLORS.bg }}>{children}</View>
      </View>

      {/* Desktop Persistent Sidebar */}
      {isWide && <View style={styles.sidebarWrap}>{sidebarContent}</View>}

      {/* Mobile Drawer Modal */}
      {!isWide && (
        <Modal
          visible={drawerOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setDrawerOpen(false)}
        >
          <View style={[styles.drawerBackdrop, isRtl ? { alignItems: 'flex-end' } : { alignItems: 'flex-start' }]}>
            <Pressable style={StyleSheet.absoluteFill} onPress={() => setDrawerOpen(false)} />
            <View style={styles.drawerPanel}>{sidebarContent}</View>
          </View>
        </Modal>
      )}

      {/* Role Switcher Modal */}
      <Modal
        visible={roleModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setRoleModalOpen(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setRoleModalOpen(false)}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{strings.roleSwitch}</Text>
            {ROLES.map((r) => {
              const active = r === role;
              return (
                <TouchableOpacity
                  key={r}
                  style={[styles.roleOption, active && styles.roleOptionActive]}
                  onPress={() => {
                    setRole(r);
                    setRoleModalOpen(false);
                  }}
                >
                  <Text style={[styles.roleOptionText, active && styles.roleOptionTextActive]}>
                    {ROLE_LABELS[r][language]}
                  </Text>
                  {active && <Ionicons name="checkmark-circle" size={18} color={COLORS.orange} />}
                </TouchableOpacity>
              );
            })}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  mainArea: { flex: 1, backgroundColor: COLORS.bg },
  sidebarWrap: { width: 264, backgroundColor: COLORS.darkBg },
  sidebar: {
    flex: 1,
    backgroundColor: COLORS.darkBg,
    paddingHorizontal: 14,
    paddingBottom: 14,
  },
  brandBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 6,
    marginBottom: 14,
  },
  logoBadge: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: COLORS.orange,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoBadgeText: { color: '#FFFFFF', fontWeight: '900', fontSize: 15 },
  brandTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  brandSub: { color: COLORS.darkTextMuted, fontSize: 11 },
  sidebarDivider: { height: 1, backgroundColor: COLORS.darkBorder, marginVertical: 10 },
  navGroup: { marginBottom: 14 },
  groupTitle: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '700',
    paddingHorizontal: 10,
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    marginBottom: 2,
  },
  navItemActive: {
    backgroundColor: COLORS.darkSurface,
  },
  navActiveBorderRight: {
    borderRightWidth: 3,
    borderRightColor: COLORS.orange,
  },
  navActiveBorderLeft: {
    borderLeftWidth: 3,
    borderLeftColor: COLORS.orange,
  },
  navLabel: {
    flex: 1,
    color: COLORS.darkTextMuted,
    fontSize: 13,
    fontWeight: '600',
  },
  navLabelActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  promoCard: {
    backgroundColor: COLORS.darkSurface,
    borderWidth: 1,
    borderColor: COLORS.darkBorder,
    borderRadius: 12,
    padding: 12,
    marginTop: 8,
    gap: 4,
  },
  promoTitle: { color: '#FFFFFF', fontSize: 12, fontWeight: '700', marginTop: 4 },
  promoSub: { color: COLORS.darkTextMuted, fontSize: 11, lineHeight: 16 },
  userFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  userInfoBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatarCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.darkSurface,
    borderWidth: 1,
    borderColor: COLORS.darkBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  userName: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  userSub: { color: COLORS.darkTextMuted, fontSize: 10 },
  logoutBtn: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: COLORS.darkSurface,
  },
  topBar: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingHorizontal: 18,
    paddingBottom: 10,
  },
  topBarInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  topLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  menuBtn: {
    padding: 4,
    marginHorizontal: 2,
  },
  breadcrumbMuted: { fontSize: 12, color: COLORS.textSecondary, fontWeight: '500' },
  breadcrumbActive: { fontSize: 13, color: COLORS.text, fontWeight: '700' },
  topRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  statusDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.success },
  statusPillText: { fontSize: 11, color: COLORS.success, fontWeight: '700' },
  topActionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  topActionText: { fontSize: 11, fontWeight: '700', color: COLORS.text },
  langBtn: {
    backgroundColor: COLORS.darkBg,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  langBtnText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
  drawerBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'flex-start',
  },
  drawerPanel: {
    width: 270,
    height: '100%',
    backgroundColor: COLORS.darkBg,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    maxWidth: 400,
    width: '100%',
    alignSelf: 'center',
    gap: 8,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 6,
    textAlign: 'center',
  },
  roleOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: COLORS.bg,
  },
  roleOptionActive: {
    backgroundColor: COLORS.orangeLight,
    borderWidth: 1,
    borderColor: COLORS.orange,
  },
  roleOptionText: { fontSize: 13, color: COLORS.text, fontWeight: '600' },
  roleOptionTextActive: { color: COLORS.orange, fontWeight: '700' },
  rowReverse: { flexDirection: 'row-reverse' },
  textRight: { textAlign: 'right' },
});
