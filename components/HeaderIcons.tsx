import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { router } from 'expo-router'; // if using expo-router

export function HeaderIcons() {
  return (
    <View style={styles.iconsContainer}>
      <TouchableOpacity style={styles.iconButton}>
        <FontAwesome name="search" size={18} color="#0EA5E9" />
      </TouchableOpacity>
      <TouchableOpacity style={styles.iconButton} onPress={() => router.push("/checkout")}>
        <FontAwesome name="shopping-cart" size={18} color="#0EA5E9" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  iconsContainer: {
    flexDirection: 'row',
    marginRight: 15,
  },
  iconButton: {
    marginLeft: 15,
  },
});
