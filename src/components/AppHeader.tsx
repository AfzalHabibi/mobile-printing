import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Pressable,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useDispatch } from 'react-redux';
import Feather from 'react-native-vector-icons/Feather';

import Toast from 'react-native-toast-message';

import { logout as logoutAction } from '../redux/slices/authSlice';
import { removeToken, removeUser } from '../utilities/generalUtility';
import { setInventory } from '../redux/slices/inventorySlice';

interface AppHeaderProps {
  title: string;
  showBackButton?: boolean;
  parentScreen?: string; // NEW: navigate to a parent if provided
}

const AppHeader: React.FC<AppHeaderProps> = ({
  title,
  showBackButton = true,
  parentScreen = 'Dashboard',
}) => {
  const [menuVisible, setMenuVisible] = useState(false);

  const navigation = useNavigation<any>();
  const dispatch = useDispatch();

  const handleLogout = async () => {
    try {
      await removeToken();
      await removeUser();
      dispatch(logoutAction());
      dispatch(setInventory([]));
      Toast.show({
        type: 'success',
        text1: 'Logout Success',
        text2: 'You have been logged out.',
      });
    } catch (err) {
      Toast.show({
        type: 'error',
        text1: 'Logout Failed',
        text2: 'Something went wrong.',
      });
    }
  };

  const handleGoBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate(parentScreen);
    }
  };

  return (
    <View style={styles.header}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {showBackButton ? (
          <TouchableOpacity onPress={handleGoBack} style={styles.backButton}>
            <Feather name="arrow-left" size={22} color="#333" />
          </TouchableOpacity>
        ):('')}

        <Text style={styles.title}>{title}</Text>
      </View>

      {/* Settings Button */}

      <TouchableOpacity onPress={() => setMenuVisible(true)} style={styles.menuButton}>
        <Feather name="more-vertical" size={22} color="#333" />
      </TouchableOpacity>

      {/* Dropdown Modal */}
      <Modal
        transparent
        visible={menuVisible}
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setMenuVisible(false)}
        >
          <Pressable style={styles.dropdown}>
            <TouchableOpacity
              style={styles.dropdownItem}
              onPress={() => {
                setMenuVisible(false);
                navigation.navigate('Settings');
              }}
            >
              <Text style={styles.dropdownText}>Settings</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.dropdownItem}
              onPress={() => {
                setMenuVisible(false);
                handleLogout();
              }}
            >
              <Text style={[styles.dropdownText, { color: 'red' }]}>Logout</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};
const styles = StyleSheet.create({
  header: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#fff',
    elevation: 3,
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  backButton: {
    paddingRight: 12,
  },
  menuButton: {
    paddingLeft: 12,
  },
  placeholder: {
    width: 30, // space for alignment if no back button
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'transparent',
    alignItems: 'flex-end',
    paddingTop: 60,
    paddingRight: 10,
  },
  dropdown: {
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingVertical: 8,
    width: 150,
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  dropdownItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  dropdownText: {
    fontSize: 16,
    color: '#333',
  },
});

export default AppHeader;
