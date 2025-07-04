import React, { useState } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import RNPickerSelect from 'react-native-picker-select';
import Feather from 'react-native-vector-icons/Feather';

const PrinterDropdown = () => {
  const [selectedPrinter, setSelectedPrinter] = useState('');

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Select Printer</Text>
      <RNPickerSelect
        onValueChange={(value) => setSelectedPrinter(value)}
        items={[
          { label: 'Printer A', value: 'printer_a' },
          { label: 'Printer B', value: 'printer_b' },
          { label: 'Printer C', value: 'printer_c' },
        ]}
        placeholder={{ label: 'Choose a printer...', value: null }}
        value={selectedPrinter}
        useNativeAndroidPickerStyle={false}
        style={pickerSelectStyles}
        Icon={() => {
          return <Feather name="chevron-down" size={20} color="gray" />;
        }}
      />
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
  },
});

const pickerSelectStyles = StyleSheet.create({
  inputIOS: {
    fontSize: 16,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: 'gray',
    borderRadius: 8,
    color: 'black',
    paddingRight: 30,
    backgroundColor: '#fff',
  },
  inputAndroid: {
    fontSize: 16,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: 'gray',
    borderRadius: 8,
    color: 'black',
    paddingRight: 30,
    backgroundColor: '#fff',
  },
  iconContainer: {
    top: Platform.OS === 'android' ? 15 : 18,
    right: 10,
  },
});

export default PrinterDropdown;
