import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '../../src/store/AppContext';
import { AppScreen, AppHeader, AppButton, Panel, Field, MessageDialog } from '../../src/components/ui';

export default function LoginScreen() {
  const router = useRouter();
  const { state, dispatch } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [messageDialog, setMessageDialog] = useState<{ title: string; message: string } | null>(null);
  const showMessage = (title: string, message: string) => setMessageDialog({ title, message });

  const login = () => {
    if (!email.trim() || !password.trim()) { showMessage('Data belum lengkap', 'Masukkan email dan password.'); return; }
    const normalized = email.trim().toLowerCase();
    const account = [...state.admins, ...state.customers, ...state.couriers].find(user => user.email.toLowerCase() === normalized);
    if (!account) { showMessage('Akun tidak ditemukan', 'Gunakan akun demo yang tersedia atau daftar sebagai customer.'); return; }
    const savedDemoPassword = state.demoPasswords[account.id];
    if (savedDemoPassword && savedDemoPassword !== password) { showMessage('Password tidak sesuai', 'Gunakan password terakhir yang sudah kamu atur untuk akun demo ini.'); return; }
    dispatch({ type: 'SET_CURRENT_USER', payload: account });
    dispatch({ type: 'SET_NOTIFICATION', payload: { message: `Berhasil masuk sebagai ${account.role === 'customer' ? 'Customer' : account.role === 'admin' ? 'Admin' : 'Kurir'}.`, type: 'success' } });
    router.replace(account.role === 'customer' ? '/customer/dashboard' : account.role === 'admin' ? '/admin/dashboard' : '/courier/dashboard');
  };

  return <AppScreen contentStyle={{ flexGrow: 1, justifyContent: 'center' }}>
    <AppHeader title="Masuk" subtitle="Gunakan akun demo untuk menjelajahi KirimKita." onBack={() => router.replace('/')} />
    <Panel>
      <Field label="Email" value={email} onChangeText={setEmail} placeholder="nama@email.com" keyboardType="email-address" testID="login-email-input" />
      <Field label="Password" value={password} onChangeText={setPassword} placeholder="Masukkan password" secureTextEntry={!showPassword} testID="login-password-input" />
      <Pressable onPress={() => setShowPassword(v => !v)} className="mb-4 self-end"><Text className="text-xs font-semibold text-[#176B87]">{showPassword ? 'Sembunyikan password' : 'Tampilkan password'}</Text></Pressable>
      <AppButton title="Masuk" onPress={login} testID="login-submit-button" />
      <View className="mt-4 flex-row justify-between"><Pressable onPress={() => router.push('/auth/forgot-password')}><Text className="text-xs font-semibold text-[#176B87]">Lupa password?</Text></Pressable><Pressable onPress={() => router.push('/auth/register')}><Text className="text-xs font-semibold text-[#176B87]">Buat akun</Text></Pressable></View>
    </Panel>
    <Panel><Text className="mb-2 text-sm font-bold text-[#102A43]">Akun demo tersedia</Text><Text className="text-xs leading-5 text-[#627D98]">Customer: budi@example.com atau siti@example.com</Text><Text className="text-xs leading-5 text-[#627D98]">Admin: admin@kirimkita.com</Text><Text className="text-xs leading-5 text-[#627D98]">Kurir: joko@kirimkita.com atau agus@kirimkita.com</Text><Text className="mt-2 text-[10px] text-[#829AB1]">Password demo dapat diisi bebas. Autentikasi belum terhubung ke server.</Text></Panel>
    <MessageDialog visible={!!messageDialog} title={messageDialog?.title || ''} message={messageDialog?.message || ''} tone="error" onClose={() => setMessageDialog(null)} testID="login-message-dialog" />
  </AppScreen>;
}
