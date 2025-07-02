import React from 'react';
import {Text, TouchableOpacity } from 'react-native';
import { printQRCodes } from '../utilities/printUtils';

interface PrintComponentProps {
  text: string | string[];
  isMultiple?: boolean;
  onPrintSuccess?: () => void;
  onPrintError?: (err: string) => void;
  sizeCm?: number; // for single print
  sizeCmList?: number[]; // for multiple print
}

const PrintComponent: React.FC<PrintComponentProps> = ({
  text,
  isMultiple = false,
  onPrintSuccess,
  onPrintError,
  sizeCm,
  sizeCmList,
}) => {
  const handlePrint = async () => {
    const qrList = Array.isArray(text) ? text : [text];
    // Pass sizeCmList for multiple, or [sizeCm] for single
    await printQRCodes(
      qrList,
      onPrintSuccess,
      onPrintError,
      Array.isArray(text)
        ? sizeCmList
        : sizeCm !== undefined
          ? [sizeCm]
          : undefined
    );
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
