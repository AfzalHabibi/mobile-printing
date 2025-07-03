import { BLEPrinter } from 'react-native-thermal-receipt-printer';

// Helper: Convert cm to printer dots (pixels) for 203 DPI
// Converting centimeters to dots based on 203 DPI printer resolution
const cmToDots = (cm: number) => Math.round((cm / 2.54) * 203);

// Helper: Map dots to QR module size (1-16)
// Mapping dots to QR module size, tuned for variable sizes from DB
const dotsToQRModuleSize = (dots: number) => {
  if (dots < 40) return 1;    // < 0.5 cm
  if (dots < 80) return 2;    // 0.5 cm to < 1 cm
  if (dots < 120) return 4;   // 1 cm to < 1.5 cm
  if (dots < 160) return 6;   // 1.5 cm to < 2 cm
  if (dots < 200) return 8;   // 2 cm to < 2.5 cm
  if (dots < 240) return 10;
  if (dots < 280) return 12;
  if (dots < 320) return 14;
  return 16;
};

// Helper: Generate blank lines for vertical centering
// Calculating vertical padding to center QR code on the sticker
const getVerticalPadding = (paperHeightDots: number, qrSizeDots: number) => {
  const padDots = Math.max(0, Math.floor((paperHeightDots - qrSizeDots) / 2));
  const padLines = Math.ceil(padDots / 24); // Using ceil for accurate centering
  return '\n'.repeat(padLines);
};

// Default paper height in dots (2.54 cm height for 1-inch sticker at 203 DPI)
// Setting default height to match 1-inch sticker height
const DEFAULT_PAPER_HEIGHT_DOTS = 203;

// Space between stickers in dots (e.g., 0.5 cm ≈ 40 dots)
// Defining space to ensure proper separation between stickers
const STICKER_SPACING_DOTS = 40;

// Adjustable left margin in dots
// Define the desired left margin here (e.g., 20 dots ≈ 0.25 cm)
// Reduced to 20, adjust based on testing (0 to 255, but keep < 258 for 2-inch width)
const LEFT_MARGIN_DOTS = 120; // Adjustable: Start with 10-50, avoid exceeding printable width

export const generatePerfectQR = (
  text: string,
  sizeCm: number, // Use exact size from DB
  paperHeightDots: number = DEFAULT_PAPER_HEIGHT_DOTS
) => {
  const qrSizeDots = cmToDots(sizeCm); // Convert QR size from DB to dots
  const qrModuleSize = dotsToQRModuleSize(qrSizeDots); // Determine module size

  // Set absolute print position to provide space from the left side
  // Using \x1B\x24 to set the horizontal position in dots, replacing \x1B\x4C
  const alignLeft = '\x1B\x61\x00'; // Left alignment (optional, can be removed if using \x1B\x24)
  const setPrintPosition = '\x1B\x24' + 
    String.fromCharCode(LEFT_MARGIN_DOTS % 256) + // Low byte
    String.fromCharCode(Math.floor(LEFT_MARGIN_DOTS / 256)); // High byte (for > 255 dots)

  // Ensure QR width fits within 2 inches (5.08 cm ≈ 258 dots) minus margin
  // Adjusting module size to fit within the remaining width
  const maxWidthDots = cmToDots(5.08) - LEFT_MARGIN_DOTS; // 258 - margin
  const adjustedModuleSize = Math.min(qrModuleSize, dotsToQRModuleSize(maxWidthDots));

  // Set QR code size (module size)
  // Configuring the QR code module size for printing
  const setQRSize = '\x1D\x28\x6B\x03\x00\x31\x43' + String.fromCharCode(adjustedModuleSize);

  // Vertical centering
  // Adding padding to center the QR code vertically on the sticker
  const verticalPad = getVerticalPadding(paperHeightDots, qrSizeDots);

  return [
    '\x1B\x40', // Initialize printer
    // alignLeft, // Removed if using \x1B\x24, keep if needed for alignment
    setPrintPosition, // Set absolute position from left
    verticalPad,
    '\x1B\x33\x00', // Set line spacing to minimum
    '\x1D\x28\x6B' + String.fromCharCode(text.length + 3) + '\x00' +
      '\x31\x50\x30' + text, // Store QR data
    setQRSize,
    '\x1D\x28\x6B\x03\x00\x31\x45\x30', // Set error correction
    '\x1D\x28\x6B\x03\x00\x31\x51\x30', // Print QR
    '\x1B\x4A' + String.fromCharCode(STICKER_SPACING_DOTS), // Feed to next sticker with spacing
    '\x1D\x56\x42\x00' // Cut or prepare for next print
  ].join('');
};

export const printQRCodes = async (
  qrList: string[],
  onSuccess?: () => void,
  onError?: (err: string) => void,
  sizeCmList?: number[] // List of sizes from DB, no constraint applied
) => {
  try {
    await BLEPrinter.init(); // Initialize the printer
    const printers = await BLEPrinter.getDeviceList();
    if (!printers.length) throw new Error("No printer found");

    await BLEPrinter.connectPrinter(printers[0].inner_mac_address); // Connect to the first printer

    for (let i = 0; i < qrList.length; i++) {
      const qr = qrList[i];
      const sizeCm = sizeCmList && sizeCmList[i] ? sizeCmList[i] : 1; // Use DB value or fallback to 1 cm
      const command = generatePerfectQR(qr, sizeCm);
      await BLEPrinter.printBill(command); // Print the QR code with exact size
      await new Promise(res => setTimeout(res, 1000)); // Wait 1 second between prints
    }

    if (onSuccess) onSuccess(); // Call success callback if provided
  } catch (err: any) {
    if (onError) onError(err.message || String(err)); // Handle and report errors
  }
};