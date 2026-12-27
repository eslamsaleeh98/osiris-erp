import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useErp } from '../context/ErpContext';
import { ROLE_LABELS } from '../i18n/translations';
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

export function LoginScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 900;
  const { language, toggleLanguage, role, setRole, login } = useErp();
  const isRtl = language === 'ar';

  const [email, setEmail] = useState('ceo@osirislogistics.com');
  const [password, setPassword] = useState('••••••••••••');
  const [showPass, setShowPass] = useState(false);

  const features = isRtl
    ? [
        {
          icon: 'bar-chart-outline' as const,
          title: 'متابعة الأداء',
          sub: 'نظرة واضحة على الشحنات والإيرادات والربحية.',
        },
        {
          icon: 'cube-outline' as const,
          title: 'إدارة متكاملة',
          sub: 'الاستفسارات وعروض الأسعار والتشغيل والمستندات في مساحة واحدة.',
        },
        {
          icon: 'people-outline' as const,
          title: 'فريقك أقرب',
          sub: 'تنظيم الموارد البشرية والرواتب والموردين من مكان واحد.',
        },
      ]
    : [
        {
          icon: 'bar-chart-outline' as const,
          title: 'Performance Tracking',
          sub: 'Clear visibility on shipments, collections, and profitability.',
        },
        {
          icon: 'cube-outline' as const,
          title: 'Unified Operations',
          sub: 'Inquiries, quotations, jobs, and documents in one workspace.',
        },
        {
          icon: 'people-outline' as const,
          title: 'Your Team Closer',
          sub: 'Manage HR, payroll, suppliers, and approvals seamlessly.',
        },
      ];

  const formPanel = (
    <View style={[styles.formSide, isWide && { width: '50%' }]}>
      <View style={styles.topLangRow}>
        <TouchableOpacity style={styles.langPill} onPress={toggleLanguage}>
          <Ionicons name="globe-outline" size={14} color={COLORS.textSecondary} />
          <Text style={styles.langPillText}>{isRtl ? 'English' : 'العربية'}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.formContainer}>
        <View style={[styles.lockIconBox, isRtl ? { alignSelf: 'flex-end' } : { alignSelf: 'flex-start' }]}>
          <Ionicons name="lock-closed-outline" size={20} color={COLORS.orange} />
        </View>

        <Text style={[styles.eyebrow, isRtl && styles.textRight]}>
          {isRtl ? 'مرحباً بعودتك' : 'Welcome Back'}
        </Text>
        <Text style={[styles.loginTitle, isRtl && styles.textRight]}>
          {isRtl ? 'تسجيل الدخول' : 'Sign In'}
        </Text>
        <Text style={[styles.loginSub, isRtl && styles.textRight]}>
          {isRtl
            ? 'أدخل بريدك الإلكتروني وكلمة المرور للوصول إلى لوحة التحكم.'
            : 'Enter your email and password to access the ERP workspace.'}
        </Text>

        <Text style={[styles.fieldLabel, isRtl && styles.textRight]}>
          {isRtl ? 'البريد الإلكتروني' : 'Email Address'}
        </Text>
        <View style={[styles.inputWrap, isRtl && styles.rowReverse]}>
          <Ionicons name="mail-outline" size={17} color={COLORS.textMuted} />
          <TextInput
            style={[styles.input, isRtl && styles.textRight]}
            value={email}
            onChangeText={setEmail}
            placeholder="name@osirislogistics.com"
            placeholderTextColor={COLORS.textMuted}
            autoCapitalize="none"
          />
        </View>

        <Text style={[styles.fieldLabel, isRtl && styles.textRight]}>
          {isRtl ? 'كلمة المرور' : 'Password'}
        </Text>
        <View style={[styles.inputWrap, isRtl && styles.rowReverse]}>
          <Ionicons name="lock-closed-outline" size={17} color={COLORS.textMuted} />
          <TextInput
            style={[styles.input, isRtl && styles.textRight]}
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPass}
            placeholder={isRtl ? 'أدخل كلمة المرور' : 'Enter password'}
            placeholderTextColor={COLORS.textMuted}
          />
          <TouchableOpacity onPress={() => setShowPass((p) => !p)}>
            <Ionicons
              name={showPass ? 'eye-off-outline' : 'eye-outline'}
              size={18}
              color={COLORS.textMuted}
            />
          </TouchableOpacity>
        </View>

        <Text style={[styles.fieldLabel, isRtl && styles.textRight]}>
          {isRtl ? 'الدخول السريع بصلاحية:' : 'Quick Role Access:'}
        </Text>
        <View style={[styles.rolesWrap, isRtl && styles.rowReverse]}>
          {ROLES.map((r) => {
            const active = r === role;
            return (
              <TouchableOpacity
                key={r}
                style={[styles.roleChip, active && styles.roleChipActive]}
                onPress={() => setRole(r)}
              >
                <Text style={[styles.roleChipText, active && styles.roleChipTextActive]}>
                  {ROLE_LABELS[r][language]}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity style={styles.submitBtn} onPress={() => login(email)} activeOpacity={0.85}>
          <Ionicons name={isRtl ? 'arrow-back' : 'arrow-forward'} size={18} color="#FFFFFF" />
          <Text style={styles.submitBtnText}>
            {isRtl ? 'تسجيل الدخول' : 'Sign In'}
          </Text>
        </TouchableOpacity>

        <View style={[styles.infoBox, isRtl && styles.rowReverse]}>
          <Ionicons name="information-circle-outline" size={17} color={COLORS.orange} />
          <Text style={[styles.infoText, isRtl && styles.textRight]}>
            {isRtl
              ? 'نسخة تفاعلية بالواجهة الأمامية فقط — اضغط تسجيل الدخول للمتابعة فوراً.'
              : 'Frontend interactive mode — click Sign In to explore all ERP modules.'}
          </Text>
        </View>

        <View style={styles.footerDivider} />
        <Text style={styles.footerCopy}>
          {isRtl
            ? 'نظام إدارة أوزريس للتجارة والخدمات اللوجستية © 2026'
            : 'OSIRIS Trading & Logistics ERP © 2026'}
        </Text>
      </View>
    </View>
  );

  const brandPanel = (
    <View style={[styles.darkSide, isWide && { width: '50%' }]}>
      <View style={[styles.brandTopRow, isRtl && styles.rowReverse]}>
        <View style={styles.brandBadge}>
          <Text style={styles.brandBadgeText}>OSIRIS</Text>
          <Text style={styles.brandBadgeSub}>LOGISTICS ERP</Text>
        </View>
        <Text style={styles.brandSysLabel}>
          {isRtl ? 'نظام إدارة العمليات اللوجستية' : 'Logistics Management System'}
        </Text>
      </View>

      <View style={styles.brandCenter}>
        <Text style={[styles.darkEyebrow, isRtl && styles.textRight]}>
          {isRtl ? 'مساحة واحدة لكل أعمالك' : 'One workspace for all operations'}
        </Text>
        <Text style={[styles.darkHeadline, isRtl && styles.textRight]}>
          {isRtl ? 'أعمالك اللوجستية بين يديك' : 'Your Logistics Under Control'}
          <Text style={{ color: COLORS.orange }}>.</Text>
        </Text>
        <Text style={[styles.darkSub, isRtl && styles.textRight]}>
          {isRtl
            ? 'إدارة أبسط، رؤية أوضح، وربط كامل من استفسار العميل وحتى الإغلاق المالي.'
            : 'Simpler management, clearer visibility, from client inquiry to financial closure.'}
        </Text>

        <View style={styles.featuresList}>
          {features.map((f, i) => (
            <View key={i} style={[styles.featureRow, isRtl && styles.rowReverse]}>
              <View style={styles.featureIconBox}>
                <Ionicons name={f.icon} size={18} color={COLORS.orange} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.featureTitle, isRtl && styles.textRight]}>{f.title}</Text>
                <Text style={[styles.featureSub, isRtl && styles.textRight]}>{f.sub}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      <Text style={[styles.darkFooter, isRtl && styles.textRight]}>
        {isRtl
          ? 'كل أعمالك، في مكان واحد • OSIRIS ERP'
          : 'All your operations in one place • OSIRIS ERP'}
      </Text>
    </View>
  );

  if (isWide) {
    return (
      <View style={[styles.splitRoot, isRtl ? { flexDirection: 'row' } : { flexDirection: 'row-reverse' }]}>
        {formPanel}
        {brandPanel}
      </View>
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: COLORS.bg }} contentContainerStyle={{ flexGrow: 1 }}>
      {brandPanel}
      {formPanel}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  splitRoot: {
    flex: 1,
    minHeight: '100%',
    backgroundColor: COLORS.bg,
  },
  formSide: {
    backgroundColor: COLORS.bg,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  topLangRow: {
    width: '100%',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  langPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  langPillText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  formContainer: {
    width: '100%',
    maxWidth: 420,
  },
  lockIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.orangeLight,
    borderWidth: 1,
    borderColor: COLORS.orangeBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  eyebrow: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.orange,
    marginBottom: 4,
  },
  loginTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 6,
  },
  loginSub: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 22,
    lineHeight: 20,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 6,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 46,
    marginBottom: 14,
  },
  input: {
    flex: 1,
    fontSize: 13,
    color: COLORS.text,
  },
  rolesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 18,
  },
  roleChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  roleChipActive: {
    backgroundColor: COLORS.orangeLight,
    borderColor: COLORS.orange,
  },
  roleChipText: { fontSize: 11, fontWeight: '600', color: COLORS.textSecondary },
  roleChipTextActive: { color: COLORS.orange, fontWeight: '700' },
  submitBtn: {
    backgroundColor: COLORS.orange,
    height: 48,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: COLORS.orange,
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  submitBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.orangeLight,
    borderWidth: 1,
    borderColor: COLORS.orangeBorder,
    borderRadius: 10,
    padding: 12,
    marginTop: 14,
  },
  infoText: { flex: 1, fontSize: 12, color: COLORS.textSecondary, lineHeight: 18 },
  footerDivider: { height: 1, backgroundColor: COLORS.border, marginTop: 24, marginBottom: 12 },
  footerCopy: { fontSize: 11, color: COLORS.textMuted, textAlign: 'center' },
  darkSide: {
    backgroundColor: COLORS.darkBg,
    padding: 32,
    justifyContent: 'space-between',
    minHeight: 360,
  },
  brandTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  brandBadge: {
    backgroundColor: COLORS.orange,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
  },
  brandBadgeText: { color: '#FFFFFF', fontWeight: '900', fontSize: 16, letterSpacing: 1 },
  brandBadgeSub: { color: '#FFF3E8', fontSize: 8, fontWeight: '700', letterSpacing: 1 },
  brandSysLabel: { color: COLORS.darkTextMuted, fontSize: 12, fontWeight: '600' },
  brandCenter: { marginVertical: 28, maxWidth: 460 },
  darkEyebrow: { color: COLORS.orange, fontSize: 12, fontWeight: '700', marginBottom: 8 },
  darkHeadline: { color: '#FFFFFF', fontSize: 34, fontWeight: '800', marginBottom: 12 },
  darkSub: { color: COLORS.darkTextMuted, fontSize: 14, lineHeight: 22, marginBottom: 28 },
  featuresList: { gap: 16 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  featureIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: COLORS.darkSurface,
    borderWidth: 1,
    borderColor: COLORS.darkBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureTitle: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  featureSub: { color: COLORS.darkTextMuted, fontSize: 12, marginTop: 2 },
  darkFooter: { color: '#64748B', fontSize: 11 },
  rowReverse: { flexDirection: 'row-reverse' },
  textRight: { textAlign: 'right' },
});
