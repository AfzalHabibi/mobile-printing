import { BLEPrinter } from 'react-native-thermal-receipt-printer';

export const generatePerfectQR = (text: string, dotFeed = 100) => {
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

export const printQRCodes = async (
  qrList: string[],
  onSuccess?: () => void,
  onError?: (err: string) => void
) => {
  try {
    await BLEPrinter.init(); // <-- Await initialization
    const printers = await BLEPrinter.getDeviceList();
    if (!printers.length) throw new Error("No printer found");

    await BLEPrinter.connectPrinter(printers[0].inner_mac_address);

    for (const qr of qrList) {
      const command = generatePerfectQR(qr);
      await BLEPrinter.printBill(command);
      await new Promise(res => setTimeout(res, 1000));
    }

    if (onSuccess) onSuccess();
  } catch (err: any) {
    if (onError) onError(err.message || String(err));
  }
};