/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import { NewAppScreen } from '@react-native/new-app-screen';
import { StatusBar, StyleSheet, useColorScheme, View, Button, Text, ScrollView, Alert, Platform, Image } from 'react-native';
import React, { useEffect } from 'react';
import { USBPrinter, NetPrinter, BLEPrinter } from 'react-native-thermal-receipt-printer';

function App() {
  const isDarkMode = useColorScheme() === 'dark';
  const [selectedPrinter, setSelectedPrinter] = React.useState<any>(null);
  
  useEffect(() => {
    BLEPrinter.init().then(()=> {
      BLEPrinter.getDeviceList().then(setPrinters);
    });
  }, []);
  // Handler for direct printer (placeholder)
  const handleDirectPrinter = async () => {
    try {
      // Scan for available Bluetooth printers
      const printers = await BLEPrinter.getDeviceList();
      // alert the printers list
      Alert.alert('Printers', printers.map((printer: any) => printer.device_name).join('\n'));
      //send print command to the first printer
      //show the information of the first printer
      Alert.alert('Printer', printers[0].device_name);
      //connect to the first printer
      await BLEPrinter.connectPrinter(printers[0].inner_mac_address);
      //print text

      // ESC/POS commands for formatting
      // ESC/POS commands for printing on two 2x1-inch stickers

      // const commands = [
      //   '\x1B\x40', // Initialize printer
      //   '\x1B\x61\x01', // Center align text
      //   '\x1D\x21\x00', // Normal font size
      //   '\x1B\x4D\x01', // Smaller font (Font B)
      //   '<C>First Sticker</C>', // First line on first sticker
      //   '\x0A', // Line feed
      //   '\x1B\x64\x06', // Feed ~1 inch (6 lines at ~33 dots each, 203 DPI)
      //   '<C>Second Sticker</C>', // Second line on second sticker
      //   '\x0A', // Line feed
      //   '\x1B\x64\x06', // Feed ~1 inch for next sticker
      //   '\x1D\x56\x00', // Partial cut (if supported)
      // ].join('');

      const commands = [
        '\x1B\x40',           // Initialize printer
        '\x1B\x61\x01',       // Center alignment
        '\x1D\x21\x00',       // Normal font size
        '\x1B\x4D\x00',       // Font A (standard)
        'First Sticker 1',      // Sticker 1 content
        '\x0A',               // New line
        '\x1B\x64\x08',       // Feed ~8 lines (~2 inches at 203dpi printers)
        '\x1D\x56\x42\x00',   // Full cut (or use \x1D\x56\x00 for partial cut)
        '\x1B\x40',           // Re-init for next sticker
        '\x1B\x61\x01',       // Center
        'Second Sticker 2',     // Sticker 2 content
        '\x0A',
        '\x1B\x64\x08',       // Feed another ~2 inches
        '\x1D\x56\x42\x00',   // Full cut again
      ].join('');


      // Print the formatted content
      await BLEPrinter.printBill(commands);

      // await BLEPrinter.printBill("<C>sample text</C>");
      
      
      Alert.alert('Success', 'Print command sent!');
    } catch (error) {
      Alert.alert('Print Error', error.message || String(error));
    }
  };

const generateCenteredQRCommand = (text: string) => {
  return [
    '\x1B\x20',             // Initialize
    '\x1B\x33\x00',         // Tight line spacing
    '\x1B\x61\x01',         // Center alignment

    // Store QR content
    '\x1D\x28\x6B' + String.fromCharCode(text.length + 3) + '\x00' +
    '\x31\x50\x30' + text,

    '\x1D\x28\x6B\x03\x00\x31\x43\x06', // Module size = 6
    '\x1D\x28\x6B\x03\x00\x31\x45\x30', // Error correction = Low
    '\x1D\x28\x6B\x03\x00\x31\x51\x30', // Print QR

    // Minimal feed to avoid cutting into next label
    '\x1B\x64\x01',         // Feed 1 line (adjust if needed)
    '\x1D\x56\x42\x00' // Cut
  ].join('');
};








// WORKING CODE
// Function to generate a zero-top QR code with label
const generateZeroTopQROLD = (text: string, labelText: string) => {
  return [
    '\x1B\x40',             // Initialize
    '\x1B\x33\x00',         // Tightest line spacing

    '\x1B\x61\x01',         // Center align

    // QR Data
    '\x1D\x28\x6B' + String.fromCharCode(text.length + 3) + '\x00' +
    '\x31\x50\x30' + text,
    '\x1D\x28\x6B\x03\x00\x31\x43\x03', // QR module size
    '\x1D\x28\x6B\x03\x00\x31\x45\x30', // QR error correction
    '\x1D\x28\x6B\x03\x00\x31\x51\x30', // Print QR

    // No extra spacing, minimal line break
    '\x0A',

    '\x1B\x61\x01', // Center align label
    labelText,

    // Do NOT add any feed

    '\x1D\x56\x42\x00' // Cut
  ].join('');
};

const generatePerfectQR = (text: string, dotFeed = 100) => {
  return [
    '\x1B\x40',
    '\x1B\x33\x00',
    '\x1B\x61\x01',
    '\x1D\x28\x6B' + String.fromCharCode(text.length + 3) + '\x00' +
    '\x31\x50\x30' + text,
    '\x1D\x28\x6B\x03\x00\x31\x43\x05',
    '\x1D\x28\x6B\x03\x00\x31\x45\x30',
    '\x1D\x28\x6B\x03\x00\x31\x51\x30',
    '\x1B\x4A' + String.fromCharCode(dotFeed), // 👈 precision feed in dots
    '\x1D\x56\x42\x00'
  ].join('');
};







const printTightStickers = async () => {
  const urls = [
    'https://example.com/qr1'
  ];

  try {
    const printers = await BLEPrinter.getDeviceList();
    if (!printers.length) throw new Error("No printer found");

    await BLEPrinter.connectPrinter(printers[0].inner_mac_address);

    for (const url of urls) {
      const command = generatePerfectQR(url);
      await BLEPrinter.printBill(command);
      await new Promise(res => setTimeout(res, 1000)); // Small delay between prints
    }

    Alert.alert("✅ Done", "Single sticker printed successfully!");
  } catch (err) {
    Alert.alert("Print Error", err.message || String(err));
  }
};
const printTightStickersMultiple = async () => {
  const urls = [
    'https://example.com/qr1',
    'https://example.com/qr1',
    'https://example.com/qr1',
    'https://example.com/qr1',
    'https://example.com/qr1',
  ];

  try {
    const printers = await BLEPrinter.getDeviceList();
    if (!printers.length) throw new Error("No printer found");

    await BLEPrinter.connectPrinter(printers[0].inner_mac_address);

    for (const url of urls) {
      const command = generatePerfectQR(url);
      await BLEPrinter.printBill(command);
      await new Promise(res => setTimeout(res, 1000)); // Small delay between prints
    }

    Alert.alert("✅ Done", "All stickers printed successfully!");
  } catch (err) {
    Alert.alert("Print Error", err.message || String(err));
  }
};








  return (
    <View style={styles.container}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.title}>Single Print</Text>
        <Button title="Print to Direct Printer Single QR" color="#4F8EF7" onPress={printTightStickers} />
      </ScrollView>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.title}>Multiple Print</Text>
        <Button title="Print to Direct Printer Multiple QR" color="#4F8EF9" onPress={printTightStickersMultiple} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#181A20', // dark theme background
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 32,
  },
});

export default App;
