import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useApp } from '../../src/store/AppContext';
import { AppButton, Field, MessageDialog } from '../../src/components/ui';

export default function ResetPasswordScreen() {
  const router = useRouter();
  const { state, dispatch } = useApp();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState<{ title: string; body: string; tone: 'success' | 'error'; onClose?: () => void } | null>(null);
  const user = state.currentUser;

  const closeSheet = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/auth/login');
  };

  const resetPassword = () => {
    if (!user) {
      setMessage({
        title: 'Sesi tidak ditemukan',
        body: 'Silakan masuk kembali sebelum mengubah password.',
        tone: 'error',
        onClose: () => router.replace('/auth/login'),
      });
      return;
    }
    if (newPassword.length < 8) {
      setMessage({ title: 'Password terlalu pendek', body: 'Gunakan minimal 8 karakter untuk password baru.', tone: 'error' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setMessage({ title: 'Konfirmasi tidak cocok', body: 'Pastikan password baru dan konfirmasi password sama.', tone: 'error' });
      return;
    }
    dispatch({ type: 'RESET_DEMO_PASSWORD', payload: { userId: user.id, password: newPassword } });
    setMessage({
      title: 'Password berhasil diperbarui',
      body: 'Password akun demo ini sudah diganti untuk sesi aplikasi saat ini. Karena KirimKita belum memakai backend autentikasi, perubahan ini masih tersimpan sementara di memori aplikasi.',
      tone: 'success',
      onClose: closeSheet,
    });
  };

  const closeMessage = () => {
    const callback = message?.onClose;
    setMessage(null);
    callback?.();
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: false,
          presentation: 'transparentModal',
          animation: 'slide_from_bottom',
          contentStyle: { backgroundColor: 'transparent' },
          gestureEnabled: true,
        }}
      />
      <KeyboardAvoidingView
        className="flex-1 justify-end"
        style={{ backgroundColor: 'transparent' }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Tutup reset password"
          onPress={closeSheet}
          className="absolute inset-0 bg-[#071B2B]/50"
        />
        <View className="max-h-[90%] rounded-t-[28px] border border-[#E3EAF0] bg-[#F4F7FA] px-5 pb-7 pt-3">
          <View className="mb-4 items-center">
            <View className="h-1.5 w-12 rounded-full bg-[#C5D2DE]" />
          </View>
          <View className="mb-4 flex-row items-start justify-between">
            <View className="flex-1 pr-4">
              <Text className="text-xl font-extrabold text-[#102A43]">Reset password</Text>
              <Text className="mt-1 text-sm leading-5 text-[#627D98]">Buat password baru untuk akun kamu.</Text>
            </View>
            <Pressable onPress={closeSheet} accessibilityRole="button" accessibilityLabel="Tutup" className="rounded-full bg-white px-3 py-2">
              <Text className="text-sm font-bold text-[#176B87]">Tutup</Text>
            </Pressable>
          </View>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 8 }}
          >
            <View className="mb-4 rounded-xl border border-[#D9E2EC] bg-white p-3">
              {user ? (
                <>
                  <Text className="text-[11px] font-bold uppercase tracking-wide text-[#829AB1]">Akun yang diubah</Text>
                  <Text className="mt-1 text-sm font-bold text-[#102A43]">{user.name}</Text>
                  <Text className="mt-0.5 text-xs text-[#627D98]">{user.email}</Text>
                </>
              ) : (
                <Text className="text-xs leading-5 text-[#C43D4B]">Sesi akun tidak ditemukan. Silakan masuk kembali.</Text>
              )}
            </View>
            <Field
              label="Password baru"
              value={newPassword}
              onChangeText={setNewPassword}
              placeholder="Minimal 8 karakter"
              secureTextEntry
              testID="reset-password-new"
            />
            <Field
              label="Konfirmasi password baru"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Ulangi password baru"
              secureTextEntry
              testID="reset-password-confirm"
            />
            <AppButton title="Simpan password baru" onPress={resetPassword} testID="reset-password-submit" />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
      <MessageDialog
        visible={!!message}
        title={message?.title || ''}
        message={message?.body || ''}
        tone={message?.tone || 'error'}
        onClose={closeMessage}
        testID="reset-password-message"
      />
    </>
  );
}
