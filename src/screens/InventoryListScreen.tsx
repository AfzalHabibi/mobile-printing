import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, StyleSheet, ScrollView } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { getInventorys } from '../utilities/apiCall';
import { setInventory, setError } from '../redux/slices/inventorySlice';
import { logout as logoutAction } from '../redux/slices/authSlice';
import { removeToken, removeUser } from '../utilities/generalUtility';
import { useNavigation } from '@react-navigation/native';
import { RootState } from '../redux/store';
import { InventoryItem } from '../types';
import Toast from 'react-native-toast-message';
import AppHeader from '../components/AppHeader';

const InventoryListScreen = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation<any>();
  const [listingData, setListingData] = useState<InventoryItem[]>([]);
  const isLoading = useSelector((state: RootState) => state.loading.status);
  const error = useSelector((state: RootState) => state.inventory.error);

  const getData = useCallback(async () => {
    try {
      const response = await getInventorys(dispatch);
      const data = Array.isArray(response) ? response : [];
      setListingData(data);
      dispatch(setInventory(data));
    } catch (err) {
      const errorMessage = 'Failed to load inventory. Please try again.';
      setListingData([]);
      dispatch(setError(errorMessage));
    }
  }, [dispatch]);

  useEffect(() => {
    getData();
  }, [getData]);

  console.log("listingData", listingData);
  const handleLogout = async () => {
    try {
      await removeToken();
      await removeUser();
      dispatch(logoutAction());
      dispatch(setInventory([])); // Clear inventory state after logout
      Toast.show({
        type: 'success',
        text1: 'Logout Success',
        text2: 'You have been logged out.',
      });
      // Do NOT navigate manually to Login, let the navigator handle it
    } catch (err) {
      Toast.show({
        type: 'error',
        text1: 'Logout Failed',
        text2: 'An error occurred during logout.',
      });
    }
  };

  const renderItem = ({ item }: { item: InventoryItem }) => (
    <View style={styles.card}>
      <View style={styles.itemContainer}>
        <Text style={styles.itemName}>{item.item.name}</Text>
        <TouchableOpacity
          style={styles.arrow_link}
          onPress={() => navigation.navigate('InventoryDetail', { id: item.item_id, name: item.item.name, unitId: item.unit_id })}
        >
          <Text style={styles.arrow}>&#8594;</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.detailText}>Unit: {item.unit.name}</Text>
      <Text style={styles.detailText}>Quantity: {item.quantity}</Text>
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      <AppHeader title="Inventory" showBackButton={false} parentScreen="Inventory" />
      <FlatList
        data={listingData}
        renderItem={renderItem}
        keyExtractor={(item, index) => `${item.item_id}-${index}`}
        ListEmptyComponent={
          !isLoading && listingData.length === 0 ? (
            <Text style={styles.emptyText}>No inventory available</Text>
          ) : null
        }
        ListFooterComponent={null}
        contentContainerStyle={{ padding: 16, flexGrow: 1 }}
        ListHeaderComponentStyle={{ marginBottom: 16 }}
      />
      {isLoading && (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#ED602D" />
        </View>
      )}
      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={getData}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  title: { color: 'white', fontSize: 20, fontWeight: '700' },
  logoutButton: { backgroundColor: '#ED602D', paddingVertical: 8, paddingHorizontal: 16, borderRadius: 5 },
  logoutButtonText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  card: { backgroundColor: '#121212', padding: 16, borderRadius: 8, marginBottom: 16 },
  itemContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  itemName: { color: 'white', fontSize: 18, fontWeight: '700' },
  arrow: { color: '#ED602D', fontSize: 24, fontWeight: '800' },
  detailText: { color: '#929DAB', fontSize: 14, marginTop: 4 },
  errorContainer: { alignItems: 'center', marginTop: 16 },
  errorText: { color: '#ff4444', fontSize: 16, textAlign: 'center' },
  arrow_link: { padding: 5, },
  retryButton: { marginTop: 12, backgroundColor: '#ED602D', padding: 8, borderRadius: 8 },
  retryButtonText: { color: 'white', fontSize: 14, fontWeight: '600' },
  emptyText: { color: '#ccc', fontSize: 16, textAlign: 'center', marginTop: 20 },
  printButton: { backgroundColor: '#ED602D', paddingVertical: 8, paddingHorizontal: 16, borderRadius: 5, marginLeft: 8 },
  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', minHeight: 200 },
});

export default InventoryListScreen;