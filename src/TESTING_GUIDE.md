# Roxton POS Pro - Testing Guide

## Quick Testing Checklist

Use this guide to verify all fixes are working correctly on your Android POS system.

---

## 1. Inventory Loading Test ✓

### Test Steps:
1. **Open Stock Interface**
   - Log in as Stock Manager or Admin
   - Navigate to the Stock/Inventory section

2. **Verify Loading**
   - [ ] Inventory items should load within 2-3 seconds
   - [ ] Demo items should be visible (Premium Coffee, Artisan Sandwich, Spring Water)
   - [ ] Statistics cards should show:
     - Total Items: 3 (or more if you added items)
     - Inventory Value: Calculated correctly
     - Low Stock: Number of items below minimum
     - Out of Stock: Number of items with 0 stock

3. **Test Search & Filter**
   - [ ] Search by product name works
   - [ ] Filter by category works
   - [ ] Sort by name/category/stock/value works

4. **Test Add Item**
   - [ ] Click "Add Items" tab
   - [ ] Fill in product details (name, category, barcode, price, stock)
   - [ ] Click "Add to Inventory"
   - [ ] Item should appear in inventory list
   - [ ] Statistics should update

### Expected Result:
✅ Inventory loads successfully with demo data  
✅ All filtering and sorting functions work  
✅ Adding new items updates the inventory immediately  

### If Test Fails:
- Check browser console for errors (F12 → Console)
- Verify server is running properly
- Check network tab for failed API calls
- Review `/FIXES_SUMMARY.md` for troubleshooting

---

## 2. UI Performance Test ✓

### Test Steps:
1. **Visual Inspection**
   - [ ] UI should have clean white/gray background (no heavy gradients)
   - [ ] Tab buttons should be blue when active (not multi-colored)
   - [ ] Cards should be simple white with subtle shadows
   - [ ] Buttons should be single-color blue (no gradients)
   - [ ] Stats cards should have colored icons but simple backgrounds

2. **Performance Check**
   - [ ] Page loads in under 2 seconds
   - [ ] Scrolling is smooth (no lag)
   - [ ] Hover effects are subtle and fast
   - [ ] Clicking buttons responds immediately
   - [ ] No visual glitches or flickering

3. **Touch Responsiveness (on tablet/POS device)**
   - [ ] Buttons respond to touch immediately
   - [ ] No accidental double-taps
   - [ ] Scrolling is smooth
   - [ ] Forms are easy to fill out

### Expected Result:
✅ Clean, professional appearance  
✅ Fast load times and smooth interactions  
✅ No excessive colors or visual effects  
✅ Good performance on Android tablets  

### If Test Fails:
- Clear browser cache and reload
- Check device specifications (low-end devices may still be slower)
- Verify no custom CSS overrides are applied
- Review network speed for loading static assets

---

## 3. Android Thermal Printing Test ✓

### Test Steps:

#### A. Test on Android POS Device (Recommended)

1. **Verify Android Setup**
   - [ ] POS app has WebView with JavaScript enabled
   - [ ] Print interface is registered (`window.Android` or `window.AndroidPrinter`)
   - [ ] Thermal printer is connected and powered on
   - [ ] Printer has paper loaded

2. **Complete Test Transaction**
   - Log in as Cashier
   - Add 2-3 items to cart
   - Select payment method (Cash or Card)
   - Complete transaction
   - **Click "Print Receipt"**

3. **Verify Print Output**
   - [ ] Notification shows "Sent to Android POS printer"
   - [ ] Receipt prints to thermal printer
   - [ ] Receipt is 48 characters wide (fits 80mm paper)
   - [ ] All text is readable and properly aligned
   - [ ] Receipt includes:
     - Company name and details
     - Transaction date/time/number
     - All items with quantities and prices
     - Subtotal, VAT (15%), and total
     - Payment method and change (if cash)
     - Thank you message
     - VAT number and company registration

### Expected Receipt Format:
```
================================================
              ROXTON POS PRO
            Premium Point of Sale
================================================

            123 Business Street
              Johannesburg
           Tel: +27 11 123 4567
          VAT: 4012345678

------------------------------------------------
Date:                                 2025-10-29
Time:                                      14:30
Receipt #:                        TXN-1730207400
Terminal:                             TERM-00001
Cashier:                              John Smith
================================================
                ITEMS PURCHASED
================================================

Premium Coffee
  2 x R25.50                              R51.00

Artisan Sandwich
  1 x R45.90                              R45.90

------------------------------------------------
Subtotal:                                 R84.26
VAT (15%):                                R12.64
================================================
TOTAL:                                    R96.90
================================================

                PAYMENT METHOD
                     CASH

Received:                                R100.00
Change:                                    R3.10

------------------------------------------------

    Thank you for your business!

              VAT Reg: 4012345678
              CK: 2023/123456/07

          Transaction ID: TXN-1730207400
```

#### B. Test Browser Fallback (Desktop/Non-Android)

1. **Open in Browser**
   - Chrome, Firefox, or Edge
   - Navigate to POS application

2. **Complete Test Transaction**
   - Add items to cart
   - Complete payment
   - **Click "Print Receipt"**

3. **Verify Browser Print**
   - [ ] Browser print dialog opens
   - [ ] Receipt preview shows thermal printer format
   - [ ] Text is monospace (Courier New)
   - [ ] Receipt is properly formatted

### Expected Result:
✅ **On Android POS**: Receipt prints to thermal printer  
✅ **On Browser**: Print dialog opens with formatted receipt  
✅ Receipt contains all transaction details accurately  
✅ Receipt is properly formatted (48 chars wide)  
✅ VAT calculations are correct  

### If Test Fails:

**Android Device Issues:**
1. Check browser console for error messages
2. Verify `window.Android` or `window.AndroidPrinter` exists:
   ```javascript
   console.log('Android interface:', window.Android);
   console.log('AndroidPrinter interface:', window.AndroidPrinter);
   ```
3. Check Android app implements print interface (see `/ANDROID_PRINTING_SETUP.md`)
4. Verify thermal printer is connected and working:
   - Test printer with native Android print test
   - Check Bluetooth/USB connection
   - Ensure printer has paper

**Browser Fallback Issues:**
1. Check if print dialog opens at all
2. Verify browser allows pop-ups
3. Check browser console for JavaScript errors
4. Try different browser (Chrome is recommended)

---

## 4. Integration Test ✓

### Full End-to-End Workflow:

1. **Login**
   - [ ] Login as Cashier
   - [ ] Facial recognition works (if enabled)

2. **Add Inventory (Stock Manager/Admin)**
   - [ ] Navigate to Stock Interface
   - [ ] Scan or manually enter barcode
   - [ ] Add new product to inventory
   - [ ] Verify product appears in inventory list

3. **Make Sale (Cashier)**
   - [ ] Navigate to Cashier Interface
   - [ ] Search for product or scan barcode
   - [ ] Add product to cart
   - [ ] Verify price and quantity
   - [ ] Select payment method
   - [ ] Complete transaction

4. **Print Receipt**
   - [ ] Click "Print Receipt"
   - [ ] Receipt prints to thermal printer (or browser dialog)
   - [ ] Verify all details are correct

5. **Check Reports (Manager/Admin)**
   - [ ] Navigate to Reports/Analytics
   - [ ] Verify transaction appears
   - [ ] Check daily sales totals
   - [ ] Verify inventory updated

### Expected Result:
✅ Complete workflow from inventory to sale to receipt printing works  
✅ All data is accurate throughout the process  
✅ No errors or crashes occur  

---

## 5. Performance Benchmarks

### Load Times (from browser console):

```javascript
// Run in browser console after page load
console.log('Page Load Time:', performance.timing.loadEventEnd - performance.timing.navigationStart, 'ms');
```

**Target Benchmarks:**
- Initial page load: < 3000ms
- Inventory load: < 2000ms
- Add item to cart: < 500ms
- Complete transaction: < 1000ms
- Print receipt: < 2000ms

**Acceptable on Low-End Android Devices:**
- Initial page load: < 5000ms
- Inventory load: < 3000ms

---

## 6. Mobile/Tablet Specific Tests

### On Android Tablet or POS Device:

1. **Touch Targets**
   - [ ] All buttons are large enough to tap accurately
   - [ ] No accidental double-taps occur
   - [ ] Form inputs are easy to tap and fill

2. **Screen Rotation**
   - [ ] App works in landscape mode (typical for POS)
   - [ ] Layout doesn't break when rotated
   - [ ] All elements remain accessible

3. **Keyboard**
   - [ ] On-screen keyboard appears for text inputs
   - [ ] Keyboard doesn't cover important UI elements
   - [ ] Number pad appears for numeric inputs

4. **Performance**
   - [ ] No lag when scrolling product lists
   - [ ] Smooth animations (or animations disabled)
   - [ ] App doesn't freeze during operations

---

## 7. Error Handling Tests

### Test Error Scenarios:

1. **Network Issues**
   - [ ] Turn off Wi-Fi
   - [ ] Try to load inventory
   - [ ] App should show appropriate error message
   - [ ] App should fall back to cached data if available

2. **Invalid Input**
   - [ ] Try to add item without name
   - [ ] Try to add item with negative price
   - [ ] App should show validation errors

3. **Printer Issues**
   - [ ] Disconnect thermal printer
   - [ ] Try to print receipt
   - [ ] App should show error notification
   - [ ] App should fall back to browser print

---

## Quick Reference: Console Commands

### Check Android Print Interface:
```javascript
console.log('Android:', typeof window.Android);
console.log('AndroidPrinter:', typeof window.AndroidPrinter);
```

### Check Inventory API:
```javascript
fetch('https://your-supabase-project.supabase.co/functions/v1/make-server-ca72a349/inventory/items', {
  headers: { 'Authorization': 'Bearer YOUR_ANON_KEY' }
})
.then(r => r.json())
.then(d => console.log('Inventory:', d));
```

### Force Print Test (after a transaction):
```javascript
// In browser console after completing a transaction
// This will trigger print with the last transaction
```

---

## Support & Troubleshooting

### Common Issues:

| Issue | Solution |
|-------|----------|
| Inventory not loading | Check server is running, check network connection |
| Print not working | Verify Android interface, check printer connection |
| UI looks wrong | Clear browser cache, check for CSS overrides |
| Slow performance | Check device specs, reduce background apps |
| Barcode scanner not working | Check camera permissions, use manual entry |

### Getting Help:

1. **Check Documentation**
   - `/FIXES_SUMMARY.md` - Overview of recent fixes
   - `/ANDROID_PRINTING_SETUP.md` - Android printing setup guide
   - `/README.md` - General documentation

2. **Browser Console**
   - Press F12 to open developer tools
   - Check Console tab for error messages
   - Check Network tab for failed API calls

3. **Server Logs**
   - Check Supabase Edge Function logs
   - Look for error messages related to inventory or printing

---

## Test Sign-Off

When all tests pass, complete this checklist:

- [ ] Inventory loading works correctly
- [ ] UI is clean and performs well
- [ ] Android thermal printing works (or browser fallback)
- [ ] All integration workflows complete successfully
- [ ] Performance meets benchmarks
- [ ] Mobile/tablet experience is good
- [ ] Error handling works properly
- [ ] Ready for production deployment

**Tested By**: ________________  
**Date**: ________________  
**Device**: ________________  
**Result**: ☐ Pass ☐ Fail ☐ Issues Found  

**Notes**:
_________________________________________________________________
_________________________________________________________________
_________________________________________________________________

---

**Version**: 2.0.0  
**Last Updated**: October 29, 2025  
**Status**: ✅ Ready for Testing
