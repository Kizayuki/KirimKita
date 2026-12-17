import { View, Text, StyleSheet } from 'react-native';
import { colors, typography, fontWeights } from '../../src/theme';

export default function ThemeTest() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Theme Test</Text>
      <Text style={styles.subtitle}>Primary Color: {colors.primary}</Text>
      <Text style={styles.subtitle}>Font Weight: {fontWeights.semibold}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    backgroundColor: colors.surface,
  },
  title: {
    fontSize: typography.h1,
    fontWeight: fontWeights.bold,
    color: colors.primary,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: typography.body,
    color: colors.textSecondary,
    marginBottom: 16,
  },
});