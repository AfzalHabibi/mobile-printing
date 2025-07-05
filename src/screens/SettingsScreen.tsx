import React, { useState } from 'react';
import { StyleSheet, ScrollView, View, Text } from 'react-native';
import AppHeader from '../components/AppHeader';
import CustomPrinterDropdown from '../components/CustomPrinterDropdown';

const SettingsScreen: React.FC = () => {

  return (
    <ScrollView style={{ flex: 1 }}>
      <AppHeader title="Settings" showBackButton={true} parentScreen="Inventory" />

      <View style={styles.container}>
        <CustomPrinterDropdown />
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
});

export default SettingsScreen;