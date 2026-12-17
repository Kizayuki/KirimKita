import React, { useState } from 'react';
import { Pressable, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '../../src/store/AppContext';
import { AppScreen, AppHeader, AppButton, Panel, Field, MessageDialog } from '../../src/components/ui';
import { CustomerProfile } from '../../src/types';

export default function RegisterScreen() {
  const router = useRouter();
  const { state, dispatch } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [messageDialog, setMessageDialog] = useState<{ title: string; message: string } | null>(null);
  const showMessage = (title: string, message: string) => setMessageDialog({ title, message });
  const register = () => {
    if (!name.trim() || !email.trim() || !phone.trim() || !password || !confirmation) { showMessage('Data belum lengkap', 'Semua kolom wajib diisi.'); return; }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) { showMessage('Email tidak valid', 'Masukkan alamat email yang benar.'); return; }
    if (password.length < 6) { showMessage('Password terlalu pendek', 'Gunakan minimal 6 karakter.'); return; }
    if (password !== confirmation) { showMessage('Password tidak cocok', 'Pastikan password dan konfirmasi sama.'); return; }
    if (state.customers.some(c => c.email.toLowerCase() === email.trim().toLowerCase())) { showMessage('Email sudah digunakan', 'Gunakan email lain.'); return; }
    const user: CustomerProfile = { id: `cust-${Date.now()}`, name: name.trim(), email: email.trim().toLowerCase(), phone: phone.trim(), role: 'customer' };
    dispatch({ type: 'CREATE_CUSTOMER', payload: user });
    router.replace('/customer/dashboard');
  };
  return <AppScreen contentStyle={{ flexGrow: 1, justifyContent: 'center' }}><AppHeader title="Buat akun" subtitle="Daftar sebagai customer KirimKita." onBack={() => router.replace('/')} /><Panel>
    <Field label="Nama lengkap" value={name} onChangeText={setName} testID="register-name-input" />
    <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" testID="register-email-input" />
    <Field label="Nomor telepon" value={phone} onChangeText={setPhone} keyboardType="phone-pad" testID="register-phone-input" />
    <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry testID="register-password-input" />
    <Field label="Konfirmasi password" value={confirmation} onChangeText={setConfirmation} secureTextEntry testID="register-confirm-password-input" />
    <AppButton title="Daftar dan lanjutkan" onPress={register} testID="register-submit-button" />
    <Pressable onPress={() => router.replace('/auth/login')} className="mt-4"><Text className="text-center text-xs font-semibold text-[#176B87]">Sudah punya akun? Masuk</Text></Pressable>
  </Panel><MessageDialog visible={!!messageDialog} title={messageDialog?.title || ''} message={messageDialog?.message || ''} tone="error" onClose={() => setMessageDialog(null)} testID="register-message-dialog" /></AppScreen>;
}
