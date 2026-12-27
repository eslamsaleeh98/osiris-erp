import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DashboardShell } from '../../components/DashboardShell';
import {
  ActionButton,
  Badge,
  BarChartCard,
  Card,
  SectionTitle,
} from '../../components/UiPrimitives';
import { useErp } from '../../context/ErpContext';
import { SHIPMENT_STATUS_LABELS, t } from '../../i18n/translations';
import { COLORS, CURRENCY_RATES_TO_SAR } from '../../theme/colors';

type TimeRange = 'day' | 'week' | 'month' | 'year';

export default function DashboardScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 900;
  const {
    language,
    role,
    shipments,
    inquiries,
    financeRecords,
    alerts,
    employees,
    documents,
    quotations,
    portalMessages,
    resolveAlert,
    submitPortalMessage,
    uploadDocument,
  } = useErp();

  const strings = t(language);
  const isRtl = language === 'ar';

  const [timeRange, setTimeRange] = useState<TimeRange>('week');
  const [portalJob, setPortalJob] = useState(shipments[0]?.jobNumber ?? 'JOB-2026-0101');
  const [portalText, setPortalText] = useState('');

  if (role === 'ClientPortal') {
    const clientShipments = shipments.filter((s) => s.status !== 'Closed');
    const clientDocs = documents.filter((d) => d.status === 'Valid');
    const clientInvoices = financeRecords.filter((f) => f.type === 'Client Invoice');

    return (
      <DashboardShell pageTitle={strings.clientPortal}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={[styles.heroRow, isRtl && styles.rowReverse]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.heroEyebrow, isRtl && styles.textRight]}>
                {isRtl ? 'بوابة متابعة العميل' : 'Client Tracking Portal'}
              </Text>
              <Text style={[styles.heroTitle, isRtl && styles.textRight]}>
                {isRtl ? 'أهلاً بك في بوابة أوزريس' : 'Welcome to OSIRIS Portal'}
                <Text style={{ color: COLORS.orange }}>.</Text>
              </Text>
            </View>
          </View>

          <View style={[styles.noticeBanner, isRtl && styles.rowReverse]}>
            <Ionicons name="shield-checkmark-outline" size={16} color={COLORS.orange} />
            <Text style={[styles.noticeText, isRtl && styles.textRight]}>
              {strings.clientPortalNotice}
            </Text>
          </View>

          <SectionTitle title={isRtl ? 'متابعة الشحنات المباشرة' : 'Live Shipment Tracking'} isRtl={isRtl} />
          {clientShipments.map((shp) => (
            <Card key={shp.id}>
              <View style={[styles.rowBetween, isRtl && styles.rowReverse]}>
                <Text style={styles.jobTitle}>{shp.jobNumber}</Text>
                <Badge label={SHIPMENT_STATUS_LABELS[shp.status][language]} tone="orange" />
              </View>
              <Text style={[styles.metaText, isRtl && styles.textRight]}>
                {shp.loadingPort} → {shp.destinationPort} ({shp.mode})
              </Text>
              <Text style={[styles.metaText, isRtl && styles.textRight]}>
                {isRtl ? 'آخر تحديث:' : 'Last Update:'} {shp.lastUpdate} | {isRtl ? 'الخطوة القادمة:' : 'Next Follow-up:'}{' '}
                {shp.nextFollowUpDate}
              </Text>
              {shp.driverName ? (
                <Text style={[styles.driverBox, isRtl && styles.textRight]}>
                  🚚 {isRtl ? 'السائق:' : 'Driver:'} {shp.driverName} ({shp.driverPhone})
                </Text>
              ) : null}
              <View style={[styles.btnRow, isRtl && styles.rowReverse]}>
                <ActionButton
                  label={isRtl ? 'رفع POD' : 'Upload POD'}
                  variant="outline"
                  onPress={() => {
                    const res = uploadDocument({
                      type: 'POD',
                      title: `POD-${shp.jobNumber}.pdf`,
                      jobNumber: shp.jobNumber,
                    });
                    Alert.alert(strings.clientPortal, res.message);
                  }}
                />
                <ActionButton
                  label={isRtl ? 'رفع EIR / إرجاع الفارغ' : 'Upload EIR'}
                  variant="secondary"
                  onPress={() => {
                    const res = uploadDocument({
                      type: 'EIR',
                      title: `EIR-${shp.jobNumber}.pdf`,
                      jobNumber: shp.jobNumber,
                    });
                    Alert.alert(strings.clientPortal, res.message);
                  }}
                />
              </View>
            </Card>
          ))}

          <SectionTitle title={isRtl ? 'عروض الأسعار والفواتير والمستندات' : 'Quotations, Invoices & Documents'} isRtl={isRtl} />
          <Card>
            {quotations.slice(0, 2).map((q) => (
              <View key={q.id} style={[styles.docRow, isRtl && styles.rowReverse]}>
                <Text style={styles.docName}>{q.id} ({q.mode})</Text>
                <Badge label={isRtl ? 'متاح للتحميل' : 'Download PDF'} tone="success" />
              </View>
            ))}
            {clientInvoices.slice(0, 2).map((inv) => (
              <View key={inv.id} style={[styles.docRow, isRtl && styles.rowReverse]}>
                <Text style={styles.docName}>
                  {inv.id} - {inv.amount} {inv.currency}
                </Text>
                <Badge label={inv.status} tone={inv.status === 'Paid' ? 'success' : 'warning'} />
              </View>
            ))}
            {clientDocs.slice(0, 3).map((doc) => (
              <View key={doc.id} style={[styles.docRow, isRtl && styles.rowReverse]}>
                <Text style={styles.docName}>
                  {doc.type} ({doc.jobNumber})
                </Text>
                <Badge label={doc.title} tone="neutral" />
              </View>
            ))}
          </Card>

          <SectionTitle title={isRtl ? 'إرسال استفسار أو ملاحظة' : 'Submit Inquiry / Comment'} isRtl={isRtl} />
          <Card>
            <TextInput
              style={[styles.input, isRtl && styles.textRight]}
              value={portalJob}
              onChangeText={setPortalJob}
              placeholder="JOB-2026-0101"
            />
            <TextInput
              style={[styles.input, styles.textArea, isRtl && styles.textRight]}
              value={portalText}
              onChangeText={setPortalText}
              placeholder={isRtl ? 'اكتب استفسارك أو ملاحظتك...' : 'Write your inquiry or comment...'}
              multiline
            />
            <ActionButton
              label={strings.submitMessage}
              onPress={() => {
                if (!portalText.trim()) return;
                submitPortalMessage(portalJob, portalText);
                setPortalText('');
                Alert.alert(strings.clientPortal, isRtl ? 'تم إرسال استفسارك بنجاح' : 'Inquiry sent successfully');
              }}
            />
            {portalMessages.map((m) => (
              <View key={m.id} style={styles.msgBubble}>
                <Text style={styles.msgHeader}>{m.jobNumber} • {m.timestamp}</Text>
                <Text style={styles.msgBody}>{m.message}</Text>
                {m.reply ? (
                  <Text style={styles.msgReply}>
                    ↳ {isRtl ? 'الرد:' : 'Reply:'} {m.reply}
                  </Text>
                ) : null}
              </View>
            ))}
          </Card>
        </ScrollView>
      </DashboardShell>
    );
  }

  const activeJobsCount = shipments.filter((s) => s.status !== 'Closed').length;
  const pendingInqCount = inquiries.filter((i) => i.status === 'New' || i.status === 'Under Review').length;
  const overdueInvCount = financeRecords.filter((f) => f.status === 'Overdue').length;
  const unreturnedCount = shipments.filter((s) => !s.emptyReturned).length;
  const activeAlerts = alerts.filter((a) => !a.resolved);

  const totalRevenueSar = financeRecords
    .filter((f) => f.type === 'Client Invoice')
    .reduce((sum, f) => sum + f.amount * CURRENCY_RATES_TO_SAR[f.currency], 0);
  const totalCollectedSar = financeRecords
    .filter((f) => f.type === 'Client Invoice')
    .reduce((sum, f) => sum + f.paidAmount * CURRENCY_RATES_TO_SAR[f.currency], 0);

  const chartMultiplier = timeRange === 'day' ? 0.3 : timeRange === 'week' ? 1 : timeRange === 'month' ? 3.2 : 12;
  const chartBars = [
    { label: isRtl ? 'السبت' : 'Sat', value: Math.round(18000 * chartMultiplier), displayValue: `${Math.round(18 * chartMultiplier)}K` },
    { label: isRtl ? 'الأحد' : 'Sun', value: Math.round(30500 * chartMultiplier), displayValue: `${Math.round(30.5 * chartMultiplier)}K` },
    { label: isRtl ? 'الإثنين' : 'Mon', value: Math.round(43000 * chartMultiplier), displayValue: `${Math.round(43 * chartMultiplier)}K` },
    { label: isRtl ? 'الثلاثاء' : 'Tue', value: Math.round(24000 * chartMultiplier), displayValue: `${Math.round(24 * chartMultiplier)}K` },
    { label: isRtl ? 'الأربعاء' : 'Wed', value: Math.round(36000 * chartMultiplier), displayValue: `${Math.round(36 * chartMultiplier)}K` },
    { label: isRtl ? 'الخميس' : 'Thu', value: Math.round(29000 * chartMultiplier), displayValue: `${Math.round(29 * chartMultiplier)}K` },
    { label: isRtl ? 'الجمعة' : 'Fri', value: Math.round(15000 * chartMultiplier), displayValue: `${Math.round(15 * chartMultiplier)}K` },
  ];

  const kpis = [
    {
      label: isRtl ? 'قيمة فواتير العملاء' : 'Client Invoices',
      value: `${Math.round(totalRevenueSar).toLocaleString()} SAR`,
      icon: 'receipt-outline' as const,
      accent: COLORS.orange,
    },
    {
      label: isRtl ? 'المبالغ المحصلة' : 'Collected Amount',
      value: `${Math.round(totalCollectedSar).toLocaleString()} SAR`,
      icon: 'wallet-outline' as const,
      accent: COLORS.success,
    },
    {
      label: strings.activeJobs,
      value: String(activeJobsCount),
      icon: 'boat-outline' as const,
      accent: COLORS.text,
    },
    {
      label: strings.pendingInquiries,
      value: String(pendingInqCount),
      icon: 'chatbubbles-outline' as const,
      accent: COLORS.info,
    },
    {
      label: strings.unreturnedContainers,
      value: String(unreturnedCount),
      icon: 'cube-outline' as const,
      accent: COLORS.danger,
    },
  ];

  return (
    <DashboardShell pageTitle={strings.dashboard}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Hero Header */}
        <View style={[styles.heroRow, isRtl && styles.rowReverse]}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.heroEyebrow, isRtl && styles.textRight]}>
              {isRtl ? 'نظرة عامة على نظامك' : 'System Overview'}
            </Text>
            <Text style={[styles.heroTitle, isRtl && styles.textRight]}>
              {isRtl ? 'أهلاً بك في لوحة التحكم' : 'Welcome to Dashboard'}
              <Text style={{ color: COLORS.orange }}>.</Text>
            </Text>
            <Text style={[styles.heroSub, isRtl && styles.textRight]}>
              {isRtl
                ? 'كل ما تحتاجه لمتابعة الشحنات والعملاء والمالية واتخاذ خطواتك القادمة.'
                : 'Everything you need to track shipments, clients, and finance.'}
            </Text>
          </View>

          <View style={[styles.heroActions, isRtl && styles.rowReverse]}>
            <View style={styles.datePill}>
              <Ionicons name="calendar-outline" size={14} color={COLORS.textSecondary} />
              <Text style={styles.datePillText}>27 Dec 2026</Text>
            </View>
          </View>
        </View>

        {/* Notice Banner */}
        <View style={[styles.noticeBanner, isRtl && styles.rowReverse]}>
          <Ionicons name="flask-outline" size={16} color={COLORS.orange} />
          <Text style={[styles.noticeText, isRtl && styles.textRight]}>
            {isRtl
              ? 'يعمل النظام بالمنطق الأمامي الكامل — جميع العمليات والتغييرات تُحفظ وتُسجل في سجل التدقيق مباشرة.'
              : 'Frontend interactive logic active — all operations update live state and Audit Log.'}
          </Text>
        </View>

        {/* Timeframe Filter Card */}
        <Card>
          <View style={[styles.filterRow, isRtl && styles.rowReverse]}>
            <Text style={styles.filterLabel}>{isRtl ? 'الفترة الزمنية' : 'Timeframe'}</Text>
            <View style={[styles.filterPills, isRtl && styles.rowReverse]}>
              {(
                [
                  { k: 'day', ar: 'اليوم', en: 'Today' },
                  { k: 'week', ar: 'الأسبوع', en: 'Week' },
                  { k: 'month', ar: 'الشهر', en: 'Month' },
                  { k: 'year', ar: 'السنة', en: 'Year' },
                ] as const
              ).map((item) => {
                const active = timeRange === item.k;
                return (
                  <TouchableOpacity
                    key={item.k}
                    style={[styles.tfPill, active && styles.tfPillActive]}
                    onPress={() => setTimeRange(item.k)}
                  >
                    <Text style={[styles.tfText, active && styles.tfTextActive]}>
                      {isRtl ? item.ar : item.en}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </Card>

        {/* 5 KPI Cards */}
        <View style={[styles.kpiGrid, isRtl && styles.rowReverse]}>
          {kpis.map((k, idx) => (
            <View
              key={idx}
              style={[styles.kpiCard, { width: isWide ? '18.8%' : '48%' }]}
            >
              <View style={[styles.kpiTop, isRtl && styles.rowReverse]}>
                <Text style={styles.kpiLabel} numberOfLines={1}>
                  {k.label}
                </Text>
                <View style={styles.kpiIconBox}>
                  <Ionicons name={k.icon} size={15} color={k.accent} />
                </View>
              </View>
              <Text style={[styles.kpiValue, isRtl && styles.textRight]}>{k.value}</Text>
            </View>
          ))}
        </View>

        {/* 7-Day Bar Chart */}
        <BarChartCard
          title={
            isRtl
              ? 'حركة الإيرادات والشحنات • آخر 7 أيام (ر.س)'
              : 'Revenue & Shipment Activity • Last 7 Days (SAR)'
          }
          bars={chartBars}
          isRtl={isRtl}
        />

        {/* Alerts & Team Performance Split */}
        <View style={[isWide ? styles.twoColRow : undefined, isWide && isRtl && styles.rowReverse]}>
          <View style={isWide ? { flex: 1 } : undefined}>
            <SectionTitle title={`${strings.alertsCenter} (${activeAlerts.length})`} isRtl={isRtl} />
            {activeAlerts.length === 0 ? (
              <Card>
                <Text style={styles.metaText}>{isRtl ? 'لا توجد تنبيهات نشطة' : 'All alerts resolved'}</Text>
              </Card>
            ) : (
              activeAlerts.map((alt) => (
                <Card key={alt.id}>
                  <View style={[styles.rowBetween, isRtl && styles.rowReverse]}>
                    <Badge
                      label={alt.category}
                      tone={alt.severity === 'high' ? 'danger' : 'warning'}
                    />
                    <ActionButton
                      label={strings.resolve}
                      variant="outline"
                      onPress={() => resolveAlert(alt.id)}
                    />
                  </View>
                  <Text style={[styles.alertText, isRtl && styles.textRight]}>
                    {language === 'ar' ? alt.titleAr : alt.titleEn}
                  </Text>
                </Card>
              ))
            )}
          </View>

          <View style={isWide ? { flex: 1 } : undefined}>
            <SectionTitle title={isRtl ? 'أداء الموظفين والمؤشرات' : 'Team KPI & Overdue'} isRtl={isRtl} />
            <Card>
              {employees.map((emp) => (
                <View key={emp.id} style={[styles.reportRow, isRtl && styles.rowReverse]}>
                  <Text style={styles.metaText}>
                    {emp.name} ({emp.department})
                  </Text>
                  <Badge
                    label={`KPI ${emp.kpiScore}%`}
                    tone={emp.kpiScore >= 90 ? 'success' : 'warning'}
                  />
                </View>
              ))}
              <View style={[styles.reportRow, isRtl && styles.rowReverse]}>
                <Text style={styles.metaText}>{strings.overdueInvoices}</Text>
                <Badge label={`${overdueInvCount}`} tone={overdueInvCount > 0 ? 'danger' : 'success'} />
              </View>
            </Card>
          </View>
        </View>
      </ScrollView>
    </DashboardShell>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 36, maxWidth: 1360, width: '100%', alignSelf: 'center' },
  heroRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 14,
  },
  heroEyebrow: { fontSize: 12, fontWeight: '700', color: COLORS.orange, marginBottom: 4 },
  heroTitle: { fontSize: 26, fontWeight: '800', color: COLORS.text, marginBottom: 4 },
  heroSub: { fontSize: 13, color: COLORS.textSecondary },
  heroActions: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  datePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  datePillText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  noticeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.orangeLight,
    borderWidth: 1,
    borderColor: COLORS.orangeBorder,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    marginBottom: 14,
  },
  noticeText: { flex: 1, fontSize: 12, color: COLORS.orange, fontWeight: '600' },
  filterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
  },
  filterLabel: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  filterPills: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  tfPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tfPillActive: {
    backgroundColor: COLORS.orangeLight,
    borderColor: COLORS.orange,
  },
  tfText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  tfTextActive: { color: COLORS.orange, fontWeight: '700' },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 14,
  },
  kpiCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  kpiTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    gap: 6,
  },
  kpiIconBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: COLORS.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiLabel: { fontSize: 12, color: COLORS.textSecondary, fontWeight: '600', flex: 1 },
  kpiValue: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  twoColRow: { flexDirection: 'row', gap: 16 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  rowReverse: { flexDirection: 'row-reverse' },
  alertText: { fontSize: 13, color: COLORS.text, marginTop: 8, fontWeight: '500' },
  textRight: { textAlign: 'right' },
  reportRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  metaText: { fontSize: 12, color: COLORS.textSecondary },
  jobTitle: { fontSize: 14, fontWeight: '800', color: COLORS.text },
  driverBox: {
    marginTop: 6,
    padding: 8,
    backgroundColor: COLORS.bg,
    borderRadius: 8,
    fontSize: 12,
    color: COLORS.text,
    fontWeight: '600',
  },
  btnRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  docRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  docName: { fontSize: 12, color: COLORS.text, fontWeight: '600', flex: 1 },
  input: {
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 10,
    fontSize: 13,
    marginBottom: 8,
  },
  textArea: { minHeight: 70, textAlignVertical: 'top' },
  msgBubble: {
    marginTop: 10,
    padding: 10,
    backgroundColor: COLORS.bg,
    borderRadius: 8,
  },
  msgHeader: { fontSize: 11, color: COLORS.textMuted, fontWeight: '600' },
  msgBody: { fontSize: 13, color: COLORS.text, marginTop: 2 },
  msgReply: { fontSize: 12, color: COLORS.success, marginTop: 4, fontWeight: '600' },
});
