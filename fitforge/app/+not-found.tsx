import { Link, Stack } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { FitForgeColors } from '@/constants/theme';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Not Found' }} />
      <View style={styles.container}>
        <Text style={styles.title}>This screen does not exist.</Text>

        <Link href="/" style={styles.link}>
          <Text style={styles.linkText}>Return to FitForge Home</Text>
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: FitForgeColors.background,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: FitForgeColors.textPrimary,
  },
  link: {
    marginTop: 15,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 12,
    backgroundColor: FitForgeColors.card,
    borderWidth: 1,
    borderColor: FitForgeColors.accentBorder,
  },
  linkText: {
    fontSize: 14,
    fontWeight: '700',
    color: FitForgeColors.accent,
  },
});
