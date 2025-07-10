import React from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import { printQRCodes } from '../utilities/printUtils';

interface PrintComponentProps {
  sr_number: string | string[];
  buttonText?: string;
  onPrintSuccess?: () => void;
  onPrintError?: (err: string) => void;
  sizeCm?: number; // For single QR
  sizeCmList?: number[]; // For multiple QRs
}

const PrintComponent: React.FC<PrintComponentProps> = ({
  sr_number,
  buttonText = 'Print',
  onPrintSuccess,
  onPrintError,
  sizeCm,
  sizeCmList,
}) => {
  // 🔁 Access printer settings from Redux
  const { printerId, paperWidth, textAlignment, qrSpacingMm, zoomFactor } = useSelector(
    (state: RootState) => state.printer
  );

  const handlePrint = async () => {
    const qrList = Array.isArray(sr_number) ? sr_number : [sr_number];
    const sizes = Array.isArray(sr_number)
      ? sizeCmList
      : sizeCm !== undefined
        ? [sizeCm]
        : [1]; // Default fallback

    await printQRCodes(
      qrList,
      onPrintSuccess,
      onPrintError,
      sizes,
      {
        printerId: printerId ?? undefined,
        paperWidth: paperWidth ?? undefined,
        textAlignment: textAlignment ?? undefined,
        qrSpacingMm: qrSpacingMm ?? 1,
        zoomFactor: zoomFactor ?? 1,
      }
    );
  };

  const isDisabled = Array.isArray(sr_number) ? sr_number.length === 0 : !sr_number;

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
      accessibilityLabel={buttonText}
    >
      <Text style={{ color: '#fff', fontWeight: 'bold' }}>
        {buttonText}
      </Text>
    </TouchableOpacity>
  );
};

export default PrintComponent;
