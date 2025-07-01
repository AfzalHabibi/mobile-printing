import React, { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { BLEPrinter } from 'react-native-thermal-receipt-printer';

interface PrinterProps {
  onPrintSingle: (trackingNumber: string) => void;
  onPrintMultiple: (trackingNumbers: string[]) => void;
}

const Printer: React.FC<PrinterProps> = ({ onPrintSingle, onPrintMultiple }) => {
  const [printerInitialized, setPrinterInitialized] = useState(false);

  // Initialize Bluetooth printer
  useEffect(() => {
    const initializePrinter = async () => {
      try {
        await BLEPrinter.init();
        setPrinterInitialized(true);
      } catch (error) {
        Alert.alert('Printer Initialization Error', String(error));
      }
    };
    initializePrinter();
  }, []);

  // Generate ESC/POS command for printing a QR code
  const generatePerfectQR = (text: string, dotFeed = 100) => {
    return [
      '\x1B\x40', // Initialize
      '\x1B\x33\x00', // Tight line spacing
      '\x1B\x61\x01', // Center alignment
      '\x1D\x28\x6B' + String.fromCharCode(text.length + 3) + '\x00' + '\x31\x50\x30' + text, // QR data
      '\x1D\x28\x6B\x03\x00\x31\x43\x05', // QR module size
      '\x1D\x28\x6B\x03\x00\x31\x45\x30', // Error correction (Low)
      '\x1D\x28\x6B\x03\x00\x31\x51\x30', // Print QR
      '\x1B\x4A' + String.fromCharCode(dotFeed), // Precision feed in dots
      '\x1D\x56\x42\x00', // Full cut
    ].join('');
  };

  // Print a single QR code
  const printSingleQR = async (trackingNumber: string) => {
    if (!printerInitialized) {
      Alert.alert('Error', 'Printer not initialized');
      return;
    }
    try {
      const printers = await BLEPrinter.getDeviceList();
      if (!printers.length) throw new Error('No printer found');
      await BLEPrinter.connectPrinter(printers[0].inner_mac_address);
      const command = generatePerfectQR(trackingNumber);
      await BLEPrinter.printBill(command);
      Alert.alert('Success', 'QR code printed successfully!');
    } catch (error) {
      Alert.alert('Print Error', String(error));
    }
  };

  // Print multiple QR codes
  const printMultipleQRs = async (trackingNumbers: string[]) => {
    if (!printerInitialized) {
      Alert.alert('Error', 'Printer not initialized');
      return;
    }
    try {
      const printers = await BLEPrinter.getDeviceList();
      if (!printers.length) throw new Error('No printer found');
      await BLEPrinter.connectPrinter(printers[0].inner_mac_address);
      for (const trackingNumber of trackingNumbers) {
        const command = generatePerfectQR(trackingNumber);
        await BLEPrinter.printBill(command);
        await new Promise((resolve) => setTimeout(resolve, 1000)); // Delay between prints
      }
      Alert.alert('Success', 'All QR codes printed successfully!');
    } catch (error) {
      Alert.alert('Print Error', String(error));
    }
  };

  // Expose print functions to parent component
  useEffect(() => {
    onPrintSingle(printSingleQR);
    onPrintMultiple(printMultipleQRs);
  }, [printerInitialized, onPrintSingle, onPrintMultiple]);

  return null; // No UI, just logic
};

export default Printer;