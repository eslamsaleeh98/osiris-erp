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
import { SHIPMENT_STATUS_LABELS, t } from '../../i18n/translations';
import { COLORS } from '../../theme/colors';
import { DocumentType, SHIPMENT_STATUS_ORDER } from '../../types/erp';

type ShipTab = 'operations' | 'documents';

const DOC_TYPES: DocumentType[] = [
  'Commercial Invoice',
  'Packing List',
  'Bill of Lading',
  'Certificate of Origin',
  'SABER Certificate',
  'Bayan',
  'Delivery Order',
  'POD',
  'EIR',
];

export default function ShipmentsScreen() {
  const {
    language,
    role,
    shipments,
    documents,
    advanceShipmentStatus,
    updateShipmentDelivery,
    uploadDocument,
    markDocumentValid,
    closeJob,
  } = useErp();

  const strings = t(language);
  const isRtl = language === 'ar';
  const isClient = role === 'ClientPortal';
  const [tab, setTab] = useState<ShipTab>('operations');

  // Status picker modal
  const [statusModalJob, setStatusModalJob] = useState<string | null>(null);

  // Driver modal
  const [driverModalJob, setDriverModalJob] = useState<string | null>(null);
  const [driverName, setDriverName] = useState('');
  const [driverPhone, setDriverPhone] = useState('');

  // Upload Doc modal
  const [docModalOpen, setDocModalOpen] = useState(false);
  const [docType, setDocType] = useState<DocumentType>('POD');
  const [docJob, setDocJob] = useState(shipments[0]?.jobNumber ?? 'JOB-2026-0101');
  const [docTitle, setDocTitle] = useState('');

  return (
    <View style={styles.screen}>
      <AppHeader title={strings.shipments} />
      <SegmentedTabs
        active={tab}
        onChange={setTab}
        tabs={[
          { key: 'operations', label: `${strings.shipments} (${shipments.length})` },
          { key: 'documents', label: `${strings.documents} (${documents.length})` },
        ]}
      />

      <ScrollView contentContainerStyle={styles.content}>
        {tab === 'operations' && (
          <>
            <SectionTitle title={isRtl ? 'ملفات التشغيل والشحنات' : 'Active Jobs & Operations'} isRtl={isRtl} />
            {shipments.map((shp) => (
              <Card key={shp.id}>
                <View style={[styles.rowBetween, isRtl && styles.rowReverse]}>
                  <Text style={styles.jobTitle}>{shp.jobNumber}</Text>
                  <Badge
                    label={SHIPMENT_STATUS_LABELS[shp.status][language]}
                    tone={
                      shp.status === 'Closed'
                        ? 'success'
                        : shp.delayReason
                        ? 'warning'
                        : 'info'
                    }
                  />
                </View>

                <Text style={[styles.clientName, isRtl && styles.textRight]}>
                  {shp.clientName} • {shp.mode} ({shp.loadType})
                </Text>
                <Text style={[styles.metaText, isRtl && styles.textRight]}>
                  {shp.loadingPort} → {shp.destinationPort}
                </Text>
                <Text style={[styles.metaText, isRtl && styles.textRight]}>
                  BL: {shp.blNumber} | {shp.shippingLine}
                </Text>
                <Text style={[styles.subMeta, isRtl && styles.textRight]}>
                  ETD: {shp.etd} | ETA: {shp.eta} | Bayan: {shp.bayanNumber ?? '-'}
                </Text>

                <View style={[styles.checkRow, isRtl && styles.rowReverse]}>
                  <Badge label={`POD: ${shp.podUploaded ? '✓' : '✗'}`} tone={shp.podUploaded ? 'success' : 'danger'} />
                  <Badge label={`EIR: ${shp.eirUploaded ? '✓' : '✗'}`} tone={shp.eirUploaded ? 'success' : 'danger'} />
                  <Badge
                    label={`${isRtl ? 'الفارغ:' : 'Empty:'} ${shp.emptyReturned ? '✓' : '✗'}`}
                    tone={shp.emptyReturned ? 'success' : 'warning'}
                  />
                </View>

                {shp.delayReason ? (
                  <Text style={[styles.delayText, isRtl && styles.textRight]}>
                    ⚠ {shp.delayReason}
                  </Text>
                ) : null}

                {!isClient && (
                  <View style={[styles.btnRow, isRtl && styles.rowReverse]}>
                    <ActionButton
                      label={strings.advanceStatus}
                      variant="secondary"
                      onPress={() => setStatusModalJob(shp.id)}
                    />
                    <ActionButton
                      label={isRtl ? 'بيانات السائق' : 'Driver'}
                      variant="outline"
                      onPress={() => {
                        setDriverName(shp.driverName ?? '');
                        setDriverPhone(shp.driverPhone ?? '');
                        setDriverModalJob(shp.id);
                      }}
                    />
                    {shp.status !== 'Closed' && (
                      <ActionButton
                        label={strings.closeJob}
                        onPress={() => {
                          const res = closeJob(shp.id);
                          Alert.alert(shp.jobNumber, res.message);
                        }}
                      />
                    )}
                  </View>
                )}
              </Card>
            ))}
          </>
        )}

        {tab === 'documents' && (
          <>
            <View style={[styles.topActionRow, isRtl && styles.rowReverse]}>
              <SectionTitle title={strings.documents} isRtl={isRtl} />
              <ActionButton label={`+ ${strings.uploadDoc}`} onPress={() => setDocModalOpen(true)} />
            </View>

            {documents.map((doc) => (
              <Card key={doc.id}>
                <View style={[styles.rowBetween, isRtl && styles.rowReverse]}>
                  <Text style={styles.jobTitle}>{doc.type}</Text>
                  <Badge
                    label={doc.status}
                    tone={doc.status === 'Valid' ? 'success' : doc.status === 'Expired' ? 'danger' : 'warning'}
                  />
                </View>
                <Text style={[styles.clientName, isRtl && styles.textRight]}>{doc.title}</Text>
                <Text style={[styles.metaText, isRtl && styles.textRight]}>
                  {doc.jobNumber} • {doc.clientName}
                </Text>
                <Text style={[styles.subMeta, isRtl && styles.textRight]}>
                  {doc.amendmentLog[doc.amendmentLog.length - 1]}
                </Text>
                {doc.status !== 'Valid' && !isClient && (
                  <View style={[styles.btnRow, isRtl && styles.rowReverse]}>
                    <ActionButton
                      label={isRtl ? 'تحديث واعتماد المستند' : 'Verify / Renew'}
                      variant="secondary"
                      onPress={() => markDocumentValid(doc.id)}
                    />
                  </View>
                )}
              </Card>
            ))}
          </>
        )}
      </ScrollView>

      {/* 13-Stage Status Picker Modal */}
      <Modal visible={Boolean(statusModalJob)} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { maxHeight: '80%' }]}>
            <Text style={styles.modalTitle}>
              {isRtl ? 'اختر حالة الشحنة (13 مرحلة)' : 'Select Shipment Status (13 Stages)'}
            </Text>
            <ScrollView>
              {SHIPMENT_STATUS_ORDER.map((st) => (
                <TouchableOpacity
                  key={st}
                  style={styles.statusItem}
                  onPress={() => {
                    if (statusModalJob) {
                      const res = advanceShipmentStatus(statusModalJob, st);
                      setStatusModalJob(null);
                      Alert.alert(strings.shipments, res.message);
                    }
                  }}
                >
                  <Text style={styles.statusItemText}>{SHIPMENT_STATUS_LABELS[st][language]}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <ActionButton label={strings.cancel} variant="outline" onPress={() => setStatusModalJob(null)} />
          </View>
        </View>
      </Modal>

      {/* Driver Modal */}
      <Modal visible={Boolean(driverModalJob)} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{isRtl ? 'تحديث بيانات السائق' : 'Assign Driver'}</Text>
            <TextInput style={styles.input} value={driverName} onChangeText={setDriverName} placeholder="Driver Name" />
            <TextInput style={styles.input} value={driverPhone} onChangeText={setDriverPhone} placeholder="Driver Phone" />
            <View style={styles.btnRow}>
              <ActionButton label={strings.cancel} variant="outline" onPress={() => setDriverModalJob(null)} />
              <ActionButton
                label={strings.save}
                onPress={() => {
                  if (driverModalJob) updateShipmentDelivery(driverModalJob, driverName, driverPhone);
                  setDriverModalJob(null);
                }}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Upload Document Modal */}
      <Modal visible={docModalOpen} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{strings.uploadDoc}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
              {DOC_TYPES.map((dt) => (
                <TouchableOpacity
                  key={dt}
                  style={[styles.typeChip, docType === dt && styles.typeChipActive]}
                  onPress={() => setDocType(dt)}
                >
                  <Text style={[styles.typeChipText, docType === dt && { color: '#FFF' }]}>{dt}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TextInput style={styles.input} value={docJob} onChangeText={setDocJob} placeholder="JOB-2026-0101" />
            <TextInput style={styles.input} value={docTitle} onChangeText={setDocTitle} placeholder="File name (e.g. POD-0101.pdf)" />
            <View style={styles.btnRow}>
              <ActionButton label={strings.cancel} variant="outline" onPress={() => setDocModalOpen(false)} />
              <ActionButton
                label={strings.save}
                onPress={() => {
                  const res = uploadDocument({
                    type: docType,
                    jobNumber: docJob,
                    title: docTitle || `${docType.replace(/\s+/g, '-')}-${docJob}.pdf`,
                  });
                  setDocTitle('');
                  setDocModalOpen(false);
                  Alert.alert(strings.documents, res.message);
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
  jobTitle: { fontSize: 14, fontWeight: '800', color: COLORS.navy },
  clientName: { fontSize: 13, fontWeight: '700', color: COLORS.text, marginTop: 4 },
  metaText: { fontSize: 12, color: COLORS.textSecondary, marginTop: 3 },
  subMeta: { fontSize: 11, color: COLORS.textMuted, marginTop: 3 },
  textRight: { textAlign: 'right' },
  checkRow: { flexDirection: 'row', gap: 6, marginTop: 8, flexWrap: 'wrap' },
  delayText: { fontSize: 12, color: COLORS.danger, marginTop: 6, fontWeight: '600' },
  btnRow: { flexDirection: 'row', gap: 8, marginTop: 10, flexWrap: 'wrap' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', justifyContent: 'center', padding: 20 },
  modalCard: { backgroundColor: '#FFF', borderRadius: 14, padding: 16 },
  modalTitle: { fontSize: 16, fontWeight: '700', color: COLORS.navy, marginBottom: 10, textAlign: 'center' },
  statusItem: { paddingVertical: 10, paddingHorizontal: 12, borderRadius: 8, backgroundColor: COLORS.bg, marginBottom: 6 },
  statusItemText: { fontSize: 13, fontWeight: '600', color: COLORS.navy },
  input: { backgroundColor: COLORS.bg, borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, padding: 10, fontSize: 13, marginBottom: 8 },
  typeChip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, backgroundColor: COLORS.bg, marginRight: 6 },
  typeChipActive: { backgroundColor: COLORS.navy },
  typeChipText: { fontSize: 11, fontWeight: '700', color: COLORS.textSecondary },
});
