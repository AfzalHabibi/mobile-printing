import { BLEPrinter } from 'react-native-thermal-receipt-printer';

// Helper: Convert cm to printer dots (pixels) for 203 DPI
const cmToDots = (cm: number) => Math.round((cm / 2.54) * 203);

// Helper: Convert mm to dots (pixels) for 203 DPI
const mmToDots = (mm: number) => Math.round((mm / 25.4) * 203);

// Helper: Calculate optimal QR module size for exact sizing
const dotsToQRModuleSize = (targetDots: number) => {
  // QR codes typically have 21x21 to 177x177 modules depending on version
  // For most cases, we'll assume Version 1 QR (21x21 modules) for calculation
  const qrModulesPerSide = 21; // Version 1 QR code has 21x21 modules
  
  // Calculate the ideal module size to achieve target dots
  const idealModuleSize = Math.round(targetDots / qrModulesPerSide);
  
  // Clamp to printer's supported range (1-16)
  const clampedModuleSize = Math.max(1, Math.min(16, idealModuleSize));
  
  return clampedModuleSize;
};

// Helper: Generate blank lines for vertical centering
const getVerticalPadding = (paperHeightDots: number, qrSizeDots: number) => {
  const padDots = Math.max(0, Math.floor((paperHeightDots - qrSizeDots) / 2));
  const padLines = Math.ceil(padDots / 24);
  return '\x1B\x33\x18' + '\n'.repeat(padLines); // Set line spacing to 24/203 inches
};

const DEFAULT_PAPER_WIDTH_CM = 5.08; // 2-inch paper
const STICKER_SPACING_DOTS = 0; // No extra spacing between stickers

export const generatePerfectQR = (      
  sr_number: string,
  sizeCm: number,
  paperWidthCm: number = 5.08,
  textAlign: 'left' | 'center' | 'right' = 'left',
  paperHeightDots: number = 0, // Default height in dots (can be adjusted)
  qrSpacingMm: number = 1,
  zoomFactor: number = 1
) => {
  // Ensure sizeCm is a valid number
  const numericSizeCm = Number(sizeCm);
  if (isNaN(numericSizeCm) || numericSizeCm <= 0) {
    console.warn(`Invalid sizeCm: ${sizeCm}, using default 1cm`);
    sizeCm = 1;
  } else {
    sizeCm = numericSizeCm;
  }
  
  console.log(`Input: sizeCm=${sizeCm} (type: ${typeof sizeCm}), zoomFactor=${zoomFactor}`);
  
  // Apply zoom factor to size
  const zoomedSizeCm = sizeCm * zoomFactor;
  const qrSizeDots = cmToDots(zoomedSizeCm);

  // Calculate spacing in dots
  const spacingDots = mmToDots(qrSpacingMm);

  // Height = QR size + spacing
  paperHeightDots = qrSizeDots + spacingDots;

  const qrModuleSize = dotsToQRModuleSize(qrSizeDots);

  // ESC/POS alignment codes
  let alignCommand = '\x1B\x61\x00'; // Default: Left
  if (textAlign === 'center') alignCommand = '\x1B\x61\x01';
  else if (textAlign === 'right') alignCommand = '\x1B\x61\x02';

  // Vertical spacing using ESC J (feed N dots)
  const verticalPadDots = Math.max(0, Math.floor((paperHeightDots - qrSizeDots) / 2));
  const verticalFeed = '\x1B\x4A' + String.fromCharCode(verticalPadDots);

  // Adjust QR module size (max 16)
  const adjustedModuleSize = Math.min(qrModuleSize, 16);
  
  // Calculate actual printed size for verification
  const actualPrintedSizeDots = adjustedModuleSize * 21; // 21x21 modules
  const actualPrintedSizeCm = (actualPrintedSizeDots * 2.54) / 203;
  
  console.log(`Target: ${zoomedSizeCm.toFixed(2)}cm (${qrSizeDots} dots) -> Module: ${adjustedModuleSize} -> Actual: ${actualPrintedSizeCm.toFixed(2)}cm (${actualPrintedSizeDots} dots)`);
  
  const setQRSize = '\x1D\x28\x6B\x03\x00\x31\x43' + String.fromCharCode(adjustedModuleSize);

  return [
    '\x1B\x40', // Initialize printer
    alignCommand, // Horizontal alignment
    verticalFeed, // Top spacing
    '\x1B\x33\x00', // Min line spacing
    '\x1D\x28\x6B' + 
      String.fromCharCode(sr_number.length + 3) + '\x00' +
      '\x31\x50\x30' + sr_number, // Store QR
    setQRSize, // Set module size
    '\x1D\x28\x6B\x03\x00\x31\x45\x30', // Set error correction
    '\x1D\x28\x6B\x03\x00\x31\x51\x30', // Print QR
    '\x1B\x61\x00', // Reset alignment to left (safe)
    '\x1B\x4A' + String.fromCharCode(spacingDots), // Feed spacing after QR
    '\x1D\x56\x42\x00' // Cut (if supported)
  ].join('');
};



// Print multiple QR codes with full settings from Redux or passed manually
export const printQRCodes = async (
  qrList: string[],
  onSuccess?: () => void,
  onError?: (err: string) => void,
  sizeCmList?: number[],
  settings?: {
    printerId?: string;
    paperWidth?: number; // cm
    textAlignment?: 'left' | 'center' | 'right';
    qrSpacingMm?: number;
    zoomFactor?: number;
  }
) => {
  try {
    await BLEPrinter.init();
    const printers = await BLEPrinter.getDeviceList();

    const selectedPrinter = settings?.printerId
      ? printers.find(p => p.inner_mac_address === settings.printerId)
      : printers[0];

    if (!selectedPrinter) throw new Error('No printer found');

    await BLEPrinter.connectPrinter(selectedPrinter.inner_mac_address);

    for (let i = 0; i < qrList.length; i++) {
      const qr = qrList[i];
      const sizeCm = sizeCmList && sizeCmList[i] ? sizeCmList[i] : 1;
      const command = generatePerfectQR(
        qr,
        sizeCm,
        settings?.paperWidth ?? DEFAULT_PAPER_WIDTH_CM,
        settings?.textAlignment ?? 'left',
        0,
        settings?.qrSpacingMm ?? 1,
        settings?.zoomFactor ?? 1
      );
      await BLEPrinter.printBill(command);
      await new Promise(res => setTimeout(res, 1000));
    }

    if (onSuccess) onSuccess();
  } catch (err: any) {
    if (onError) onError(err.message || String(err));
  }
};