import { BLEPrinter } from 'react-native-thermal-receipt-printer';

// Helper: Convert cm to printer dots (pixels) for 203dpi
const cmToDots = (cm: number) => Math.round((cm / 2.54) * 203);

// Helper: Map dots to QR module size (1-16)
const dotsToQRModuleSize = (dots: number) => {
  // Typical QR code module size for ESC/POS is 1-16 (default 5)
  // You may want to tune this mapping for your printer
  if (dots < 80) return 3;
  if (dots < 120) return 4;
  if (dots < 160) return 5;
  if (dots < 200) return 6;
  if (dots < 240) return 7;
  if (dots < 280) return 8;
  if (dots < 320) return 9;
  if (dots < 360) return 10;
  if (dots < 400) return 11;
  if (dots < 440) return 12;
  if (dots < 480) return 13;
  if (dots < 520) return 14;
  if (dots < 560) return 15;
  return 16;
};

// Helper: Generate blank lines for vertical centering
const getVerticalPadding = (paperHeightDots: number, qrSizeDots: number) => {
  const padDots = Math.max(0, Math.floor((paperHeightDots - qrSizeDots) / 2));
  // Each line feed is about 24 dots (depends on printer)
  const padLines = Math.floor(padDots / 24);
  return '\n'.repeat(padLines);
};

// Default paper height in dots (e.g., 384 dots for 58mm paper, 576 for 80mm)
const DEFAULT_PAPER_HEIGHT_DOTS = 384;

export const generatePerfectQR = (
  text: string,
  sizeCm: number = 2, // default 2cm if not provided
  paperHeightDots: number = DEFAULT_PAPER_HEIGHT_DOTS
) => {
  const qrSizeDots = cmToDots(sizeCm);
  const qrModuleSize = dotsToQRModuleSize(qrSizeDots);

  // Left align
  const alignLeft = '\x1B\x61\x00';

  // Set QR code size (module size)
  const setQRSize = '\x1D\x28\x6B\x03\x00\x31\x43' + String.fromCharCode(qrModuleSize);

  // Vertical centering
  const verticalPad = getVerticalPadding(paperHeightDots, qrSizeDots);

  return [
    '\x1B\x40', // Initialize
    alignLeft,
    verticalPad,
    '\x1B\x33\x00', // Set line spacing to minimum
    '\x1D\x28\x6B' + String.fromCharCode(text.length + 3) + '\x00' +
      '\x31\x50\x30' + text, // Store QR data
    setQRSize,
    '\x1D\x28\x6B\x03\x00\x31\x45\x30', // Set error correction
    '\x1D\x28\x6B\x03\x00\x31\x51\x30', // Print QR
    '\x1B\x4A' + String.fromCharCode(100), // Feed a bit after
    '\x1D\x56\x42\x00'
  ].join('');
};

export const printQRCodes = async (
  qrList: string[],
  onSuccess?: () => void,
  onError?: (err: string) => void,
  sizeCmList?: number[] // Optional: list of sizes for each QR
) => {
  try {
    await BLEPrinter.init();
    const printers = await BLEPrinter.getDeviceList();
    if (!printers.length) throw new Error("No printer found");

    await BLEPrinter.connectPrinter(printers[0].inner_mac_address);

    for (let i = 0; i < qrList.length; i++) {
      const qr = qrList[i];
      const sizeCm = sizeCmList && sizeCmList[i] ? sizeCmList[i] : 2.5;
      const command = generatePerfectQR(qr, sizeCm);
      await BLEPrinter.printBill(command);
      await new Promise(res => setTimeout(res, 1000));
    }

    if (onSuccess) onSuccess();
  } catch (err: any) {
    if (onError) onError(err.message || String(err));
  }
};