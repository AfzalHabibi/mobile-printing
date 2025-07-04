import React, { useState } from 'react';
import {
  StyleSheet,
  ScrollView,
  View,
  Text,
  Platform,
} from 'react-native';
import AppHeader from '../components/AppHeader';
import { Picker } from '@react-native-picker/picker';

const SettingsScreen = () => {
  const [selectedPrinter, setSelectedPrinter] = useState<string>('Printer A');
  const [alignment, setAlignment] = useState<string>('left');

  return (
    <ScrollView style={{ flex: 1 }}>
      <AppHeader title="Settings" showBackButton={true} parentScreen="Inventory" />

      <View style={styles.container}>
        <Text style={styles.title}>Settings Screen</Text>

        {/* Printer Selection */}
        <Text style={styles.label}>Select Printer</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={selectedPrinter}
            onValueChange={(itemValue) => setSelectedPrinter(itemValue)}
            style={styles.picker}
          >
            <Picker.Item label="Printer A" value="Printer A" />
            <Picker.Item label="Printer B" value="Printer B" />
            <Picker.Item label="Printer C" value="Printer C" />
          </Picker>
        </View>

        {/* Text Alignment Selection */}
        <Text style={styles.label}>Select Alignment</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={alignment}
            onValueChange={(itemValue) => setAlignment(itemValue)}
            style={styles.picker}
          >
            <Picker.Item label="Left" value="left" />
            <Picker.Item label="Center" value="center" />
            <Picker.Item label="Right" value="right" />
          </Picker>
        </View>

        {/* Optional Preview */}
        <View style={[styles.previewBox, { alignItems: alignment }]}>
          <Text>Preview Text Aligned: {alignment}</Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 6,
    marginTop: 12,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 16,
  },
  picker: {
    height: Platform.OS === 'ios' ? 200 : 50,
    width: '100%',
  },
  previewBox: {
    marginTop: 20,
    padding: 12,
    backgroundColor: '#f2f2f2',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ddd',
  },
});

export default SettingsScreen;
