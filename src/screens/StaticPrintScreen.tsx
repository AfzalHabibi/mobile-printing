import React from 'react';
import { View, Text, Button, StyleSheet, ScrollView, StatusBar, Alert } from 'react-native';
import { BLEPrinter } from 'react-native-thermal-receipt-printer';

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
    '\x1B\x4A' + String.fromCharCode(dotFeed),
    '\x1D\x56\x42\x00'
  ].join('');
};

const printTightStickers = async () => {
  const urls = [
    'https://example.com/qr1'
  ];

  try {
    await BLEPrinter.init(); // <-- Await initialization
    const printers = await BLEPrinter.getDeviceList();
    if (!printers.length) throw new Error("No printer found");

    await BLEPrinter.connectPrinter(printers[0].inner_mac_address);

    for (const url of urls) {
      const command = generatePerfectQR(url);
      await BLEPrinter.printBill(command);
      await new Promise(res => setTimeout(res, 1000));
    }

    Alert.alert("✅ Done", "Single sticker printed successfully!");
  } catch (err: any) {
    Alert.alert("Print Error", err.message || String(err));
  }
};

const printTightStickersMultiple = async () => {
  const urls = [
    'https://example.com/qr1',
    'https://example.com/qr2',
    'https://example.com/qr3',
    'https://example.com/qr4',
    'https://example.com/qr5',
  ];

  try {
    await BLEPrinter.init(); // <-- Await initialization
    const printers = await BLEPrinter.getDeviceList();
    if (!printers.length) throw new Error("No printer found");

    await BLEPrinter.connectPrinter(printers[0].inner_mac_address);

    for (const url of urls) {
      const command = generatePerfectQR(url);
      await BLEPrinter.printBill(command);
      await new Promise(res => setTimeout(res, 1000));
    }

    Alert.alert("✅ Done", "All stickers printed successfully!");
  } catch (err: any) {
    Alert.alert("Print Error", err.message || String(err));
  }
};

const StaticPrintScreen = () => {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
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
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#181A20',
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

export default StaticPrintScreen;