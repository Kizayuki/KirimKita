import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '../src/store/AppContext';
import { AppScreen, AppButton, Panel, palette } from '../src/components/ui';

export default function WelcomeScreen() {
  const router = useRouter();
  const { state, dispatch } = useApp();
  const openRole = (role: 'customer' | 'admin' | 'courier') => {
    const previewUser = role === 'customer' ? state.customers[0] : role === 'admin' ? state.admins[0] : state.couriers[0];
    if (!previewUser) return;
    dispatch({ type: 'SET_CURRENT_USER', payload: previewUser });
    dispatch({ type: 'SET_NOTIFICATION', payload: { message: `Berhasil masuk ke mode demo ${role === 'customer' ? 'Customer' : role === 'admin' ? 'Admin' : 'Kurir'}.`, type: 'success' } });
    router.push(role === 'customer' ? '/customer/dashboard' : role === 'admin' ? '/admin/dashboard' : '/courier/dashboard');
  };

  return <AppScreen contentStyle={{ flexGrow: 1, justifyContent: 'center', paddingBottom: 36 }}>
    <View className="mb-7 items-center">
      <View className="mb-4 h-20 w-20 items-center justify-center rounded-[26px]" style={{ backgroundColor: palette.primary }}><Text className="text-4xl font-extrabold text-white">K</Text></View>
      <Text className="text-3xl font-extrabold tracking-tight text-[#102A43]">KirimKita</Text>
      <Text className="mt-2 text-center text-sm text-[#627D98]">Pengiriman paket antar kota, lebih mudah dan terpantau.</Text>
      <View className="mt-3 rounded-full bg-[#E5F6EE] px-3 py-1.5"><Text className="text-[10px] font-bold tracking-wider text-[#16865B]">MVP · MODE DEMO LOKAL</Text></View>
    </View>
    <Panel>
      <Text className="mb-1 text-xl font-extrabold text-[#102A43]">Selamat datang</Text>
      <Text className="mb-5 text-sm text-[#627D98]">Masuk atau pilih peran untuk mencoba alur aplikasi.</Text>
      <AppButton title="Masuk ke akun" onPress={() => router.push('/auth/login')} testID="welcome-login-button" />
      <View className="mt-3"><AppButton title="Daftar sebagai customer" variant="secondary" onPress={() => router.push('/auth/register')} testID="welcome-register-button" /></View>
    </Panel>
    <Text className="mb-3 mt-2 text-center text-xs font-bold uppercase tracking-wider text-[#829AB1]">Preview langsung</Text>
    <View className="gap-3">
      <Pressable testID="demo-role-customer-button" onPress={() => openRole('customer')} className="flex-row items-center rounded-2xl border border-[#D9E2EC] bg-white p-4"><View className="mr-3 h-11 w-11 items-center justify-center rounded-xl bg-[#EAF3F6]"><Text className="text-xl">📦</Text></View><View className="flex-1"><Text className="font-bold text-[#102A43]">Customer</Text><Text className="mt-1 text-xs text-[#627D98]">Buat pesanan dan lacak paket</Text></View><Text className="font-bold text-[#176B87]">→</Text></Pressable>
      <Pressable testID="demo-role-admin-button" onPress={() => openRole('admin')} className="flex-row items-center rounded-2xl border border-[#D9E2EC] bg-white p-4"><View className="mr-3 h-11 w-11 items-center justify-center rounded-xl bg-[#FFF4DB]"><Text className="text-xl">🗂️</Text></View><View className="flex-1"><Text className="font-bold text-[#102A43]">Admin</Text><Text className="mt-1 text-xs text-[#627D98]">Kelola pesanan dan operasional</Text></View><Text className="font-bold text-[#176B87]">→</Text></Pressable>
      <Pressable testID="demo-role-courier-button" onPress={() => openRole('courier')} className="flex-row items-center rounded-2xl border border-[#D9E2EC] bg-white p-4"><View className="mr-3 h-11 w-11 items-center justify-center rounded-xl bg-[#E5F6EE]"><Text className="text-xl">🛵</Text></View><View className="flex-1"><Text className="font-bold text-[#102A43]">Kurir</Text><Text className="mt-1 text-xs text-[#627D98]">Jalankan tugas dan unggah bukti</Text></View><Text className="font-bold text-[#176B87]">→</Text></Pressable>
    </View>
    <Text className="mt-5 text-center text-[10px] leading-4 text-[#829AB1]">Akun, data pesanan, dan aktivitas saat ini menggunakan data simulasi lokal. Belum terhubung ke server.</Text>
  </AppScreen>;
}
