import React from 'react';
import {Text, TouchableOpacity } from 'react-native';
import { printQRCodes } from '../utilities/printUtils';

interface PrintComponentProps {
  text: string | string[];
  isMultiple?: boolean;
  onPrintSuccess?: () => void;
  onPrintError?: (err: string) => void;
}

const PrintComponent: React.FC<PrintComponentProps> = ({
  text,
  isMultiple = false,
  onPrintSuccess,
  onPrintError,
}) => {
  const handlePrint = async () => {
    const qrList = Array.isArray(text) ? text : [text];
    await printQRCodes(qrList, onPrintSuccess, onPrintError);
  };

  return (
    <TouchableOpacity
      onPress={handlePrint}
      disabled={Array.isArray(text) ? text.length === 0 : !text}
      style={{ padding: 8, opacity: (Array.isArray(text) ? text.length === 0 : !text) ? 0.5 : 1 }}
      accessibilityLabel={isMultiple ? 'Print Selected' : 'Print'}
    >
      <Text style={{ color: '#fff' }}>Print</Text>
    </TouchableOpacity>
  );
};

export default PrintComponent;
