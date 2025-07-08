import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Switch, Alert, ActivityIndicator } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { getInventory } from '../utilities/apiCall';
import { setSerialNumbers, setError } from '../redux/slices/inventorySlice';
import { useNavigation, useRoute } from '@react-navigation/native';
import { RootState } from '../redux/store';
import { SerialNumber } from '../types';
import PrintComponent from '../components/PrintComponent';

const InventoryDetailScreen = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { id, name, unitId } = route.params as { id: string; name: string; unitId: string };
  const [listingData, setListingData] = useState<SerialNumber[]>([]);
  const isLoading = useSelector((state: RootState) => state.loading.status);
  const error = useSelector((state: RootState) => state.inventory.error);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [isSelectAll, setIsSelectAll] = useState(false);

  const getData = useCallback(
    async (append = false) => {
      if (!id || !hasMore) return;
      try {
        const response = await getInventory(dispatch, id, unitId, page, 20);
        const data = Array.isArray(response) ? response : [];
        setListingData((prevData) => (append ? [...prevData, ...data] : data));
        dispatch(setSerialNumbers(data));
        setHasMore(data.length === 20);
      } catch (err) {
        const errorMessage = 'Failed to load inventory data. Please try again.';
        if (!append) setListingData([]);
        dispatch(setError(errorMessage));
      }
    },
    [dispatch, id, unitId, page, hasMore]
  );


  useEffect(() => {
    if (!id) {
      dispatch(setError('Invalid inventory ID'));
      return;
    }
    getData();
  }, [id, getData]);

  useEffect(() => {
    if (page > 1) {
      getData(true);
    }
  }, [page, getData]);

  const handleLoadMore = () => {
    if (hasMore && !isLoading) {
      setPage((prevPage) => prevPage + 1);
    }
  };

  const toggleSelectAll = () => {
    if (isSelectAll) {
      setSelectedItems(new Set());
    } else {
      setSelectedItems(new Set(listingData.map((item) => item.short_tracking_number)));
    }
    setIsSelectAll(!isSelectAll);
  };

  const toggleItem = (trackingNumber: string) => {
    const newSelected = new Set(selectedItems);
    if (newSelected.has(trackingNumber)) {
      newSelected.delete(trackingNumber);
    } else {
      newSelected.add(trackingNumber);
    }
    setSelectedItems(newSelected);
    setIsSelectAll(newSelected.size === listingData.length);
  };

  const onPrintSuccess = () => {
    Alert.alert('Success', 'Printing completed successfully');
  };

  const onPrintError = (error: string) => {
    Alert.alert('Print Error', error);
    dispatch(setError(`Printing failed: ${error}`));
  };

  const renderItem = ({ item, index }: { item: SerialNumber; index: number }) => (
    <View style={styles.qrContainer}>
      <View style={styles.itemRow}>
        <Switch
          value={selectedItems.has(item.short_tracking_number)}
          onValueChange={() => toggleItem(item.short_tracking_number)}
          trackColor={{ false: '#767577', true: '#ED602D' }}
          thumbColor={selectedItems.has(item.short_tracking_number) ? '#fff' : '#f4f3f4'}
        />
        <View
          style={styles.itemContent}>
            <Text style={styles.qrLabel}>{item.tracking_number}</Text>
           <Text style={styles.shortTrackingText}>{item.short_tracking_number}</Text>
        </View>
        <TouchableOpacity
          style={styles.arrow_link}
          onPress={() =>
            navigation.navigate('InventoryDetailLog', {
              id: item.short_tracking_number,
              name: item.item?.name,
            })
          }
        >
          <Text style={styles.arrow}>&#8594;</Text>
        </TouchableOpacity>
        
      </View>
      <View style={styles.singlePrintButtonContainer}>
        <PrintComponent
          key={`${item.short_tracking_number}-${item.tracking_number}-${index}`}
          buttonText="Print QR"
          sr_number={item.short_tracking_number}
          onPrintSuccess={onPrintSuccess}
          onPrintError={onPrintError}
          sizeCm={item?.item?.tracking_number_size_cm || 1}
        />
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{name || 'Inventory Detail'}</Text>
      {isLoading && page === 1 ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#ED602D" />
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => getData()}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <View style={styles.controls}>
            <View style={styles.selectAllContainer}>
              <Switch
                value={isSelectAll}
                onValueChange={toggleSelectAll}
                trackColor={{ false: '#767577', true: '#ED602D' }}
                thumbColor={isSelectAll ? '#fff' : '#f4f3f4'}
              />
              <Text style={styles.selectAllText}>Select All</Text>
            </View>
            <PrintComponent
              sr_number={Array.from(selectedItems).map(trackingNumber => {
                const found = listingData.find(item => item.short_tracking_number === trackingNumber);
                return found?.short_tracking_number || '';
              }).filter(Boolean)}
              buttonText="Print Selected"
              onPrintSuccess={onPrintSuccess}
              onPrintError={onPrintError}
              sizeCmList={
                Array.from(selectedItems).map(trackingNumber => {
                  const found = listingData.find(item => item.short_tracking_number === trackingNumber);
                  return found?.tracking_number_size_cm || found?.item?.tracking_number_size_cm || 1;
                })
              }
            />
          </View>
          <FlatList
            data={listingData}
            renderItem={renderItem}
            keyExtractor={(item, index) => `${item.tracking_number}-${index}`}
            onEndReached={handleLoadMore}
            onEndReachedThreshold={0.5}
            ListEmptyComponent={
              !isLoading && listingData.length === 0 ? (
                <Text style={styles.emptyText}>No data found</Text>
              ) : null
            }
            ListFooterComponent={
              isLoading && page > 1 ? (
                <Text style={styles.loadingMoreText}>Loading more...</Text>
              ) : null
            }
          />
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#272727', padding: 16 },
  title: { color: 'white', fontSize: 20, textAlign: 'center', marginBottom: 16 },
  qrContainer: { backgroundColor: '#121212', padding: 16, borderRadius: 8, marginBottom: 16 },
  itemRow: { flexDirection: 'row', alignItems: 'center' },
  itemContent: { flex: 1, marginLeft: 8 },
  qrLabel: { color: 'white', fontSize: 16, fontWeight: '700' },
  shortTrackingText: { color: '#A4AFCC', fontSize: 12, marginTop: 4 },
  arrow: { color: '#ED602D', fontSize: 24, fontWeight: '800' },
  controls: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16, alignItems: 'center' },
  selectAllContainer: { flexDirection: 'row', alignItems: 'center' },
  selectAllText: { color: '#A4AFCC', fontSize: 14, marginLeft: 8 },
  printSelectedButton: {
    backgroundColor: '#ED602D',
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  printSelectedButtonDisabled: {
    backgroundColor: '#888',
  },
  printSelectedButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  singlePrintButtonContainer: {
    marginTop: 12,
    alignItems: 'flex-start',
    marginLeft: 20, // Left margin
  },
  errorContainer: { alignItems: 'center', marginTop: 16 },
  errorText: { color: '#ff4444', fontSize: 16, textAlign: 'center' },
  retryButton: { marginTop: 12, backgroundColor: '#ED602D', padding: 8, borderRadius: 8 },
  retryButtonText: { color: 'white', fontSize: 14, fontWeight: '600' },
  emptyText: { color: '#ccc', fontSize: 16, textAlign: 'center', marginTop: 20 },
  loadingMoreText: { color: '#ccc', fontSize: 14, textAlign: 'center', paddingVertical: 16 },
  arrow_link: { padding: 8,paddingTop: 0, },
  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});

export default InventoryDetailScreen;