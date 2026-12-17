import React from 'react';
import {
  View, Text, ScrollView, TextInput, Pressable, StyleSheet, ActivityIndicator,
  Image, Modal, KeyboardTypeOptions, ViewStyle, TextStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export const palette = {
  primary: '#176B87', primaryDark: '#12566D', accent: '#64CCC5',
  bg: '#F4F7FA', surface: '#FFFFFF', ink: '#102A43', muted: '#627D98',
  border: '#D9E2EC', success: '#16865B', successBg: '#E5F6EE',
  warning: '#A9620A', warningBg: '#FFF4DB', danger: '#C43D4B', dangerBg: '#FDEBED',
  info: '#2764A5', infoBg: '#EAF2FC', soft: '#EAF3F6',
};

export function AppScreen({ children, scroll = true, contentStyle }: { children: React.ReactNode; scroll?: boolean; contentStyle?: ViewStyle }) {
  return <SafeAreaView className="flex-1 bg-[#F4F7FA]" edges={['top', 'left', 'right']}>
    {scroll ? <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[{ padding: 18, paddingBottom: 32 }, contentStyle]}>{children}</ScrollView>
      : <View style={[{ flex: 1, padding: 18 }, contentStyle]}>{children}</View>}
  </SafeAreaView>;
}

export function AppHeader({ title, subtitle, action, onBack }: { title: string; subtitle?: string; action?: React.ReactNode; onBack?: () => void }) {
  return <View className="mb-5 flex-row items-center justify-between">
    <View className="flex-1 pr-3">
      {onBack ? <Pressable onPress={onBack} className="mb-2 self-start rounded-full bg-white px-3 py-2"><Text className="text-sm font-semibold text-[#176B87]">‹ Kembali</Text></Pressable> : null}
      <Text className="text-2xl font-extrabold text-[#102A43]">{title}</Text>
      {subtitle ? <Text className="mt-1 text-sm text-[#627D98]">{subtitle}</Text> : null}
    </View>
    {action}
  </View>;
}

export function SectionTitle({ title, action }: { title: string; action?: React.ReactNode }) {
  return <View className="mb-3 mt-2 flex-row items-center justify-between"><Text className="text-base font-bold text-[#102A43]">{title}</Text>{action}</View>;
}

export function Panel({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View className="mb-4 rounded-2xl border border-[#E3EAF0] bg-white p-4" style={style}>{children}</View>;
}

export function StatCard({ label, value, hint, tone = 'blue' }: { label: string; value: string | number; hint?: string; tone?: 'blue' | 'green' | 'amber' | 'red' }) {
  const bg = tone === 'green' ? '#E5F6EE' : tone === 'amber' ? '#FFF4DB' : tone === 'red' ? '#FDEBED' : '#EAF3F6';
  const color = tone === 'green' ? '#16865B' : tone === 'amber' ? '#A9620A' : tone === 'red' ? '#C43D4B' : '#176B87';
  return <View className="min-w-[46%] flex-1 rounded-2xl p-4" style={{ backgroundColor: bg }}>
    <Text className="text-xs font-semibold" style={{ color }}>{label}</Text>
    <Text className="mt-2 text-2xl font-extrabold" style={{ color }}>{value}</Text>
    {hint ? <Text className="mt-1 text-xs" style={{ color }}>{hint}</Text> : null}
  </View>;
}

export function AppButton({ title, onPress, variant = 'primary', disabled, testID, compact, loading }: {
  title: string; onPress: () => void; variant?: 'primary' | 'secondary' | 'ghost' | 'danger'; disabled?: boolean; testID?: string; compact?: boolean; loading?: boolean;
}) {
  const backgroundColor = variant === 'primary' ? palette.primary : variant === 'danger' ? palette.danger : variant === 'secondary' ? '#EAF3F6' : 'transparent';
  const color = variant === 'primary' || variant === 'danger' ? '#FFFFFF' : palette.primary;
  return <Pressable testID={testID} accessibilityRole="button" disabled={disabled || loading} onPress={onPress}
    className={`items-center justify-center rounded-xl ${compact ? 'px-3 py-2' : 'px-4 py-3'}`}
    style={{ backgroundColor, opacity: disabled ? 0.45 : 1, borderWidth: variant === 'ghost' ? 0 : variant === 'secondary' ? 1 : 0, borderColor: palette.border }}>
    {loading ? <ActivityIndicator color={color} /> : <Text className="font-bold" style={{ color, fontSize: compact ? 12 : 14 }}>{title}</Text>}
  </Pressable>;
}

export function Field({ label, value, onChangeText, placeholder, keyboardType = 'default', multiline, testID, editable = true, suffix, secureTextEntry }: {
  label: string; value: string; onChangeText: (value: string) => void; placeholder?: string; keyboardType?: KeyboardTypeOptions; multiline?: boolean; testID?: string; editable?: boolean; suffix?: string; secureTextEntry?: boolean;
}) {
  return <View className="mb-3">
    <Text className="mb-1.5 text-sm font-semibold text-[#334E68]">{label}</Text>
    <View className="flex-row items-center rounded-xl border border-[#D9E2EC] bg-white px-3" style={multiline ? { alignItems: 'flex-start' } : undefined}>
      <TextInput testID={testID} value={value} onChangeText={onChangeText} placeholder={placeholder || label} placeholderTextColor="#9FB3C8" keyboardType={keyboardType} multiline={multiline} editable={editable} secureTextEntry={secureTextEntry}
        className="flex-1 py-3 text-sm text-[#102A43]" style={multiline ? { minHeight: 76, textAlignVertical: 'top' } : undefined} />
      {suffix ? <Text className="text-xs text-[#627D98]">{suffix}</Text> : null}
    </View>
  </View>;
}

export function ChoiceChips<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { label: string; value: T }[]; onChange: (value: T) => void }) {
  return <View className="mb-3">
    <Text className="mb-2 text-sm font-semibold text-[#334E68]">{label}</Text>
    <View className="flex-row flex-wrap gap-2">{options.map(option => <Pressable key={option.value} onPress={() => onChange(option.value)} className="rounded-full px-3 py-2" style={{ backgroundColor: value === option.value ? palette.primary : '#FFFFFF', borderWidth: 1, borderColor: value === option.value ? palette.primary : palette.border }}>
      <Text className="text-xs font-semibold" style={{ color: value === option.value ? '#FFFFFF' : palette.ink }}>{option.label}</Text>
    </Pressable>)}</View>
  </View>;
}

export function Pill({ label, tone = 'info' }: { label: string; tone?: 'info' | 'success' | 'warning' | 'danger' | 'neutral' }) {
  const color = tone === 'success' ? palette.success : tone === 'warning' ? palette.warning : tone === 'danger' ? palette.danger : tone === 'neutral' ? palette.muted : palette.info;
  const bg = tone === 'success' ? palette.successBg : tone === 'warning' ? palette.warningBg : tone === 'danger' ? palette.dangerBg : tone === 'neutral' ? '#EFF3F6' : palette.infoBg;
  return <View className="self-start rounded-full px-2.5 py-1" style={{ backgroundColor: bg }}><Text className="text-[10px] font-bold" style={{ color }}>{label}</Text></View>;
}

export function BottomNav({ tabs, active, onChange }: { tabs: { key: string; label: string; icon: string }[]; active: string; onChange: (key: string) => void }) {
  return <SafeAreaView edges={['bottom']} className="border-t border-[#D9E2EC] bg-white">
    <View className="flex-row px-1 pb-1 pt-2">
      {tabs.map(tab => <Pressable key={tab.key} testID={`tab-${tab.key}`} onPress={() => onChange(tab.key)} className="flex-1 items-center py-1">
        <Text className="text-lg" style={{ color: active === tab.key ? palette.primary : '#829AB1' }}>{tab.icon}</Text>
        <Text className="mt-0.5 text-[10px] font-bold" style={{ color: active === tab.key ? palette.primary : '#829AB1' }}>{tab.label}</Text>
      </Pressable>)}
    </View>
  </SafeAreaView>;
}

export function Notice({ message, type = 'info', onClose }: { message: string; type?: 'success' | 'error' | 'info'; onClose: () => void }) {
  const color = type === 'success' ? palette.success : type === 'error' ? palette.danger : palette.info;
  const bg = type === 'success' ? palette.successBg : type === 'error' ? palette.dangerBg : palette.infoBg;
  return <Pressable onPress={onClose} className="mb-3 rounded-xl p-3" style={{ backgroundColor: bg }}><Text className="text-xs font-semibold" style={{ color }}>{message}  ×</Text></Pressable>;
}

export function formatRupiah(value: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value);
}

export function statusLabel(status: string) {
  const labels: Record<string, string> = {
    MENUNGGU_KONFIRMASI: 'Menunggu verifikasi', DIKONFIRMASI: 'Terkonfirmasi', KURIR_DITUGASKAN: 'Kurir ditugaskan',
    MENUNGGU_PICKUP: 'Menunggu penjemputan', PAKET_DIJEMPUT: 'Paket dijemput', DALAM_PENGIRIMAN: 'Dalam pengiriman',
    SAMPAI_KOTA_TUJUAN: 'Tiba di kota tujuan', SEDANG_DIANTAR: 'Sedang diantar', TERKIRIM: 'Terkirim',
    DIBATALKAN: 'Dibatalkan', GAGAL_PICKUP: 'Gagal dijemput', GAGAL_DIANTAR: 'Gagal diantar', DIKEMBALIKAN: 'Dikembalikan',
  };
  return labels[status] || status;
}

export function statusTone(status: string): 'info' | 'success' | 'warning' | 'danger' | 'neutral' {
  if (status === 'TERKIRIM') return 'success';
  if (status === 'DIBATALKAN' || status.startsWith('GAGAL')) return 'danger';
  if (['MENUNGGU_KONFIRMASI', 'MENUNGGU_PICKUP', 'KURIR_DITUGASKAN'].includes(status)) return 'warning';
  return 'info';
}

export function Divider() { return <View className="my-3 h-px bg-[#E3EAF0]" />; }


export function ConfirmDialog({
  visible,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = 'Konfirmasi',
  cancelText = 'Batal',
  variant = 'primary',
  testID,
}: {
  visible: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
  variant?: 'primary' | 'danger';
  testID?: string;
}) {
  const isDanger = variant === 'danger';
  const accent = isDanger ? palette.danger : palette.primary;
  const soft = isDanger ? palette.dangerBg : palette.soft;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel} statusBarTranslucent>
      <View className="flex-1 items-center justify-center bg-[#071B2B]/60 px-5" testID={testID}>
        <View className="w-full max-w-[420px] rounded-[28px] border border-white/70 bg-white p-5" style={{ elevation: 18, shadowColor: '#071B2B', shadowOpacity: 0.22, shadowRadius: 22, shadowOffset: { width: 0, height: 10 } }}>
          <View className="mb-4 h-12 w-12 items-center justify-center rounded-2xl" style={{ backgroundColor: soft }}>
            <Text className="text-xl font-extrabold" style={{ color: accent }}>{isDanger ? '!' : '?'}</Text>
          </View>
          <Text className="text-lg font-extrabold text-[#102A43]">{title}</Text>
          <Text className="mt-2 text-sm leading-6 text-[#627D98]">{message}</Text>
          <View className="mt-6 flex-row gap-3">
            <Pressable onPress={onCancel} accessibilityRole="button" testID={testID ? `${testID}-cancel` : undefined} className="flex-1 items-center justify-center rounded-xl border border-[#D9E2EC] bg-[#F4F7FA] px-3 py-3">
              <Text className="text-sm font-bold text-[#486581]">{cancelText}</Text>
            </Pressable>
            <Pressable onPress={onConfirm} accessibilityRole="button" testID={testID ? `${testID}-confirm` : undefined} className="flex-1 items-center justify-center rounded-xl px-3 py-3" style={{ backgroundColor: accent }}>
              <Text className="text-sm font-bold text-white">{confirmText}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export function MessageDialog({
  visible,
  title,
  message,
  onClose,
  buttonText = 'Mengerti',
  tone = 'info',
  testID,
}: {
  visible: boolean;
  title: string;
  message: string;
  onClose: () => void;
  buttonText?: string;
  tone?: 'success' | 'error' | 'info' | 'warning';
  testID?: string;
}) {
  const theme = {
    success: { accent: palette.success, soft: palette.successBg, icon: '✓' },
    error: { accent: palette.danger, soft: palette.dangerBg, icon: '!' },
    warning: { accent: palette.warning, soft: palette.warningBg, icon: '!' },
    info: { accent: palette.info, soft: palette.infoBg, icon: 'i' },
  }[tone];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View className="flex-1 items-center justify-center bg-[#071B2B]/60 px-5" testID={testID}>
        <View className="w-full max-w-[420px] rounded-[28px] border border-white/70 bg-white p-5" style={{ elevation: 18, shadowColor: '#071B2B', shadowOpacity: 0.22, shadowRadius: 22, shadowOffset: { width: 0, height: 10 } }}>
          <View className="mb-4 h-12 w-12 items-center justify-center rounded-2xl" style={{ backgroundColor: theme.soft }}>
            <Text className="text-xl font-extrabold" style={{ color: theme.accent }}>{theme.icon}</Text>
          </View>
          <Text className="text-lg font-extrabold text-[#102A43]">{title}</Text>
          <Text className="mt-2 text-sm leading-6 text-[#627D98]">{message}</Text>
          <Pressable onPress={onClose} accessibilityRole="button" testID={testID ? `${testID}-close` : undefined} className="mt-6 items-center justify-center rounded-xl px-4 py-3" style={{ backgroundColor: theme.accent }}>
            <Text className="text-sm font-bold text-white">{buttonText}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}



export function PhotoPreviewModal({
  visible, uri, uris, title = 'Foto bukti pengiriman', caption, onClose,
}: {
  visible: boolean;
  uri?: string | null;
  uris?: string[];
  title?: string;
  caption?: string;
  onClose: () => void;
}) {
  const images = uris?.length ? uris : uri ? [uri] : [];

  return (
    <Modal visible={visible && images.length > 0} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View className="flex-1 bg-[#071B2B]/95 px-5 pb-8 pt-12">
        <View className="mb-4 flex-row items-center justify-between">
          <View className="flex-1 pr-3">
            <Text className="text-base font-extrabold text-white">{title}</Text>
            {images.length > 1 ? <Text className="mt-1 text-xs text-white/65">{images.length} foto bukti pengiriman</Text> : null}
          </View>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Tutup foto bukti" className="rounded-full bg-white/15 px-4 py-2">
            <Text className="text-sm font-bold text-white">Tutup ×</Text>
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={{ paddingBottom: 20 }} showsVerticalScrollIndicator={false}>
          {images.map((imageUri, index) => (
            <View key={`${imageUri}-${index}`} className="mb-4">
              {images.length > 1 ? <Text className="mb-2 text-xs font-bold text-white/75">Foto {index + 1} dari {images.length}</Text> : null}
              <Image source={{ uri: imageUri }} resizeMode="contain" style={{ width: '100%', height: 420 }} />
            </View>
          ))}
        </ScrollView>
        {caption ? <Text className="mt-2 text-center text-sm font-semibold text-white">{caption}</Text> : null}
      </View>
    </Modal>
  );
}
