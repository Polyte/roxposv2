# Android POS Printing Setup Guide

## Overview

Roxton POS Pro now includes comprehensive Android POS system support with thermal printer integration. This guide explains how to set up and use the printing functionality on Android devices.

## Features

- ✅ **Automatic Android Detection** - The app automatically detects when running on Android devices
- ✅ **Thermal Printer Support** - Optimized for 48mm and 58mm thermal printers
- ✅ **ESC/POS Compatible** - Standard thermal printer format
- ✅ **WebView Integration** - Seamless integration with Android WebView
- ✅ **Fallback Printing** - Falls back to browser print if Android interface is unavailable
- ✅ **Professional Receipt Format** - Clean, readable thermal receipt layout

## Printing Methods

### 1. Android WebView Printing (Primary Method)

When the app is embedded in an Android WebView, it can communicate with the native Android application to send print commands directly to connected thermal printers.

#### Android Interface Requirements

Your Android application must expose one of the following JavaScript interfaces:

**Option 1: Simple Print Interface**
```java
// In your Android Activity or Fragment
webView.addJavascriptInterface(new Object() {
    @JavascriptInterface
    public void print(String receiptText) {
        // Send receiptText to your thermal printer
        printToThermalPrinter(receiptText);
    }
}, "Android");
```

**Option 2: Printer-Specific Interface**
```java
webView.addJavascriptInterface(new Object() {
    @JavascriptInterface
    public void printReceipt(String receiptText) {
        // Send receiptText to your thermal printer
        printToThermalPrinter(receiptText);
    }
}, "AndroidPrinter");
```

### 2. Browser Printing (Fallback Method)

If the Android interface is not available, the system automatically falls back to standard browser printing, which works on most Android devices.

## Implementation in Your Android App

### Basic Android WebView Setup

```java
public class POSActivity extends AppCompatActivity {
    private WebView webView;
    private ThermalPrinter printer; // Your thermal printer instance
    
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_pos);
        
        webView = findViewById(R.id.webview);
        
        // Enable JavaScript
        WebSettings webSettings = webView.getSettings();
        webSettings.setJavaScriptEnabled(true);
        webSettings.setDomStorageEnabled(true);
        
        // Add JavaScript interface for printing
        webView.addJavascriptInterface(new PrintInterface(), "Android");
        
        // Load your POS web app
        webView.loadUrl("https://your-pos-app-url.com");
    }
    
    private class PrintInterface {
        @JavascriptInterface
        public void print(String receiptText) {
            runOnUiThread(() -> {
                try {
                    // Print to thermal printer
                    printer.printText(receiptText);
                } catch (Exception e) {
                    Log.e("POS", "Print error", e);
                    Toast.makeText(POSActivity.this, 
                        "Print failed: " + e.getMessage(), 
                        Toast.LENGTH_SHORT).show();
                }
            });
        }
        
        @JavascriptInterface
        public void printReceipt(String receiptText) {
            print(receiptText);
        }
    }
}
```

### Common Thermal Printer Libraries

#### Using Sunmi Printer
```java
implementation 'com.sunmi:printerlibrary:1.0.14'
```

```java
private void printToThermalPrinter(String receiptText) {
    try {
        SunmiPrintHelper.getInstance().printText(receiptText, 24, false, false);
        SunmiPrintHelper.getInstance().feedPaper();
    } catch (Exception e) {
        e.printStackTrace();
    }
}
```

#### Using Generic ESC/POS Bluetooth Printer
```java
private void printToThermalPrinter(String receiptText) {
    try {
        byte[] bytes = receiptText.getBytes("UTF-8");
        bluetoothPrinter.write(bytes);
        
        // Feed paper
        byte[] feedPaper = {0x1B, 0x64, 0x03}; // ESC/POS feed 3 lines
        bluetoothPrinter.write(feedPaper);
    } catch (Exception e) {
        e.printStackTrace();
    }
}
```

## Receipt Format

The thermal printer receipt is formatted for 48-character width and includes:

- **Company Header** - Business name, address, phone, VAT number
- **Transaction Details** - Date, time, receipt number, terminal, cashier
- **Items List** - Product names, quantities, prices
- **Totals** - Subtotal, VAT, total amount
- **Payment Info** - Payment method, cash received, change
- **Footer** - Thank you message, legal information, transaction ID

### Sample Receipt Output

```
================================================
              ROXTON POS PRO
           Premium Point of Sale
================================================

            123 Main Street, City
             Tel: +27 12 345 6789
            VAT: 4123456789
            
------------------------------------------------
Date:                              2025-10-29
Time:                                   14:32
Receipt #:                      RXN2025102914
Terminal:                             POS-001
Cashier:                          John Smith
================================================
              ITEMS PURCHASED
================================================

Coca Cola 330ml
  2 x R15.00                            R30.00

Lays Chips Original
  1 x R12.50                            R12.50

Bottled Water 500ml
  3 x R8.00                             R24.00

------------------------------------------------

Subtotal:                               R66.50
VAT (15%):                               R9.98
================================================
TOTAL:                                  R76.48
================================================

           PAYMENT METHOD
                CASH

Received:                              R100.00
Change:                                 R23.52

------------------------------------------------

     Thank you for your business!

            VAT Reg: 4123456789
            CK: 2024/123456/07

      Transaction ID: abc123xyz456


```

## Testing

### Test on Desktop Browser
1. Open the POS application in Chrome/Edge
2. Complete a transaction
3. Click "Print Receipt"
4. The browser print dialog should appear

### Test on Android Device
1. Deploy your Android app with WebView integration
2. Load the POS web application
3. Ensure JavaScript interface is properly registered
4. Complete a test transaction
5. Click "Print Receipt"
6. Receipt should be sent to connected thermal printer

### Troubleshooting

**Problem: "Android print interface not found" warning**
- Solution: Ensure JavaScript interface is properly added to WebView
- Check interface name matches "Android" or "AndroidPrinter"
- Verify JavaScript is enabled in WebView settings

**Problem: Receipt prints with wrong formatting**
- Solution: Verify your thermal printer supports 48-character width
- Adjust printer font size if needed
- Some printers may require different character widths

**Problem: Bluetooth printer not receiving data**
- Solution: Check Bluetooth connection status
- Verify printer is paired and connected
- Test with printer's native test print function first
- Ensure proper ESC/POS command formatting

## Security Considerations

- The print interface only receives formatted text, no executable code
- All transaction data is formatted server-side before printing
- Receipt data does not contain sensitive authentication information
- Print function should only be accessible within authenticated sessions

## Additional Resources

- [Android WebView JavaScript Interface Documentation](https://developer.android.com/guide/webapps/webview#BindingJavaScript)
- [ESC/POS Command Reference](https://reference.epson-biz.com/modules/ref_escpos/)
- [Sunmi Printer SDK Documentation](https://docs.sunmi.com/)

## Support

For issues or questions regarding Android printing integration:
1. Check the browser console for error messages
2. Verify WebView JavaScript interface is properly configured
3. Test printer connectivity independently
4. Contact support with specific error messages and device information
