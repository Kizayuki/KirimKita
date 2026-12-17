import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StatusBar, Text, View } from 'react-native';
import { useApp } from '../store/AppContext';

export default function GlobalNotification() {
  const { state, dispatch } = useApp();
  const notification = state.notification;
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(-22)).current;

  useEffect(() => {
    if (!notification) {
      opacity.setValue(0);
      translateY.setValue(-22);
      return;
    }

    opacity.setValue(0);
    translateY.setValue(-22);
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: true }),
      Animated.spring(translateY, { toValue: 0, speed: 20, bounciness: 5, useNativeDriver: true }),
    ]).start();

    const timeout = setTimeout(() => {
      dispatch({ type: 'CLEAR_NOTIFICATION' });
    }, 3200);

    return () => clearTimeout(timeout);
  }, [notification, dispatch, opacity, translateY]);

  if (!notification) return null;

  const isError = notification.type === 'error';
  const isSuccess = notification.type === 'success';
  const accent = isError ? '#C43D4B' : isSuccess ? '#16865B' : '#2764A5';
  const background = isError ? '#FDEBED' : isSuccess ? '#E5F6EE' : '#EAF2FC';
  const icon = isError ? '!' : isSuccess ? '✓' : 'i';

  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', top: (StatusBar.currentHeight || 24) + 8, left: 14, right: 14, zIndex: 9999, elevation: 20 }}>
      <Animated.View style={{ opacity, transform: [{ translateY }] }}>
        <Pressable
          onPress={() => dispatch({ type: 'CLEAR_NOTIFICATION' })}
          accessibilityRole="button"
          accessibilityLabel={`Tutup notifikasi: ${notification.message}`}
          style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: background, borderLeftWidth: 4, borderLeftColor: accent, borderRadius: 14, paddingVertical: 13, paddingHorizontal: 14, shadowColor: '#102A43', shadowOpacity: 0.18, shadowRadius: 12, shadowOffset: { width: 0, height: 5 }, elevation: 8 }}
        >
          <View style={{ width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF', marginRight: 10 }}>
            <Text style={{ color: accent, fontWeight: '900', fontSize: 15 }}>{icon}</Text>
          </View>
          <Text numberOfLines={3} style={{ flex: 1, color: '#102A43', fontSize: 13, fontWeight: '700', lineHeight: 18 }}>{notification.message}</Text>
          <Text style={{ color: accent, fontSize: 17, fontWeight: '800', marginLeft: 8 }}>×</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}
