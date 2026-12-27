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
import { Currency, ShipmentMode } from '../../types/erp';

type CrmTab = 'inquiries' | 'quotations' | 'clients';

export default function CrmScreen() {
  const {
    language,
    role,
    clients,
    inquiries,
    quotations,
    addInquiry,
    addInquiryNote,
    convertInquiryToQuotation,
    addQuotation,
    approveQuotation,
    convertQuotationToJob,
  } = useErp();

  const strings = t(language);
  const isRtl = language === 'ar';
  const [tab, setTab] = useState<CrmTab>('inquiries');

  // New Inquiry Modal
  const [inqModal, setInqModal] = useState(false);
  const [inqMode, setInqMode] = useState<ShipmentMode>('Sea');
  const [inqOrigin, setInqOrigin] = useState('Shanghai, CN');
  const [inqDest, setInqDest] = useState('Jeddah Islamic Port, SA');
  const [inqCargo, setInqCargo] = useState('');

  // Quick Note Modal
  const [noteTarget, setNoteTarget] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');

  // New Quotation Modal
  const [qtModal, setQtModal] = useState(false);
  const [qtCurrency, setQtCurrency] = useState<Currency>('SAR');
  const [qtLang, setQtLang] = useState<'ar' | 'en' | 'bilingual'>('bilingual');
  const [qtCost, setQtCost] = useState('4500');
  const [qtSell, setQtSell] = useState('6200');
  const [qtDiscount, setQtDiscount] = useState('0');

  const canSeeMargin = role === 'Management' || role === 'Finance';

  return (
    <View style={styles.screen}>
      <AppHeader title={strings.crm} />
      <SegmentedTabs
        active={tab}
        onChange={setTab}
        tabs={[
          { key: 'inquiries', label: `${strings.inquiries} (${inquiries.length})` },
          { key: 'quotations', label: `${strings.quotations} (${quotations.length})` },
          { key: 'clients', label: `${strings.clients} (${clients.length})` },
        ]}
      />

      <ScrollView contentContainerStyle={styles.content}>
        {tab === 'inquiries' && (
          <>
            <View style={[styles.topActionRow, isRtl && styles.rowReverse]}>
              <SectionTitle title={strings.inquiries} isRtl={isRtl} />
              <ActionButton label={`+ ${strings.newInquiry}`} onPress={() => setInqModal(true)} />
            </View>

            {inquiries.map((inq) => (
              <Card key={inq.id}>
                <View style={[styles.rowBetween, isRtl && styles.rowReverse]}>
                  <Text style={styles.cardTitle}>{inq.id}</Text>
                  <View style={[styles.badgeRow, isRtl && styles.rowReverse]}>
                    {inq.isOverdue && (
                      <Badge label={isRtl ? 'متأخر' : 'Overdue'} tone="danger" />
                    )}
                    <Badge
                      label={inq.status}
                      tone={inq.status === 'Quoted' ? 'success' : inq.status === 'New' ? 'info' : 'warning'}
                    />
                  </View>
                </View>

                <Text style={[styles.clientName, isRtl && styles.textRight]}>{inq.clientName}</Text>
                <Text style={[styles.metaText, isRtl && styles.textRight]}>
                  {inq.mode}: {inq.originPort} → {inq.destinationPort}
                </Text>
                <Text style={[styles.metaText, isRtl && styles.textRight]}>{inq.cargoDescription}</Text>
                <Text style={[styles.subMeta, isRtl && styles.textRight]}>
                  {isRtl ? 'المسؤول:' : 'Owner:'} {inq.responsibleEmployee} • {isRtl ? 'المتابعة:' : 'Follow-up:'}{' '}
                  {inq.nextFollowUpDate}
                </Text>

                {inq.correspondence.length > 0 && (
                  <View style={styles.notesBox}>
                    {inq.correspondence.slice(-2).map((c) => (
                      <Text key={c.id} style={[styles.noteLine, isRtl && styles.textRight]}>
                        • {c.author}: {c.note}
                      </Text>
                    ))}
                  </View>
                )}

                <View style={[styles.btnRow, isRtl && styles.rowReverse]}>
                  <ActionButton
                    label={isRtl ? 'إضافة متابعة' : 'Add Note'}
                    variant="outline"
                    onPress={() => setNoteTarget(inq.id)}
                  />
                  {!inq.convertedQuotationId ? (
                    <ActionButton
                      label={strings.convertToQuote}
                      variant="secondary"
                      onPress={() => {
                        const res = convertInquiryToQuotation(inq.id);
                        Alert.alert(strings.crm, res.message);
                      }}
                    />
                  ) : (
                    <Badge label={`→ ${inq.convertedQuotationId}`} tone="success" />
                  )}
                </View>
              </Card>
            ))}
          </>
        )}

        {tab === 'quotations' && (
          <>
            <View style={[styles.topActionRow, isRtl && styles.rowReverse]}>
              <SectionTitle title={strings.quotations} isRtl={isRtl} />
              <ActionButton label={`+ ${strings.newQuotation}`} onPress={() => setQtModal(true)} />
            </View>

            {quotations.map((qt) => {
              const totalCost = qt.items.reduce((s, i) => s + i.cost, 0);
              const totalSell = qt.items.reduce((s, i) => s + i.sellingPrice, 0);
              const netSell = totalSell * (1 - qt.discountPercent / 100);
              const margin = netSell - totalCost;

              return (
                <Card key={qt.id}>
                  <View style={[styles.rowBetween, isRtl && styles.rowReverse]}>
                    <Text style={styles.cardTitle}>
                      {qt.id} (v{qt.version})
                    </Text>
                    <Badge
                      label={qt.status}
                      tone={
                        qt.status === 'Approved' || qt.status === 'Converted'
                          ? 'success'
                          : qt.status === 'Rejected'
                          ? 'danger'
                          : 'warning'
                      }
                    />
                  </View>
                  <Text style={[styles.clientName, isRtl && styles.textRight]}>{qt.clientName}</Text>
                  <Text style={[styles.metaText, isRtl && styles.textRight]}>
                    {qt.mode} | {qt.originPort} → {qt.destinationPort}
                  </Text>
                  <Text style={[styles.subMeta, isRtl && styles.textRight]}>
                    {isRtl ? 'اللغة:' : 'Format:'} {qt.languageFormat.toUpperCase()} • {isRtl ? 'العملة:' : 'Currency:'}{' '}
                    {qt.currency} (Rate: {qt.exchangeRate}) • {isRtl ? 'الصلاحية:' : 'Validity:'} {qt.validityDays}d
                  </Text>

                  <View style={styles.priceBox}>
                    <Text style={styles.priceLine}>
                      {isRtl ? 'سعر البيع:' : 'Selling:'} {Math.round(netSell).toLocaleString()} {qt.currency}{' '}
                      {qt.discountPercent > 0 ? `(-${qt.discountPercent}%)` : ''}
                    </Text>
                    {canSeeMargin ? (
                      <Text style={styles.marginLine}>
                        {isRtl ? 'التكلفة:' : 'Cost:'} {totalCost.toLocaleString()} |{' '}
                        {isRtl ? 'الربح:' : 'Margin:'} {Math.round(margin).toLocaleString()} {qt.currency}
                      </Text>
                    ) : (
                      <Text style={styles.restrictedText}>🔒 {strings.restrictedToManagement}</Text>
                    )}
                  </View>

                  <Text style={[styles.historyLine, isRtl && styles.textRight]}>
                    {qt.amendmentHistory[qt.amendmentHistory.length - 1]}
                  </Text>

                  <View style={[styles.btnRow, isRtl && styles.rowReverse]}>
                    {qt.status === 'Pending Approval' && (
                      <ActionButton
                        label={strings.approve}
                        variant="secondary"
                        onPress={() => {
                          const res = approveQuotation(qt.id);
                          Alert.alert(strings.quotations, res.message);
                        }}
                      />
                    )}
                    {qt.status === 'Approved' && !qt.convertedJobNumber && (
                      <ActionButton
                        label={strings.convertToJob}
                        onPress={() => {
                          const res = convertQuotationToJob(qt.id);
                          Alert.alert(strings.quotations, res.message);
                        }}
                      />
                    )}
                    {qt.convertedJobNumber && (
                      <Badge label={`→ ${qt.convertedJobNumber}`} tone="success" />
                    )}
                  </View>
                </Card>
              );
            })}
          </>
        )}

        {tab === 'clients' && (
          <>
            <SectionTitle title={strings.clients} isRtl={isRtl} />
            {clients.map((cl) => (
              <Card key={cl.id}>
                <View style={[styles.rowBetween, isRtl && styles.rowReverse]}>
                  <Text style={styles.cardTitle}>{isRtl ? cl.nameAr : cl.nameEn}</Text>
                  <Badge label={cl.country} tone="info" />
                </View>
                <Text style={[styles.metaText, isRtl && styles.textRight]}>
                  {cl.contactPerson} • {cl.phone}
                </Text>
                <Text style={[styles.subMeta, isRtl && styles.textRight]}>
                  CR: {cl.crNumber} | Tax: {cl.taxNumber}
                </Text>
                <Text style={[styles.subMeta, isRtl && styles.textRight]}>{cl.email}</Text>
              </Card>
            ))}
          </>
        )}
      </ScrollView>

      {/* New Inquiry Modal */}
      <Modal visible={inqModal} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{strings.newInquiry}</Text>
            <View style={styles.pillRow}>
              {(['Sea', 'Air', 'Land'] as ShipmentMode[]).map((m) => (
                <TouchableOpacity
                  key={m}
                  style={[styles.modePill, inqMode === m && styles.modePillActive]}
                  onPress={() => setInqMode(m)}
                >
                  <Text style={[styles.modeText, inqMode === m && { color: '#FFF' }]}>{m}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput style={styles.input} value={inqOrigin} onChangeText={setInqOrigin} placeholder="Origin Port" />
            <TextInput style={styles.input} value={inqDest} onChangeText={setInqDest} placeholder="Destination Port" />
            <TextInput
              style={styles.input}
              value={inqCargo}
              onChangeText={setInqCargo}
              placeholder={isRtl ? 'وصف البضاعة...' : 'Cargo description...'}
            />
            <View style={styles.btnRow}>
              <ActionButton label={strings.cancel} variant="outline" onPress={() => setInqModal(false)} />
              <ActionButton
                label={strings.save}
                onPress={() => {
                  const res = addInquiry({
                    clientId: clients[0].id,
                    mode: inqMode,
                    originPort: inqOrigin,
                    destinationPort: inqDest,
                    cargoDescription: inqCargo || 'General Cargo 1x40HC',
                  });
                  setInqCargo('');
                  setInqModal(false);
                  Alert.alert(strings.crm, res.message);
                }}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Add Note Modal */}
      <Modal visible={Boolean(noteTarget)} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{isRtl ? 'إضافة مراسلة / متابعة' : 'Add Correspondence'}</Text>
            <TextInput
              style={styles.input}
              value={noteText}
              onChangeText={setNoteText}
              placeholder={isRtl ? 'تفاصيل المتابعة...' : 'Follow-up details...'}
            />
            <View style={styles.btnRow}>
              <ActionButton label={strings.cancel} variant="outline" onPress={() => setNoteTarget(null)} />
              <ActionButton
                label={strings.save}
                onPress={() => {
                  if (noteTarget) addInquiryNote(noteTarget, noteText);
                  setNoteText('');
                  setNoteTarget(null);
                }}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* New Quotation Modal */}
      <Modal visible={qtModal} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{strings.newQuotation}</Text>
            <View style={styles.pillRow}>
              {(['SAR', 'USD', 'EGP'] as Currency[]).map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[styles.modePill, qtCurrency === c && styles.modePillActive]}
                  onPress={() => setQtCurrency(c)}
                >
                  <Text style={[styles.modeText, qtCurrency === c && { color: '#FFF' }]}>{c}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.pillRow}>
              {(['ar', 'en', 'bilingual'] as const).map((lf) => (
                <TouchableOpacity
                  key={lf}
                  style={[styles.modePill, qtLang === lf && styles.modePillActive]}
                  onPress={() => setQtLang(lf)}
                >
                  <Text style={[styles.modeText, qtLang === lf && { color: '#FFF' }]}>{lf.toUpperCase()}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput style={styles.input} value={qtCost} onChangeText={setQtCost} keyboardType="numeric" placeholder="Cost" />
            <TextInput style={styles.input} value={qtSell} onChangeText={setQtSell} keyboardType="numeric" placeholder="Selling Price" />
            <TextInput style={styles.input} value={qtDiscount} onChangeText={setQtDiscount} keyboardType="numeric" placeholder="Discount %" />
            <View style={styles.btnRow}>
              <ActionButton label={strings.cancel} variant="outline" onPress={() => setQtModal(false)} />
              <ActionButton
                label={strings.save}
                onPress={() => {
                  const res = addQuotation({
                    clientId: clients[0].id,
                    mode: 'Sea',
                    originPort: 'Shanghai, CN',
                    destinationPort: 'Jeddah, SA',
                    currency: qtCurrency,
                    languageFormat: qtLang,
                    discountPercent: Number(qtDiscount) || 0,
                    items: [
                      {
                        id: `QI-${Date.now()}`,
                        category: 'Freight',
                        description: 'Freight & Clearance Package',
                        cost: Number(qtCost) || 4500,
                        sellingPrice: Number(qtSell) || 6200,
                      },
                    ],
                  });
                  setQtModal(false);
                  Alert.alert(strings.quotations, res.message);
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
  badgeRow: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  cardTitle: { fontSize: 14, fontWeight: '800', color: COLORS.navy },
  clientName: { fontSize: 13, fontWeight: '700', color: COLORS.text, marginTop: 4 },
  metaText: { fontSize: 12, color: COLORS.textSecondary, marginTop: 3 },
  subMeta: { fontSize: 11, color: COLORS.textMuted, marginTop: 3 },
  textRight: { textAlign: 'right' },
  notesBox: { backgroundColor: COLORS.bg, padding: 8, borderRadius: 8, marginTop: 8 },
  noteLine: { fontSize: 11, color: COLORS.textSecondary, marginBottom: 2 },
  btnRow: { flexDirection: 'row', gap: 8, marginTop: 10, alignItems: 'center', flexWrap: 'wrap' },
  priceBox: { backgroundColor: COLORS.bg, padding: 8, borderRadius: 8, marginTop: 8 },
  priceLine: { fontSize: 13, fontWeight: '700', color: COLORS.navy },
  marginLine: { fontSize: 12, fontWeight: '600', color: COLORS.success, marginTop: 2 },
  restrictedText: { fontSize: 11, color: COLORS.warning, marginTop: 2, fontWeight: '600' },
  historyLine: { fontSize: 11, color: COLORS.textMuted, marginTop: 6, fontStyle: 'italic' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', justifyContent: 'center', padding: 20 },
  modalCard: { backgroundColor: '#FFF', borderRadius: 14, padding: 16 },
  modalTitle: { fontSize: 16, fontWeight: '700', color: COLORS.navy, marginBottom: 10, textAlign: 'center' },
  pillRow: { flexDirection: 'row', gap: 8, marginBottom: 10, justifyContent: 'center' },
  modePill: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 8, backgroundColor: COLORS.bg },
  modePillActive: { backgroundColor: COLORS.navy },
  modeText: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary },
  input: { backgroundColor: COLORS.bg, borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, padding: 10, fontSize: 13, marginBottom: 8 },
});
