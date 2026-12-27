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
  SegmentedTabs,
} from '../../components/UiPrimitives';
import { useErp } from '../../context/ErpContext';
import { t } from '../../i18n/translations';
import { COLORS } from '../../theme/colors';

type AdminTab = 'hr' | 'payroll' | 'approvals' | 'audit';

export default function AdminScreen() {
  const {
    language,
    employees,
    leaveRequests,
    payrollRuns,
    approvals,
    auditLogs,
    portalMessages,
    handleApproval,
    advancePayrollStatus,
    replyPortalMessage,
  } = useErp();

  const strings = t(language);
  const isRtl = language === 'ar';
  const [tab, setTab] = useState<AdminTab>('hr');
  const [replyText, setReplyText] = useState('');

  return (
    <View style={styles.screen}>
      <AppHeader title={strings.more} />
      <SegmentedTabs
        active={tab}
        onChange={setTab}
        tabs={[
          { key: 'hr', label: strings.hr },
          { key: 'payroll', label: strings.payroll },
          { key: 'approvals', label: `${strings.approvals} (${approvals.filter((a) => a.status === 'Pending').length})` },
          { key: 'audit', label: strings.auditLog },
        ]}
      />

      <ScrollView contentContainerStyle={styles.content}>
        {tab === 'hr' && (
          <>
            <SectionTitle title={isRtl ? 'ملفات الموظفين والأداء' : 'Employees & Monitoring'} isRtl={isRtl} />
            {employees.map((emp) => (
              <Card key={emp.id}>
                <View style={[styles.rowBetween, isRtl && styles.rowReverse]}>
                  <Text style={styles.cardTitle}>{emp.name}</Text>
                  <Badge
                    label={emp.attendanceStatus}
                    tone={emp.attendanceStatus === 'Present' ? 'success' : 'warning'}
                  />
                </View>
                <Text style={[styles.metaText, isRtl && styles.textRight]}>
                  {emp.position} • {emp.department}
                </Text>
                <Text style={[styles.subMeta, isRtl && styles.textRight]}>
                  {isRtl ? 'ساعات اليوم:' : 'Today:'} {emp.workingHoursToday}h |{' '}
                  {isRtl ? 'إضافي:' : 'Overtime:'} {emp.overtimeHoursMonth}h |{' '}
                  {isRtl ? 'رصيد الإجازات:' : 'Leave Bal:'} {emp.leaveBalance}d
                </Text>
                <Text style={[styles.subMeta, isRtl && styles.textRight]}>
                  {isRtl ? 'المهام:' : 'Tasks:'} {emp.completedTasks}/{emp.assignedTasks} | KPI: {emp.kpiScore}% |{' '}
                  {isRtl ? 'الإنذارات:' : 'Warnings:'} {emp.warningsCount}
                </Text>
                <Text style={[styles.subMeta, isRtl && styles.textRight]}>
                  {isRtl ? 'الشهادات:' : 'Certs:'} {emp.trainingCerts.join(', ')}
                </Text>
              </Card>
            ))}

            <SectionTitle title={isRtl ? 'طلبات الإجازات' : 'Leave Requests'} isRtl={isRtl} />
            {leaveRequests.map((lv) => (
              <Card key={lv.id}>
                <View style={[styles.rowBetween, isRtl && styles.rowReverse]}>
                  <Text style={styles.cardTitle}>{lv.employeeName}</Text>
                  <Badge
                    label={lv.status}
                    tone={lv.status === 'Approved' ? 'success' : lv.status === 'Rejected' ? 'danger' : 'warning'}
                  />
                </View>
                <Text style={[styles.metaText, isRtl && styles.textRight]}>
                  {lv.leaveType}: {lv.fromDate} → {lv.toDate}
                </Text>
              </Card>
            ))}
          </>
        )}

        {tab === 'payroll' && (
          <>
            <SectionTitle title={strings.payroll} isRtl={isRtl} />
            {payrollRuns.map((run) => (
              <Card key={run.id}>
                <View style={[styles.rowBetween, isRtl && styles.rowReverse]}>
                  <Text style={styles.cardTitle}>{run.month}</Text>
                  <Badge
                    label={run.status}
                    tone={run.status === 'Paid' ? 'success' : run.status === 'Approved' ? 'info' : 'warning'}
                  />
                </View>
                <Text style={[styles.metaText, isRtl && styles.textRight]}>
                  {isRtl ? 'إجمالي المستحقات:' : 'Gross:'} {run.totalGross.toLocaleString()} SAR |{' '}
                  {isRtl ? 'الاستقطاعات:' : 'Deductions:'} {run.totalDeductions.toLocaleString()} SAR
                </Text>
                <Text style={[styles.boldVal, isRtl && styles.textRight]}>
                  {isRtl ? 'صافي الرواتب:' : 'Net Payroll:'} {run.totalNet.toLocaleString()} SAR (
                  {isRtl ? 'الميزانية:' : 'Budget:'} {run.budgetAmount.toLocaleString()} SAR)
                </Text>
                <Text style={[styles.subMeta, isRtl && styles.textRight]}>
                  {isRtl ? 'توزيع مراكز التكلفة:' : 'Cost Center Split:'} {run.costCenterSummary}
                </Text>

                {run.status !== 'Paid' && (
                  <View style={[styles.btnRow, isRtl && styles.rowReverse]}>
                    <ActionButton
                      label={isRtl ? 'نقل للمرحلة التالية (فصل الصلاحيات)' : 'Advance Payroll Stage'}
                      variant="secondary"
                      onPress={() => {
                        const res = advancePayrollStatus(run.id);
                        Alert.alert(strings.payroll, res.message);
                      }}
                    />
                  </View>
                )}
              </Card>
            ))}

            <SectionTitle title={isRtl ? 'توزيع تكلفة الموظفين (مثال 70/30)' : 'Employee Cost Allocation'} isRtl={isRtl} />
            {employees.map((emp) => (
              <Card key={`pay-${emp.id}`}>
                <View style={[styles.rowBetween, isRtl && styles.rowReverse]}>
                  <Text style={styles.cardTitle}>{emp.name}</Text>
                  <Text style={styles.boldVal}>{(emp.baseSalary + emp.allowances).toLocaleString()} SAR</Text>
                </View>
                <Text style={[styles.metaText, isRtl && styles.textRight]}>{emp.costCenterSplit}</Text>
              </Card>
            ))}
          </>
        )}

        {tab === 'approvals' && (
          <>
            <SectionTitle title={strings.approvals} isRtl={isRtl} />
            {approvals.map((apr) => (
              <Card key={apr.id}>
                <View style={[styles.rowBetween, isRtl && styles.rowReverse]}>
                  <Badge label={apr.category} tone="info" />
                  <Badge
                    label={apr.status}
                    tone={apr.status === 'Approved' ? 'success' : apr.status === 'Rejected' ? 'danger' : 'warning'}
                  />
                </View>
                <Text style={[styles.cardTitle, { marginTop: 6 }, isRtl && styles.textRight]}>{apr.title}</Text>
                <Text style={[styles.subMeta, isRtl && styles.textRight]}>
                  {apr.requestedBy} • {apr.amountLabel ?? ''} • {apr.createdAt}
                </Text>
                {apr.status === 'Pending' && (
                  <View style={[styles.btnRow, isRtl && styles.rowReverse]}>
                    <ActionButton
                      label={strings.approve}
                      variant="secondary"
                      onPress={() => {
                        const res = handleApproval(apr.id, 'Approved');
                        Alert.alert(strings.approvals, res.message);
                      }}
                    />
                    <ActionButton
                      label={strings.reject}
                      variant="danger"
                      onPress={() => {
                        const res = handleApproval(apr.id, 'Rejected');
                        Alert.alert(strings.approvals, res.message);
                      }}
                    />
                  </View>
                )}
              </Card>
            ))}

            <SectionTitle title={isRtl ? 'رسائل بوابة العميل' : 'Client Portal Messages'} isRtl={isRtl} />
            {portalMessages.map((m) => (
              <Card key={m.id}>
                <Text style={styles.cardTitle}>
                  {m.jobNumber} — {m.clientName}
                </Text>
                <Text style={styles.metaText}>{m.message}</Text>
                {m.reply ? (
                  <Text style={styles.replyText}>↳ {m.reply}</Text>
                ) : (
                  <View style={{ marginTop: 8 }}>
                    <TextInput
                      style={styles.input}
                      value={replyText}
                      onChangeText={setReplyText}
                      placeholder={isRtl ? 'اكتب الرد للعميل...' : 'Write reply to client...'}
                    />
                    <ActionButton
                      label={strings.reply}
                      onPress={() => {
                        replyPortalMessage(m.id, replyText);
                        setReplyText('');
                      }}
                    />
                  </View>
                )}
              </Card>
            ))}
          </>
        )}

        {tab === 'audit' && (
          <>
            <SectionTitle title={strings.auditLog} isRtl={isRtl} />
            {auditLogs.map((log) => (
              <Card key={log.id}>
                <View style={[styles.rowBetween, isRtl && styles.rowReverse]}>
                  <Text style={styles.cardTitle}>{log.action}</Text>
                  <Badge label={log.role} tone="neutral" />
                </View>
                <Text style={[styles.metaText, isRtl && styles.textRight]}>
                  {log.entity} ({log.entityId}) • {log.field}: {log.previousValue} → {log.newValue}
                </Text>
                <Text style={[styles.subMeta, isRtl && styles.textRight]}>
                  {log.user} • {log.timestamp}
                </Text>
              </Card>
            ))}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 14, paddingBottom: 28 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  rowReverse: { flexDirection: 'row-reverse' },
  cardTitle: { fontSize: 14, fontWeight: '800', color: COLORS.navy },
  metaText: { fontSize: 12, color: COLORS.textSecondary, marginTop: 3 },
  subMeta: { fontSize: 11, color: COLORS.textMuted, marginTop: 3 },
  boldVal: { fontSize: 13, fontWeight: '700', color: COLORS.navy, marginTop: 4 },
  textRight: { textAlign: 'right' },
  btnRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  replyText: { fontSize: 12, color: COLORS.success, marginTop: 6, fontWeight: '600' },
  input: { backgroundColor: COLORS.bg, borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, padding: 10, fontSize: 13, marginBottom: 8 },
});
