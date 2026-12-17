import React, { useState } from 'react';
import { Pressable, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { AppScreen, AppHeader, AppButton, Panel, Field, MessageDialog } from '../../src/components/ui';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [messageDialog, setMessageDialog] = useState<{ title: string; message: string; tone?: 'success' | 'error'; buttonText?: string; onClose?: () => void } | null>(null);
  const dismissMessage = () => { const callback = messageDialog?.onClose; setMessageDialog(null); callback?.(); };
  const reset = () => {
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) { setMessageDialog({ title: 'Email tidak valid', message: 'Masukkan alamat email yang benar.', tone: 'error' }); return; }
    setMessageDialog({ title: 'Simulasi berhasil', message: 'Permintaan pemulihan password berhasil disimulasikan. Fitur email akan aktif setelah backend tersedia.', tone: 'success', buttonText: 'Kembali ke login', onClose: () => router.replace('/auth/login') });
  };
  return <AppScreen contentStyle={{ flexGrow: 1, justifyContent: 'center' }}><AppHeader title="Lupa password" subtitle="Masukkan email yang terdaftar untuk memulai pemulihan akun." onBack={() => router.replace('/auth/login')} /><Panel><Field label="Email akun" value={email} onChangeText={setEmail} keyboardType="email-address" testID="forgot-password-email-input" /><AppButton title="Kirim permintaan" onPress={reset} testID="forgot-password-submit-button" /><Pressable onPress={() => router.replace('/auth/login')} className="mt-4"><Text className="text-center text-xs font-semibold text-[#176B87]">Kembali ke login</Text></Pressable></Panel><MessageDialog visible={!!messageDialog} title={messageDialog?.title || ''} message={messageDialog?.message || ''} tone={messageDialog?.tone || 'error'} buttonText={messageDialog?.buttonText} onClose={dismissMessage} testID="forgot-password-message-dialog" /></AppScreen>;
}
