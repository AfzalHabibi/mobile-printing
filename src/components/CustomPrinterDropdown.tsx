import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  StyleSheet,
  Platform,
  TouchableWithoutFeedback,
  TextInput,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { BLEPrinter } from 'react-native-thermal-receipt-printer';
import { useDispatch, useSelector } from 'react-redux';
import { setPrinterId, setPaperWidth, setTextAlignment, setError, setQrSpacingMm, setZoomFactor } from '../redux/slices/printerSlice';

interface PrinterItem {
  label: string;
  value: string;
}

interface AlignmentItem {
  label: string;
  value: 'left' | 'right' | 'center';
}

interface PrinterState {
  printer: {
    printerId: string | null;
    paperWidth: number | null;
    textAlignment: 'left' | 'center' | 'right' | null;
    qrSpacingMm: number | null;
    zoomFactor: number | null;
    error: string | null;
  };
}

const CustomPrinterDropdown: React.FC = () => {
  const dispatch = useDispatch();
  const { printerId, paperWidth, textAlignment, qrSpacingMm, zoomFactor, error: reduxError } = useSelector((state: PrinterState) => state.printer);

  const [printerList, setPrinterList] = useState<PrinterItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [printerModalVisible, setPrinterModalVisible] = useState<boolean>(false);
  const [alignmentModalVisible, setAlignmentModalVisible] = useState<boolean>(false);
  const [localPaperWidth, setLocalPaperWidth] = useState<string>(paperWidth?.toString() || '');
  const [localAlignment, setLocalAlignment] = useState<AlignmentItem | null>(
    textAlignment ? { label: textAlignment.charAt(0).toUpperCase() + textAlignment.slice(1), value: textAlignment } : null
  );
  const [localQrSpacing, setLocalQrSpacing] = useState<string>(qrSpacingMm?.toString() || '1');
  const [localZoomFactor, setLocalZoomFactor] = useState<string>(zoomFactor?.toString() || '1');
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const alignmentOptions: AlignmentItem[] = [
    { label: 'Left', value: 'left' },
    { label: 'Right', value: 'right' },
    { label: 'Center', value: 'center' },
  ];

  useEffect(() => {
    const initializePrinters = async () => {
      try {
        setIsLoading(true);
        await BLEPrinter.init();
        const devices: any[] = await BLEPrinter.getDeviceList();
        const formattedDevices: PrinterItem[] = devices.map(device => ({
          label: device.device_name || `Printer ${device.inner_mac_address}`,
          value: device.inner_mac_address,
        }));
        setPrinterList(formattedDevices);
      } catch (err: unknown) {
        const errorMessage = 'Failed to load printer list';
        dispatch(setError(errorMessage));
        console.error('Printer initialization error:', err);
      } finally {
        setIsLoading(false);
      }
    };

    initializePrinters();
  }, [dispatch]);

  useEffect(() => {
    // Sync local paperWidth with Redux state
    setLocalPaperWidth(paperWidth?.toString() || '');
  }, [paperWidth]);

  useEffect(() => {
    // Sync local alignment with Redux state
    setLocalAlignment(
      textAlignment ? { label: textAlignment.charAt(0).toUpperCase() + textAlignment.slice(1), value: textAlignment } : null
    );
  }, [textAlignment]);

  useEffect(() => {
    // Sync local QR spacing with Redux state
    setLocalQrSpacing(qrSpacingMm?.toString() || '1');
  }, [qrSpacingMm]);

  useEffect(() => {
    // Sync local zoom factor with Redux state
    setLocalZoomFactor(zoomFactor?.toString() || '1');
  }, [zoomFactor]);

  const handlePaperWidthChange = (text: string) => {
    setLocalPaperWidth(text);
    const width = parseFloat(text);
    if (!isNaN(width) && width > 0) {
      dispatch(setPaperWidth(width));
    }
  };

  const handleQrSpacingChange = (text: string) => {
    setLocalQrSpacing(text);
    const mm = parseFloat(text);
    if (!isNaN(mm) && mm >= 0) {
      dispatch(setQrSpacingMm(mm));
    }
  };

  const handleZoomFactorChange = (text: string) => {
    setLocalZoomFactor(text);
    const factor = parseFloat(text);
    if (!isNaN(factor) && factor > 0) {
      dispatch(setZoomFactor(factor));
    }
  };

  const handleSave = () => {
    // Dispatch current values to Redux store
    if (printerId) {
      dispatch(setPrinterId(printerId));
    }
    if (localPaperWidth) {
      const width = parseFloat(localPaperWidth);
      if (!isNaN(width) && width > 0) {
        dispatch(setPaperWidth(width));
      }
    }
    if (localAlignment) {
      dispatch(setTextAlignment(localAlignment.value));
    }
    if (localQrSpacing) {
      const mm = parseFloat(localQrSpacing);
      if (!isNaN(mm) && mm >= 0) dispatch(setQrSpacingMm(mm));
    }
    if (localZoomFactor) {
      const factor = parseFloat(localZoomFactor);
      if (!isNaN(factor) && factor > 0) dispatch(setZoomFactor(factor));
    }
    // Show confirmation message
    setSaveMessage('Settings saved!');
    setTimeout(() => setSaveMessage(null), 2000); // Clear after 2 seconds
  };

  const renderPrinterItem = ({ item }: { item: PrinterItem }) => (
    <TouchableOpacity
      style={styles.option}
      onPress={() => {
        dispatch(setPrinterId(item.value));
        setPrinterModalVisible(false);
      }}
    >
      <Text style={styles.optionText}>{item.label}</Text>
    </TouchableOpacity>
  );

  const renderAlignmentItem = ({ item }: { item: AlignmentItem }) => (
    <TouchableOpacity
      style={styles.option}
      onPress={() => {
        dispatch(setTextAlignment(item.value));
        setAlignmentModalVisible(false);
      }}
    >
      <Text style={styles.optionText}>{item.label}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Printer Selection */}
      <Text style={styles.label}>Select Printer</Text>
      {isLoading ? (
        <Text style={styles.loadingText}>Loading printers...</Text>
      ) : reduxError ? (
        <Text style={styles.error}>{reduxError}</Text>
      ) : (
        <>
          <TouchableOpacity
            style={styles.dropdown}
            onPress={() => setPrinterModalVisible(true)}
            disabled={printerList.length === 0}
          >
            <Text style={styles.dropdownText}>
              {printerId
                ? printerList.find(p => p.value === printerId)?.label || 'Unknown Printer'
                : 'Choose a printer...'}
            </Text>
            <Feather
              name="chevron-down"
              size={20}
              color="gray"
              style={styles.icon}
            />
          </TouchableOpacity>

          <Modal
            visible={printerModalVisible}
            transparent={true}
            animationType="fade"
            onRequestClose={() => setPrinterModalVisible(false)}
          >
            <TouchableWithoutFeedback onPress={() => setPrinterModalVisible(false)}>
              <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                  {printerList.length === 0 ? (
                    <Text style={styles.noOptionsText}>No printers found</Text>
                  ) : (
                    <FlatList
                      data={printerList}
                      renderItem={renderPrinterItem}
                      keyExtractor={(item: PrinterItem) => item.value}
                      style={styles.list}
                    />
                  )}
                </View>
              </View>
            </TouchableWithoutFeedback>
          </Modal>
        </>
      )}

      {/* Paper Width */}
      <Text style={styles.label}>Paper Width (mm)</Text>
      <TextInput
        style={styles.input}
        value={localPaperWidth}
        onChangeText={handlePaperWidthChange}
        keyboardType="numeric"
        placeholder="Enter paper width (e.g., 80)"
        placeholderTextColor="#999"
      />

      {/* Alignment Selection */}
      <Text style={styles.label}>Text Alignment</Text>
      <TouchableOpacity
        style={styles.dropdown}
        onPress={() => setAlignmentModalVisible(true)}
      >
        <Text style={styles.dropdownText}>
          {localAlignment ? localAlignment.label : 'Choose alignment...'}
        </Text>
        <Feather
          name="chevron-down"
          size={20}
          color="gray"
          style={styles.icon}
        />
      </TouchableOpacity>

      <Modal
        visible={alignmentModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setAlignmentModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setAlignmentModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <FlatList
                data={alignmentOptions}
                renderItem={renderAlignmentItem}
                keyExtractor={(item: AlignmentItem) => item.value}
                style={styles.list}
              />
            </View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* QR Spacing */}
      <Text style={styles.label}>QR Spacing (mm)</Text>
      <TextInput
        style={styles.input}
        value={localQrSpacing}
        onChangeText={handleQrSpacingChange}
        keyboardType="numeric"
        placeholder="Enter spacing (e.g., 5)"
        placeholderTextColor="#999"
      />

      {/* Zoom Factor */}
      <Text style={styles.label}>Zoom Factor</Text>
      <TextInput
        style={styles.input}
        value={localZoomFactor}
        onChangeText={handleZoomFactorChange}
        keyboardType="numeric"
        placeholder="e.g. 1 (default), 0.8, 1.2"
        placeholderTextColor="#999"
      />

      {/* Save Button */}
      <TouchableOpacity
        style={[styles.saveButton, (isLoading || reduxError) && styles.saveButtonDisabled]}
        onPress={handleSave}
        disabled={isLoading || !!reduxError}
      >
        <Text style={styles.saveButtonText}>Save Settings</Text>
      </TouchableOpacity>

      {/* Save Confirmation Message */}
      {saveMessage && (
        <Text style={styles.saveMessage}>{saveMessage}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    margin: 16,
  },
  label: {
    marginBottom: 8,
    fontSize: 16,
    fontWeight: '500',
    color: '#000',
  },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: 'gray',
    borderRadius: 8,
    paddingVertical: Platform.OS === 'android' ? 8 : 12,
    paddingHorizontal: 10,
    marginBottom: 16,
  },
  dropdownText: {
    flex: 1,
    fontSize: 16,
    color: '#000',
  },
  icon: {
    marginLeft: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 8,
    width: '80%',
    maxHeight: '50%',
    padding: 10,
  },
  option: {
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  optionText: {
    fontSize: 16,
    color: '#000',
  },
  noOptionsText: {
    fontSize: 16,
    color: '#000',
    textAlign: 'center',
    padding: 20,
  },
  loadingText: {
    fontSize: 14,
    color: '#000',
    marginBottom: 16,
  },
  error: {
    fontSize: 14,
    color: 'red',
    marginBottom: 16,
  },
  list: {
    maxHeight: '100%',
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: 'gray',
    borderRadius: 8,
    paddingVertical: Platform.OS === 'android' ? 8 : 12,
    paddingHorizontal: 10,
    fontSize: 16,
    color: '#000',
    marginBottom: 16,
  },
  saveButton: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  saveButtonDisabled: {
    backgroundColor: '#999',
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  saveMessage: {
    fontSize: 14,
    color: 'green',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 8,
  },
});

export default CustomPrinterDropdown;