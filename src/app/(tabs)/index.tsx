import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { AppHeader } from '../../components/AppHeader';
import {
  ActionButton,
  Badge,
  Card,
  SectionTitle,
} from '../../components/UiPrimitives';
import { useErp } from '../../context/ErpContext';
import { SHIPMENT_STATUS_LABELS, t } from '../../i18n/translations';
import { COLORS, CURRENCY_RATES_TO_SAR } from '../../theme/colors';

export default function DashboardScreen() {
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

  const [portalJob, setPortalJob] = useState(shipments[0]?.jobNumber ?? 'JOB-2026-0101');
  const [portalText, setPortalText] = useState('');

  if (role === 'ClientPortal') {
    const clientShipments = shipments.filter((s) => s.status !== 'Closed');
    const clientDocs = documents.filter((d) => d.status === 'Valid');
    const clientInvoices = financeRecords.filter((f) => f.type === 'Client Invoice');

    return (
      <View style={styles.screen}>
        <AppHeader title={strings.clientPortal} />
        <ScrollView contentContainerStyle={styles.content}>
          <Card style={{ backgroundColor: COLORS.orangeLight, borderColor: COLORS.orange }}>
            <Text style={[styles.noticeText, isRtl && styles.textRight]}>
              {strings.clientPortalNotice}
            </Text>
          </Card>

          <SectionTitle title={isRtl ? 'متابعة الشحنات المباشرة' : 'Live Shipment Tracking'} isRtl={isRtl} />
          {clientShipments.map((shp) => (
            <Card key={shp.id}>
              <View style={[styles.rowBetween, isRtl && styles.rowReverse]}>
                <Text style={styles.jobTitle}>{shp.jobNumber}</Text>
                <Badge label={SHIPMENT_STATUS_LABELS[shp.status][language]} tone="info" />
              </View>
              <Text style={[styles.metaText, isRtl && styles.textRight]}>
                {shp.loadingPort} → {shp.destinationPort} ({shp.mode})
              </Text>
              <Text style={[styles.metaText, isRtl && styles.textRight]}>
                {isRtl ? 'آخر تحديث:' : 'Last Update:'} {shp.lastUpdate} | {isRtl ? 'الخطوة القادمة:' : 'Next Follow-up:'} {shp.nextFollowUpDate}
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
      </View>
    );
  }

  const activeJobsCount = shipments.filter((s) => s.status !== 'Closed').length;
  const pendingInqCount = inquiries.filter((i) => i.status === 'New' || i.status === 'Under Review').length;
  const overdueInvCount = financeRecords.filter((f) => f.status === 'Overdue').length;
  const unreturnedCount = shipments.filter((s) => !s.emptyReturned).length;
  const activeAlerts = alerts.filter((a) => !a.resolved);

  const delayedShipments = shipments.filter((s) => Boolean(s.delayReason));
  const totalRevenueSar = financeRecords
    .filter((f) => f.type === 'Client Invoice')
    .reduce((sum, f) => sum + f.amount * CURRENCY_RATES_TO_SAR[f.currency], 0);
  const totalCostSar = financeRecords
    .filter((f) => f.type !== 'Client Invoice')
    .reduce((sum, f) => sum + f.amount * CURRENCY_RATES_TO_SAR[f.currency], 0);

  return (
    <View style={styles.screen}>
      <AppHeader />
      <ScrollView contentContainerStyle={styles.content}>
        {/* KPI Grid */}
        <View style={styles.kpiGrid}>
          <KpiCard label={strings.activeJobs} value={String(activeJobsCount)} color={COLORS.navy} />
          <KpiCard label={strings.pendingInquiries} value={String(pendingInqCount)} color={COLORS.info} />
          <KpiCard label={strings.overdueInvoices} value={String(overdueInvCount)} color={COLORS.danger} />
          <KpiCard label={strings.unreturnedContainers} value={String(unreturnedCount)} color={COLORS.orange} />
        </View>

        {/* Alerts & Notifications Center (Section 13) */}
        <SectionTitle title={`${strings.alertsCenter} (${activeAlerts.length})`} isRtl={isRtl} />
        {activeAlerts.length === 0 ? (
          <Card>
            <Text style={styles.metaText}>{isRtl ? 'لا توجد تنبيهات نشطة' : 'All alerts resolved'}</Text>
          </Card>
        ) : (
          activeAlerts.map((alt) => (
            <Card key={alt.id} style={styles.alertCard}>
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

        {/* Reports & Dashboards (Section 14) */}
        <SectionTitle title={strings.reportsOverview} isRtl={isRtl} />
        <Card>
          <Text style={[styles.cardSubTitle, isRtl && styles.textRight]}>
            {isRtl ? 'ملخص الربحية والحجم المستهدف' : 'Profitability & Volume vs Target'}
          </Text>
          <View style={[styles.reportRow, isRtl && styles.rowReverse]}>
            <Text style={styles.metaText}>{isRtl ? 'إجمالي الإيرادات (SAR):' : 'Total Revenue (SAR):'}</Text>
            <Text style={styles.boldVal}>{Math.round(totalRevenueSar).toLocaleString()} SAR</Text>
          </View>
          <View style={[styles.reportRow, isRtl && styles.rowReverse]}>
            <Text style={styles.metaText}>{isRtl ? 'تكاليف الموردين (SAR):' : 'Vendor Costs (SAR):'}</Text>
            <Text style={styles.boldVal}>{Math.round(totalCostSar).toLocaleString()} SAR</Text>
          </View>
          {role === 'Management' || role === 'Finance' ? (
            <View style={[styles.reportRow, isRtl && styles.rowReverse]}>
              <Text style={styles.metaText}>{isRtl ? 'صافي الربح التقديري:' : 'Est. Net Margin:'}</Text>
              <Text style={[styles.boldVal, { color: COLORS.success }]}>
                {Math.round(totalRevenueSar - totalCostSar).toLocaleString()} SAR
              </Text>
            </View>
          ) : (
            <Text style={[styles.restrictedNote, isRtl && styles.textRight]}>
              🔒 {strings.restrictedToManagement}
            </Text>
          )}
          <View style={[styles.reportRow, isRtl && styles.rowReverse]}>
            <Text style={styles.metaText}>{isRtl ? 'حجم الشحنات الفعلي / المستهدف:' : 'Actual vs Target Volume:'}</Text>
            <Text style={styles.boldVal}>{shipments.length} / 10 Jobs</Text>
          </View>
        </Card>

        <Card>
          <Text style={[styles.cardSubTitle, isRtl && styles.textRight]}>
            {isRtl ? 'الشحنات المتأخرة والحاويات غير المرتجعة' : 'Delayed Shipments & Unreturned Containers'}
          </Text>
          {delayedShipments.map((d) => (
            <View key={d.id} style={styles.listItem}>
              <Text style={styles.jobTitle}>
                {d.jobNumber} • {d.clientName}
              </Text>
              <Text style={styles.dangerText}>⚠ {d.delayReason}</Text>
            </View>
          ))}
          {shipments
            .filter((s) => !s.emptyReturned)
            .map((s) => (
              <View key={`free-${s.id}`} style={[styles.reportRow, isRtl && styles.rowReverse]}>
                <Text style={styles.metaText}>
                  {s.jobNumber} ({s.containers[0]})
                </Text>
                <Badge
                  label={`${s.freeTimeDaysRemaining} ${isRtl ? 'أيام مجانية' : 'Free Days'}`}
                  tone={s.freeTimeDaysRemaining <= 2 ? 'danger' : 'warning'}
                />
              </View>
            ))}
        </Card>

        <Card>
          <Text style={[styles.cardSubTitle, isRtl && styles.textRight]}>
            {isRtl ? 'أداء الموظفين (KPI)' : 'Employee Performance Snapshot'}
          </Text>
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
        </Card>
      </ScrollView>
    </View>
  );
}

function KpiCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={[styles.kpiCard, { borderTopColor: color }]}>
      <Text style={[styles.kpiValue, { color }]}>{value}</Text>
      <Text style={styles.kpiLabel} numberOfLines={2}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 14, paddingBottom: 28 },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 14,
  },
  kpiCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    borderTopWidth: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  kpiValue: { fontSize: 22, fontWeight: '800' },
  kpiLabel: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4, fontWeight: '600' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  rowReverse: { flexDirection: 'row-reverse' },
  alertCard: { borderLeftWidth: 4, borderLeftColor: COLORS.danger },
  alertText: { fontSize: 13, color: COLORS.text, marginTop: 8, fontWeight: '500' },
  textRight: { textAlign: 'right' },
  cardSubTitle: { fontSize: 14, fontWeight: '700', color: COLORS.navy, marginBottom: 8 },
  reportRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  metaText: { fontSize: 12, color: COLORS.textSecondary },
  boldVal: { fontSize: 13, fontWeight: '700', color: COLORS.navy },
  restrictedNote: { fontSize: 12, color: COLORS.warning, paddingVertical: 6, fontWeight: '600' },
  listItem: { paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  jobTitle: { fontSize: 13, fontWeight: '700', color: COLORS.navy },
  dangerText: { fontSize: 12, color: COLORS.danger, marginTop: 2 },
  noticeText: { fontSize: 12, color: COLORS.navy, fontWeight: '600' },
  driverBox: {
    marginTop: 6,
    padding: 8,
    backgroundColor: COLORS.bg,
    borderRadius: 8,
    fontSize: 12,
    color: COLORS.navy,
    fontWeight: '600',
  },
  btnRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  docRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  docName: { fontSize: 12, color: COLORS.text, fontWeight: '600', flex: 1 },
  input: {
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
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
