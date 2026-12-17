import { View, Text } from 'react-native';

export default function NativeWindTestScreen() {
  return (
    <View className="flex-1 bg-slate-100 p-6 justify-center items-center">
      <View className="bg-white p-6 rounded-xl shadow-md w-full max-w-sm">
        <Text className="text-2xl font-bold text-blue-600 mb-2 text-center">
          NativeWind Test
        </Text>
        <Text className="text-base text-gray-600 mb-4 text-center">
          Verifikasi styling Tailwind / NativeWind berjalan dengan baik pada Expo.
        </Text>
        <View className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
          <Text className="text-sm font-semibold text-blue-800 text-center">
            Utility Classes: flex, bg-white, p-6, rounded-xl, text-2xl, font-bold, text-blue-600, mb-2, text-center
          </Text>
        </View>
      </View>
    </View>
  );
}