import React, { useState } from 'react';
import { Alert, Pressable, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { AppScreen, AppHeader, AppButton, Panel, Field } from '../../src/components/ui';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const reset = () => {
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) { Alert.alert('Email tidak valid', 'Masukkan alamat email yang benar.'); return; }
    Alert.alert('Simulasi berhasil', 'Permintaan pemulihan password berhasil disimulasikan. Fitur email akan aktif setelah backend tersedia.', [{ text: 'Kembali ke login', onPress: () => router.replace('/auth/login') }]);
  };
  return <AppScreen contentStyle={{ flexGrow: 1, justifyContent: 'center' }}><AppHeader title="Lupa password" subtitle="Masukkan email yang terdaftar untuk memulai pemulihan akun." onBack={() => router.replace('/auth/login')} /><Panel><Field label="Email akun" value={email} onChangeText={setEmail} keyboardType="email-address" testID="forgot-password-email-input" /><AppButton title="Kirim permintaan" onPress={reset} testID="forgot-password-submit-button" /><Pressable onPress={() => router.replace('/auth/login')} className="mt-4"><Text className="text-center text-xs font-semibold text-[#176B87]">Kembali ke login</Text></Pressable></Panel></AppScreen>;
}
