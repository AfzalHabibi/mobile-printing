import { Text, StyleSheet, View } from 'react-native';

export function HomeHeader({ username }: { username?: string }) {
  return (
    <View>
      <Text style={styles.welcomeText}>
        Welcome {username ?? 'Guest'}!
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  welcomeText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
});
