import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, Image, ScrollView, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { searchBySerialNumber } from '../utilities/apiCall';
import { useRoute } from '@react-navigation/native';
import { setError } from '../redux/slices/inventorySlice';
import { RootState } from '../redux/store';
import moment from 'moment';
import { SerialNumberDetail } from '../types';
import PrintComponent from '../components/PrintComponent';
import { printQRCodes } from '../utilities/printUtils'; // <-- Add this import

const InventoryDetailLogScreen = () => {
  const dispatch = useDispatch();
  const route = useRoute<any>();
  const { id, name } = route.params as { id: string; name: string };
  const [listingData, setListingData] = useState<SerialNumberDetail | null>(null);
  const isLoading = useSelector((state: RootState) => state.loading.status);
  const error = useSelector((state: RootState) => state.inventory.error);

  const getData = useCallback(async () => {
    if (!id) {
      dispatch(setError('Invalid tracking number'));
      return;
    }
    try {
      const response = await searchBySerialNumber(dispatch, { tracking_number: id });
      if (response) {
        setListingData(response);
      } else {
        dispatch(setError('No data available'));
        setListingData(null);
      }
    } catch (err) {
      dispatch(setError('Failed to load data. Please try again.'));
      setListingData(null);
    }
  }, [dispatch, id]);

  useEffect(() => {
    getData();
  }, [getData]);

  // Print handlers
  const onPrintSuccess = () => {
    Alert.alert('Success', 'Printing completed successfully');
  };

  const onPrintError = (err: string) => {
    Alert.alert('Print Error', err);
    dispatch(setError(`Printing failed: ${err}`));
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#ED602D" />
        </View>
      </View>
    );
  }

  if (error || !listingData) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Error</Text>
        <Text style={styles.emptyText}>{error || 'No data available.'}</Text>
      </View>
    );
  }
  console.log("listingData log detial page ", listingData);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{listingData.item?.name || name}</Text>
      <ScrollView style={styles.scrollContainer}>
        <View style={styles.card}>
          {listingData.item?.main_image ? (
            <Image source={{ uri: listingData.item.main_image }} style={styles.mainImage} />
          ) : (
            <View style={styles.placeholderImage}>
              <Text>Image Placeholder</Text>
            </View>
          )}
          <Text style={styles.trackingNumber}>{listingData.tracking_number}</Text>
        </View>
        <View style={[styles.card, styles.marginTop]}>
          <Text style={styles.label}>Location: {listingData.unit?.name}</Text>
          <Text style={styles.label}>Stock in: {moment(listingData.created_at).format('DD/MM/YYYY')}</Text>
          <Text style={styles.label}>Last QR Scan Date: {listingData.last_print_date ? moment(listingData.last_print_date).format('DD/MM/YYYY') : 'N/A'}</Text>
        </View>
        {listingData.serial_number_logs?.length > 0 && (
          <View style={[styles.card, styles.marginTop]}>
            <Text style={styles.sectionTitle}>Logs ({listingData.serial_number_logs.length})</Text>
            {listingData.serial_number_logs.map((item, idx) => (
              <View
                key={`${listingData.tracking_number}-${item.event_type}-${item.event_date}-${idx}`}
                style={styles.logItem}
              >
                <Text style={styles.logEvent}>{item.event_type}</Text>
                {item.notes && <Text style={styles.logNotes}>{item.notes}</Text>}
                <Text style={styles.logMetaText}>Date: {new Date(item.event_date).toLocaleDateString()}</Text>
              </View>
            ))}
          </View>
        )}
        <View style={styles.printButton}>
          {/* Print main tracking number only */}
          <PrintComponent
            buttonText="Print Main QR"
            key={`main-${listingData.tracking_number}`}
            sr_number={listingData.short_tracking_number}
            onPrintSuccess={onPrintSuccess}
            onPrintError={onPrintError}
            sizeCm={Number(listingData?.item?.tracking_number_size_cm) || 1}
          />
          {/* Print main tracking number + children, only if children exist */}
          {Array.isArray(listingData.children) && listingData.children.length > 0 && (
            <PrintComponent
              buttonText="Print With Parts"
              key={`with-parts-${listingData.tracking_number}`}
              sr_number={[
                listingData.short_tracking_number,
                ...(
                  listingData.children
                    .slice()
                    .sort((a: any, b: any) => (Number(b?.item?.tracking_number_size_cm) || 1) - (Number(a?.item?.tracking_number_size_cm) || 1))
                    .map((child: any) => child.short_tracking_number)
                    .filter(Boolean)
                )
              ]}
              onPrintSuccess={onPrintSuccess}
              onPrintError={onPrintError}
              sizeCmList={[
                Number(listingData?.item?.tracking_number_size_cm) || 1,
                ...(
                  listingData.children
                    .slice()
                    .sort((a: any, b: any) => (Number(b?.item?.tracking_number_size_cm) || 1) - (Number(a?.item?.tracking_number_size_cm) || 1))
                    .map((child: any) => Number(child?.item?.tracking_number_size_cm) || 1)
                )
              ]}
            />
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#272727', padding: 16 },
  title: { color: 'white', fontSize: 20, textAlign: 'center', marginBottom: 16 },
  scrollContainer: { flex: 1 },
  card: { backgroundColor: '#121212', padding: 16, borderRadius: 8, marginBottom: 16 },
  mainImage: { width: 343, height: 172, borderRadius: 8 },
  placeholderImage: { width: '100%', height: 172, backgroundColor: '#333', justifyContent: 'center', alignItems: 'center', borderRadius: 8 },
  trackingNumber: { color: 'white', fontSize: 20, fontWeight: '600', textAlign: 'center', marginTop: 10 },
  label: { color: '#A4AFCC', fontSize: 16, marginTop: 8 },
  marginTop: { marginTop: 16 },
  sectionTitle: { color: 'white', fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  logItem: { marginBottom: 12 },
  logEvent: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  logNotes: { color: '#929DAB', fontSize: 14, marginTop: 4 },
  logMetaText: { color: '#929DAB', fontSize: 14, marginTop: 4 },
  emptyText: { color: '#ccc', fontSize: 16, textAlign: 'center', marginTop: 20 },
  printButton: { flexDirection: "row", marginTop: 16, alignItems: 'center', gap: 10, justifyContent: 'center' },
  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', minHeight: 200 },
});

export default InventoryDetailLogScreen;