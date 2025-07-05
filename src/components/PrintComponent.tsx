import React from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import { printQRCodes } from '../utilities/printUtils';

interface PrintComponentProps {
  text: string | string[];
  isMultiple?: boolean;
  onPrintSuccess?: () => void;
  onPrintError?: (err: string) => void;
  sizeCm?: number; // For single QR
  sizeCmList?: number[]; // For multiple QRs
}

const PrintComponent: React.FC<PrintComponentProps> = ({
  text,
  isMultiple = false,
  onPrintSuccess,
  onPrintError,
  sizeCm,
  sizeCmList,
}) => {
  // 🔁 Access printer settings from Redux
  const { printerId, paperWidth, textAlignment } = useSelector(
    (state: RootState) => state.printer
  );

  const handlePrint = async () => {
    const qrList = Array.isArray(text) ? text : [text];
    const sizes = Array.isArray(text)
      ? sizeCmList
      : sizeCm !== undefined
        ? [sizeCm]
        : [2.5]; // Default fallback

    await printQRCodes(
      qrList,
      onPrintSuccess,
      onPrintError,
      sizes,
      {
        printerId,
        paperWidth,
        textAlignment,
      }
    );
  };

  const isDisabled = Array.isArray(text) ? text.length === 0 : !text;

  return (
    <TouchableOpacity
      onPress={handlePrint}
      disabled={isDisabled}
      style={{
        backgroundColor: '#007bff',
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 6,
        opacity: isDisabled ? 0.5 : 1,
        alignItems: 'center',
        justifyContent: 'center',
      }}
      accessibilityLabel={isMultiple ? 'Print Selected QRs' : 'Print QR'}
    >
      <Text style={{ color: '#fff', fontWeight: 'bold' }}>
        {isMultiple ? 'Print Selected' : 'Print'}
      </Text>
    </TouchableOpacity>
  );
};

export default PrintComponent;
