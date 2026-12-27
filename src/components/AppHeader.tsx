import React from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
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

export function AppHeader({ title }: { title?: string }) {
  const insets = useSafeAreaInsets();
  const { language, toggleLanguage, role, setRole } = useErp();
  const [roleModalOpen, setRoleModalOpen] = React.useState(false);
  const strings = t(language);
  const isRtl = language === 'ar';

  return (
    <>
      <View style={[styles.container, { paddingTop: Math.max(insets.top, 10) + 6 }]}>
        <View style={[styles.row, isRtl && styles.rowReverse]}>
          <View style={[styles.brandWrap, isRtl && styles.rowReverse]}>
            <View style={styles.logoBadge}>
              <Text style={styles.logoText}>OS</Text>
            </View>
            <View>
              <Text style={[styles.brandTitle, isRtl && styles.textRight]}>
                {title || strings.appTitle}
              </Text>
              <Text style={[styles.brandSub, isRtl && styles.textRight]}>
                {strings.appSubtitle}
              </Text>
            </View>
          </View>

          <View style={[styles.actionsWrap, isRtl && styles.rowReverse]}>
            <TouchableOpacity
              style={styles.rolePill}
              onPress={() => setRoleModalOpen(true)}
              activeOpacity={0.8}
            >
              <Ionicons name="shield-checkmark-outline" size={14} color={COLORS.orange} />
              <Text style={styles.rolePillText} numberOfLines={1}>
                {ROLE_LABELS[role][language]}
              </Text>
              <Ionicons name="chevron-down" size={12} color="#CBD5E1" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.langBtn}
              onPress={toggleLanguage}
              activeOpacity={0.8}
            >
              <Text style={styles.langBtnText}>{strings.language}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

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
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.navy,
    paddingHorizontal: 14,
    paddingBottom: 12,
    borderBottomWidth: 3,
    borderBottomColor: COLORS.orange,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  rowReverse: {
    flexDirection: 'row-reverse',
  },
  brandWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  logoBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.orange,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 15,
  },
  brandTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  brandSub: {
    color: '#CBD5E1',
    fontSize: 11,
  },
  textRight: {
    textAlign: 'right',
  },
  actionsWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rolePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.navyLight,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#334155',
    maxWidth: 135,
  },
  rolePillText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  langBtn: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
  },
  langBtnText: {
    color: COLORS.navy,
    fontSize: 11,
    fontWeight: '800',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    gap: 8,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.navy,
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
  roleOptionText: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '600',
  },
  roleOptionTextActive: {
    color: COLORS.navy,
    fontWeight: '700',
  },
});
