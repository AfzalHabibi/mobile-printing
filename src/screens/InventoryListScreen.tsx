import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { getInventorys } from '../utilities/apiCall';
import { setInventory, setError } from '../redux/slices/inventorySlice';
import { logout as logoutAction } from '../redux/slices/authSlice';
import { removeToken, removeUser } from '../utilities/generalUtility';
import { useNavigation } from '@react-navigation/native';
import { RootState } from '../redux/store';
import { InventoryItem } from '../types';
import Toast from 'react-native-toast-message';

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
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('InventoryDetail', { id: item.item_id, name: item.item.name, unitId: item.unit_id })}
    >
      <View style={styles.itemContainer}>
        <Text style={styles.itemName}>{item.item.name}</Text>
        <Text style={styles.arrow}>-&gt;</Text>
      </View>
      <Text style={styles.detailText}>Unit: {item.unit.name}</Text>
      <Text style={styles.detailText}>Quantity: {item.quantity}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
       <View style={styles.header}>
        <Text style={styles.title}>Inventory</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity style={styles.printButton} onPress={() => navigation.navigate('StaticPrint')}>
            <Text style={styles.logoutButtonText}>Static Print</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutButtonText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>
      {error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={getData}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={listingData}
          renderItem={renderItem}
          keyExtractor={(item) => item.item_id}
          ListEmptyComponent={!isLoading && listingData.length === 0 ? <Text style={styles.emptyText}>No inventory available</Text> : null}
          ListFooterComponent={isLoading ? <ActivityIndicator size="large" color="#ED602D" /> : null}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#272727', padding: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  title: { color: 'white', fontSize: 20, fontWeight: '700' },
  logoutButton: { backgroundColor: '#ED602D', paddingVertical: 8, paddingHorizontal: 16, borderRadius: 5 },
  logoutButtonText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  card: { backgroundColor: '#121212', padding: 16, borderRadius: 8, marginBottom: 16 },
  itemContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  itemName: { color: 'white', fontSize: 18, fontWeight: '700' },
  arrow: { color: '#A4AFCC', fontSize: 18 },
  detailText: { color: '#929DAB', fontSize: 14, marginTop: 4 },
  errorContainer: { alignItems: 'center', marginTop: 16 },
  errorText: { color: '#ff4444', fontSize: 16, textAlign: 'center' },
  retryButton: { marginTop: 12, backgroundColor: '#ED602D', padding: 8, borderRadius: 8 },
  retryButtonText: { color: 'white', fontSize: 14, fontWeight: '600' },
  emptyText: { color: '#ccc', fontSize: 16, textAlign: 'center', marginTop: 20 },
  printButton: { backgroundColor: '#ED602D', paddingVertical: 8, paddingHorizontal: 16, borderRadius: 5, marginLeft: 8 },
});

export default InventoryListScreen;