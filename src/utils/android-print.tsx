/**
 * Android POS Printing Utility
 * Handles printing on Android POS systems with thermal printers
 */

import { PRODUCTION_CONFIG } from './production-config';

interface Transaction {
  id: string;
  receiptNumber: string;
  timestamp: string;
  items: Array<{
    name: string;
    price: number;
    quantity: number;
    total?: number;
  }>;
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod: string;
  paymentReceived: number;
  change: number;
  cashier: string;
  terminal: string;
}

// Detect if running on Android
export const isAndroid = (): boolean => {
  return /android/i.test(navigator.userAgent);
};

// Detect if running in Android WebView
export const isAndroidWebView = (): boolean => {
  return isAndroid() && /wv/.test(navigator.userAgent);
};

// Format text for thermal printer (48 characters wide)
const formatLine = (text: string, width: number = 48): string => {
  if (text.length > width) {
    return text.substring(0, width);
  }
  return text;
};

// Center align text
const centerText = (text: string, width: number = 48): string => {
  const padding = Math.max(0, Math.floor((width - text.length) / 2));
  return ' '.repeat(padding) + text;
};

// Right align text
const rightAlign = (text: string, width: number = 48): string => {
  const padding = Math.max(0, width - text.length);
  return ' '.repeat(padding) + text;
};

// Create two-column layout (label on left, value on right)
const twoColumns = (left: string, right: string, width: number = 48): string => {
  const spacing = width - left.length - right.length;
  return left + ' '.repeat(Math.max(1, spacing)) + right;
};

// Format currency
const formatZAR = (amount: number): string => {
  return `R${amount.toFixed(2)}`;
};

// Generate plain text receipt for thermal printer
export const generateThermalReceipt = (transaction: Transaction): string => {
  const width = 48; // Standard thermal printer width
  let receipt = '\n';
  
  // Header
  receipt += centerText('='.repeat(width), width) + '\n';
  receipt += centerText(PRODUCTION_CONFIG.COMPANY_NAME.toUpperCase(), width) + '\n';
  receipt += centerText('Premium Point of Sale', width) + '\n';
  receipt += centerText('='.repeat(width), width) + '\n';
  receipt += '\n';
  
  // Company details
  receipt += centerText(PRODUCTION_CONFIG.COMPANY_ADDRESS, width) + '\n';
  receipt += centerText(`Tel: ${PRODUCTION_CONFIG.COMPANY_PHONE}`, width) + '\n';
  receipt += centerText(`VAT: ${PRODUCTION_CONFIG.COMPANY_VAT_NUMBER}`, width) + '\n';
  receipt += '\n';
  receipt += centerText('-'.repeat(width), width) + '\n';
  
  // Transaction details
  const date = new Date(transaction.timestamp);
  const dateStr = date.toLocaleDateString('en-ZA');
  const timeStr = date.toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit', hour12: false });
  
  receipt += twoColumns('Date:', dateStr, width) + '\n';
  receipt += twoColumns('Time:', timeStr, width) + '\n';
  receipt += twoColumns('Receipt #:', transaction.receiptNumber, width) + '\n';
  receipt += twoColumns('Terminal:', transaction.terminal, width) + '\n';
  receipt += twoColumns('Cashier:', transaction.cashier, width) + '\n';
  receipt += '\n';
  receipt += centerText('='.repeat(width), width) + '\n';
  receipt += centerText('ITEMS PURCHASED', width) + '\n';
  receipt += centerText('='.repeat(width), width) + '\n';
  receipt += '\n';
  
  // Items
  transaction.items.forEach((item, index) => {
    const itemTotal = item.total || (item.price * item.quantity);
    receipt += formatLine(item.name, width) + '\n';
    receipt += twoColumns(
      `  ${item.quantity} x ${formatZAR(item.price)}`,
      formatZAR(itemTotal),
      width
    ) + '\n';
    if (index < transaction.items.length - 1) {
      receipt += '\n';
    }
  });
  
  receipt += '\n';
  receipt += centerText('-'.repeat(width), width) + '\n';
  receipt += '\n';
  
  // Totals
  receipt += twoColumns('Subtotal:', formatZAR(transaction.subtotal), width) + '\n';
  receipt += twoColumns('VAT (15%):', formatZAR(transaction.tax), width) + '\n';
  receipt += centerText('='.repeat(width), width) + '\n';
  receipt += twoColumns('TOTAL:', formatZAR(transaction.total), width) + '\n';
  receipt += centerText('='.repeat(width), width) + '\n';
  receipt += '\n';
  
  // Payment details
  receipt += centerText('PAYMENT METHOD', width) + '\n';
  receipt += centerText(transaction.paymentMethod.toUpperCase(), width) + '\n';
  
  if (transaction.paymentMethod.toLowerCase() === 'cash') {
    receipt += '\n';
    receipt += twoColumns('Received:', formatZAR(transaction.paymentReceived), width) + '\n';
    receipt += twoColumns('Change:', formatZAR(transaction.change), width) + '\n';
  }
  
  receipt += '\n';
  receipt += centerText('-'.repeat(width), width) + '\n';
  receipt += '\n';
  
  // Footer
  receipt += centerText(PRODUCTION_CONFIG.RECEIPT_FOOTER_TEXT, width) + '\n';
  receipt += centerText('Thank you for your business!', width) + '\n';
  receipt += '\n';
  receipt += centerText(`VAT Reg: ${PRODUCTION_CONFIG.COMPANY_VAT_NUMBER}`, width) + '\n';
  receipt += centerText(`CK: ${PRODUCTION_CONFIG.COMPANY_REGISTRATION}`, width) + '\n';
  receipt += '\n';
  receipt += centerText(`Transaction ID: ${transaction.id}`, width) + '\n';
  receipt += '\n';
  receipt += '\n';
  receipt += '\n';
  receipt += '\n';
  
  return receipt;
};

// Print using Android WebView interface
export const printViaAndroidWebView = (transaction: Transaction): Promise<boolean> => {
  return new Promise((resolve) => {
    try {
      // Check if Android interface exists
      if (window.Android && typeof window.Android.print === 'function') {
        const receiptText = generateThermalReceipt(transaction);
        window.Android.print(receiptText);
        resolve(true);
      } else if (window.AndroidPrinter && typeof window.AndroidPrinter.printReceipt === 'function') {
        const receiptText = generateThermalReceipt(transaction);
        window.AndroidPrinter.printReceipt(receiptText);
        resolve(true);
      } else {
        console.warn('Android print interface not found');
        resolve(false);
      }
    } catch (error) {
      console.error('Error printing via Android WebView:', error);
      resolve(false);
    }
  });
};

// Print using standard browser print (fallback)
export const printViaBrowser = (transaction: Transaction): Promise<boolean> => {
  return new Promise((resolve) => {
    try {
      const receiptText = generateThermalReceipt(transaction);
      const printWindow = window.open('', '_blank');
      
      if (printWindow) {
        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>Receipt Print</title>
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <style>
                @media print {
                  body {
                    margin: 0;
                    padding: 10px;
                    font-family: 'Courier New', monospace;
                    font-size: 12px;
                    line-height: 1.3;
                    width: 80mm;
                    max-width: 80mm;
                  }
                  pre {
                    margin: 0;
                    padding: 0;
                    font-family: 'Courier New', monospace;
                    font-size: 12px;
                    white-space: pre-wrap;
                    word-wrap: break-word;
                  }
                  @page {
                    size: 80mm auto;
                    margin: 0;
                  }
                }
                body {
                  font-family: 'Courier New', monospace;
                  font-size: 12px;
                  line-height: 1.3;
                  width: 80mm;
                  max-width: 80mm;
                  margin: 0 auto;
                  padding: 10px;
                }
                pre {
                  margin: 0;
                  padding: 0;
                  font-family: 'Courier New', monospace;
                  font-size: 12px;
                  white-space: pre-wrap;
                  word-wrap: break-word;
                }
              </style>
            </head>
            <body>
              <pre>${receiptText}</pre>
            </body>
          </html>
        `);
        printWindow.document.close();
        
        // Wait for content to load then print
        printWindow.onload = () => {
          setTimeout(() => {
            printWindow.print();
            // Close after a delay to allow printing to complete
            setTimeout(() => {
              printWindow.close();
            }, 100);
          }, 250);
        };
        
        resolve(true);
      } else {
        resolve(false);
      }
    } catch (error) {
      console.error('Error printing via browser:', error);
      resolve(false);
    }
  });
};

// Main print function - tries Android first, falls back to browser
export const printReceipt = async (transaction: Transaction): Promise<{
  success: boolean;
  method: 'android' | 'browser' | 'failed';
  message: string;
}> => {
  // Try Android WebView printing first
  if (isAndroid() || isAndroidWebView()) {
    const androidSuccess = await printViaAndroidWebView(transaction);
    if (androidSuccess) {
      return {
        success: true,
        method: 'android',
        message: 'Receipt sent to Android printer'
      };
    }
  }
  
  // Fallback to browser printing
  const browserSuccess = await printViaBrowser(transaction);
  if (browserSuccess) {
    return {
      success: true,
      method: 'browser',
      message: 'Receipt sent to printer'
    };
  }
  
  return {
    success: false,
    method: 'failed',
    message: 'Failed to print receipt'
  };
};

// TypeScript interface for Android WebView
declare global {
  interface Window {
    Android?: {
      print: (text: string) => void;
      printReceipt?: (text: string) => void;
    };
    AndroidPrinter?: {
      print: (text: string) => void;
      printReceipt: (text: string) => void;
    };
  }
}
