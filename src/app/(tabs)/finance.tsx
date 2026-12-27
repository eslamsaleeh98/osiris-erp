import React, { useState } from 'react';
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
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
import { Currency, FinanceRecord } from '../../types/erp';

type FinTab = 'accounting' | 'suppliers';

export default function FinanceScreen() {
  const {
    language,
    financeRecords,
    suppliers,
    recordFinancePayment,
    addFinanceRecord,
    recordSupplierPayment,
    addSupplierViolation,
  } = useErp();

  const strings = t(language);
  const isRtl = language === 'ar';
  const [tab, setTab] = useState<FinTab>('accounting');

  // Add Finance Record Modal
  const [finModal, setFinModal] = useState(false);
  const [finJob, setFinJob] = useState('JOB-2026-0101');
  const [finType, setFinType] = useState<FinanceRecord['type']>('Client Invoice');
  const [finCurrency, setFinCurrency] = useState<Currency>('SAR');
  const [finAmount, setFinAmount] = useState('5000');
  const [finDesc, setFinDesc] = useState('');

  // Violation Modal
  const [violTarget, setViolTarget] = useState<string | null>(null);
  const [violText, setViolText] = useState('');

  return (
    <View style={styles.screen}>
      <AppHeader title={strings.finance} />
      <SegmentedTabs
        active={tab}
        onChange={setTab}
        tabs={[
          { key: 'accounting', label: isRtl ? 'المالية والفواتير' : 'Finance & Invoices' },
          { key: 'suppliers', label: `${strings.suppliers} (${suppliers.length})` },
        ]}
      />

      <ScrollView contentContainerStyle={styles.content}>
        {tab === 'accounting' && (
          <>
            <View style={[styles.topActionRow, isRtl && styles.rowReverse]}>
              <SectionTitle title={isRtl ? 'الفواتير والتحصيلات' : 'Invoices & Collections'} isRtl={isRtl} />
              <ActionButton label={`+ ${strings.add}`} onPress={() => setFinModal(true)} />
            </View>

            {financeRecords.map((rec) => {
              const totalWithTax = rec.amount + rec.taxAmount;
              const remaining = Math.max(0, totalWithTax - rec.paidAmount);
              return (
                <Card key={rec.id}>
                  <View style={[styles.rowBetween, isRtl && styles.rowReverse]}>
                    <Text style={styles.cardTitle}>
                      {rec.id} • {rec.jobNumber}
                    </Text>
                    <Badge
                      label={rec.status}
                      tone={
                        rec.status === 'Paid'
                          ? 'success'
                          : rec.status === 'Overdue'
                          ? 'danger'
                          : 'warning'
                      }
                    />
                  </View>
                  <Text style={[styles.clientName, isRtl && styles.textRight]}>
                    {rec.type} — {rec.clientName}
                  </Text>
                  <Text style={[styles.metaText, isRtl && styles.textRight]}>{rec.description}</Text>
                  <Text style={[styles.subMeta, isRtl && styles.textRight]}>
                    {isRtl ? 'مركز التكلفة:' : 'Cost Center:'} {rec.costCenter} | {isRtl ? 'الاستحقاق:' : 'Due:'}{' '}
                    {rec.dueDate}
                  </Text>

                  <View style={styles.amountBox}>
                    <Text style={styles.amountLine}>
                      {isRtl ? 'الإجمالي + الضريبة:' : 'Total + Tax:'} {totalWithTax.toLocaleString()} {rec.currency}
                    </Text>
                    <Text style={styles.metaText}>
                      {isRtl ? 'المدفوع:' : 'Paid:'} {rec.paidAmount.toLocaleString()} |{' '}
                      {isRtl ? 'المتبقي:' : 'Balance:'} {remaining.toLocaleString()} {rec.currency}
                    </Text>
                  </View>

                  {remaining > 0 && (
                    <View style={[styles.btnRow, isRtl && styles.rowReverse]}>
                      <ActionButton
                        label={`${strings.recordPayment} (${remaining.toLocaleString()})`}
                        variant="secondary"
                        onPress={() => {
                          recordFinancePayment(rec.id, remaining);
                          Alert.alert(strings.finance, isRtl ? 'تم تسجيل السداد بالكامل' : 'Full payment recorded');
                        }}
                      />
                    </View>
                  )}
                </Card>
              );
            })}
          </>
        )}

        {tab === 'suppliers' && (
          <>
            <SectionTitle title={strings.suppliers} isRtl={isRtl} />
            {suppliers.map((sup) => {
              const balance = Math.max(0, sup.totalInvoiced - sup.totalPaid);
              return (
                <Card key={sup.id}>
                  <View style={[styles.rowBetween, isRtl && styles.rowReverse]}>
                    <Text style={styles.cardTitle}>{sup.name}</Text>
                    <Badge
                      label={`${isRtl ? 'الالتزام:' : 'Score:'} ${sup.complianceScore}%`}
                      tone={sup.complianceScore >= 90 ? 'success' : 'warning'}
                    />
                  </View>
                  <Text style={[styles.metaText, isRtl && styles.textRight]}>
                    {sup.category} • {sup.services}
                  </Text>
                  <Text style={[styles.subMeta, isRtl && styles.textRight]}>
                    {isRtl ? 'الأسعار المتفق عليها:' : 'Agreed Rates:'} {sup.agreedRateSummary}
                  </Text>
                  <Text style={[styles.subMeta, isRtl && styles.textRight]}>
                    {isRtl ? 'الرحلات المسندة:' : 'Trips:'} {sup.assignedTrips} |{' '}
                    {isRtl ? 'الرصيد المستحق:' : 'Balance:'} {balance.toLocaleString()} SAR
                  </Text>

                  {sup.violations.length > 0 && (
                    <View style={styles.violBox}>
                      {sup.violations.slice(0, 2).map((v, idx) => (
                        <Text key={idx} style={styles.violText}>
                          ⚠ {v}
                        </Text>
                      ))}
                    </View>
                  )}

                  <View style={[styles.btnRow, isRtl && styles.rowReverse]}>
                    {balance > 0 && (
                      <ActionButton
                        label={strings.recordPayment}
                        variant="secondary"
                        onPress={() => {
                          recordSupplierPayment(sup.id, Math.min(5000, balance));
                          Alert.alert(strings.suppliers, isRtl ? 'تم تسجيل دفعة للمورد' : 'Supplier payment recorded');
                        }}
                      />
                    )}
                    <ActionButton
                      label={strings.logViolation}
                      variant="outline"
                      onPress={() => setViolTarget(sup.id)}
                    />
                  </View>
                </Card>
              );
            })}
          </>
        )}
      </ScrollView>

      {/* Add Finance Record Modal */}
      <Modal visible={finModal} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{isRtl ? 'إضافة قيد / فاتورة' : 'New Finance Record'}</Text>
            <View style={styles.pillRow}>
              {(['Client Invoice', 'Supplier Invoice', 'Expense'] as FinanceRecord['type'][]).map((tp) => (
                <TouchableOpacity
                  key={tp}
                  style={[styles.chip, finType === tp && styles.chipActive]}
                  onPress={() => setFinType(tp)}
                >
                  <Text style={[styles.chipText, finType === tp && { color: '#FFF' }]}>{tp}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.pillRow}>
              {(['SAR', 'USD', 'EGP'] as Currency[]).map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[styles.chip, finCurrency === c && styles.chipActive]}
                  onPress={() => setFinCurrency(c)}
                >
                  <Text style={[styles.chipText, finCurrency === c && { color: '#FFF' }]}>{c}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput style={styles.input} value={finJob} onChangeText={setFinJob} placeholder="JOB-2026-0101" />
            <TextInput style={styles.input} value={finAmount} onChangeText={setFinAmount} keyboardType="numeric" placeholder="Amount" />
            <TextInput style={styles.input} value={finDesc} onChangeText={setFinDesc} placeholder="Description" />
            <View style={styles.btnRow}>
              <ActionButton label={strings.cancel} variant="outline" onPress={() => setFinModal(false)} />
              <ActionButton
                label={strings.save}
                onPress={() => {
                  addFinanceRecord({
                    jobNumber: finJob,
                    clientName: 'OSIRIS Account',
                    type: finType,
                    description: finDesc || 'Port & Customs Charges',
                    currency: finCurrency,
                    amount: Number(finAmount) || 1000,
                    costCenter: 'Operations',
                  });
                  setFinDesc('');
                  setFinModal(false);
                }}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Supplier Violation Modal */}
      <Modal visible={Boolean(violTarget)} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{strings.logViolation}</Text>
            <TextInput
              style={styles.input}
              value={violText}
              onChangeText={setViolText}
              placeholder={isRtl ? 'وصف المخالفة أو التأخير...' : 'Violation or delay description...'}
            />
            <View style={styles.btnRow}>
              <ActionButton label={strings.cancel} variant="outline" onPress={() => setViolTarget(null)} />
              <ActionButton
                label={strings.save}
                onPress={() => {
                  if (violTarget) addSupplierViolation(violTarget, violText);
                  setViolText('');
                  setViolTarget(null);
                }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 14, paddingBottom: 28 },
  topActionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  rowReverse: { flexDirection: 'row-reverse' },
  cardTitle: { fontSize: 14, fontWeight: '800', color: COLORS.navy },
  clientName: { fontSize: 13, fontWeight: '700', color: COLORS.text, marginTop: 4 },
  metaText: { fontSize: 12, color: COLORS.textSecondary, marginTop: 3 },
  subMeta: { fontSize: 11, color: COLORS.textMuted, marginTop: 3 },
  textRight: { textAlign: 'right' },
  amountBox: { backgroundColor: COLORS.bg, padding: 8, borderRadius: 8, marginTop: 8 },
  amountLine: { fontSize: 13, fontWeight: '700', color: COLORS.navy },
  btnRow: { flexDirection: 'row', gap: 8, marginTop: 10, flexWrap: 'wrap' },
  violBox: { backgroundColor: COLORS.dangerBg, padding: 8, borderRadius: 8, marginTop: 8 },
  violText: { fontSize: 11, color: COLORS.danger, fontWeight: '600' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', justifyContent: 'center', padding: 20 },
  modalCard: { backgroundColor: '#FFF', borderRadius: 14, padding: 16 },
  modalTitle: { fontSize: 16, fontWeight: '700', color: COLORS.navy, marginBottom: 10, textAlign: 'center' },
  pillRow: { flexDirection: 'row', gap: 6, marginBottom: 10, flexWrap: 'wrap', justifyContent: 'center' },
  chip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, backgroundColor: COLORS.bg },
  chipActive: { backgroundColor: COLORS.navy },
  chipText: { fontSize: 11, fontWeight: '700', color: COLORS.textSecondary },
  input: { backgroundColor: COLORS.bg, borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, padding: 10, fontSize: 13, marginBottom: 8 },
});
