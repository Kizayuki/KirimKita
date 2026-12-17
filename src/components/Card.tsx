import { View, Text, Image, StyleSheet } from 'react-native';
import { colors, typography, fontWeights } from '../theme';

type CardProps = {
  title: string;
  subtitle: string;
  imageUrl?: string;
  children?: React.ReactNode;
};

export const Card = ({ title, subtitle, imageUrl, children }: CardProps) => (
  <View style={styles.container}>
    {imageUrl && <Image source={{ uri: imageUrl }} style={styles.image} />}
    <View style={styles.content}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
      {children}
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  image: {
    width: '100%',
    height: 120,
    backgroundColor: '#eee',
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: typography.h4,
    fontWeight: fontWeights.semibold,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: typography.body,
    color: colors.textSecondary,
    marginBottom: 12,
  },
});