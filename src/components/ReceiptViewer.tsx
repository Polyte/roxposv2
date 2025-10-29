import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Alert, AlertDescription } from './ui/alert';
import { Skeleton } from './ui/skeleton';
import { ScrollArea } from './ui/scroll-area';
import { 
  ReceiptIcon, 
  SearchIcon, 
  CheckCircleIcon, 
  XCircleIcon,
  LoaderIcon,
  PrinterIcon,
  DownloadIcon,
  ShareIcon,
  CalendarIcon,
  ClockIcon,
  UserIcon,
  MonitorIcon,
  CreditCardIcon,
  ShoppingBagIcon
} from 'lucide-react';
import { PRODUCTION_CONFIG } from '../utils/production-config';
import { getTransaction } from '../utils/transaction-storage';

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  barcode: string;
  taxRate: number;
}

interface Transaction {
  id: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod: string;
  paymentReceived: number;
  change: number;
  timestamp: string;
  cashier: string;
  terminal: string;
  receiptNumber: string;
  tenantId?: string;
}

interface ReceiptViewerProps {
  transactionId?: string;
  onClose?: () => void;
}

export function ReceiptViewer({ transactionId: initialTransactionId, onClose }: ReceiptViewerProps) {
  const [transactionId, setTransactionId] = useState(initialTransactionId || '');
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const formatZAR = (amount: number) => `R${amount.toFixed(2)}`;

  const loadTransaction = async (txId: string) => {
    if (!txId.trim()) {
      setError('Please enter a transaction ID');
      return;
    }

    setIsLoading(true);
    setError(null);
    setTransaction(null);

    try {
      // Try to get transaction from localStorage using utility
      const txData = getTransaction(txId);
      
      if (txData) {
        setTransaction(txData);
      } else {
        // If not found, show error
        setError(`Transaction ${txId} not found. Transaction data may have expired (older than 30 days) or the ID is incorrect.`);
      }
    } catch (err) {
      console.error('Error loading transaction:', err);
      setError('Failed to load transaction. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (initialTransactionId) {
      loadTransaction(initialTransactionId);
    }
  }, [initialTransactionId]);

  const handleSearch = () => {
    loadTransaction(transactionId);
  };

  const handleShare = async () => {
    if (!transaction) return;
    
    const shareUrl = `${window.location.origin}/receipt/${transaction.id}`;
    const shareText = `Receipt #${transaction.receiptNumber} - ${formatZAR(transaction.total)}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Transaction Receipt',
          text: shareText,
          url: shareUrl,
        });
      } catch (err) {
        console.log('Share cancelled or failed:', err);
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(shareUrl);
      alert('Receipt link copied to clipboard!');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (isLoading) {
    return (
      <Card className="w-full glass-card">
        <CardHeader className="p-3 sm:p-6">
          <CardTitle className="flex items-center gap-2 text-sm sm:text-base">
            <LoaderIcon className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
            Loading Receipt...
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 sm:space-y-4 p-3 sm:p-6">
          <Skeleton className="h-10 sm:h-12 w-full" />
          <Skeleton className="h-24 sm:h-32 w-full" />
          <Skeleton className="h-48 sm:h-64 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (error && !transaction) {
    return (
      <Card className="w-full glass-card">
        <CardHeader className="p-3 sm:p-6">
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <ReceiptIcon className="w-4 h-4 sm:w-5 sm:h-5" />
            View Receipt
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 sm:space-y-6 p-3 sm:p-6">
          <div className="space-y-2">
            <Label htmlFor="transaction-id" className="text-xs sm:text-sm">Transaction ID or Receipt #</Label>
            <div className="flex gap-2">
              <Input
                id="transaction-id"
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                placeholder="Enter transaction ID..."
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="flex-1 h-9 sm:h-10 text-sm"
              />
              <Button onClick={handleSearch} className="gradient-primary h-9 sm:h-10 px-3 sm:px-4 text-xs sm:text-sm">
                <SearchIcon className="w-3 h-3 sm:w-4 sm:h-4 sm:mr-2" />
                <span className="hidden sm:inline">Search</span>
              </Button>
            </div>
          </div>

          <Alert variant="destructive" className="py-2 sm:py-3">
            <XCircleIcon className="h-3 w-3 sm:h-4 sm:w-4" />
            <AlertDescription className="text-xs sm:text-sm">{error}</AlertDescription>
          </Alert>

          <div className="text-center text-xs sm:text-sm text-muted-foreground space-y-1">
            <p>Enter the transaction ID or receipt number</p>
            <p className="hidden sm:block">or scan the QR code on your receipt</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!transaction) {
    return (
      <Card className="w-full glass-card">
        <CardHeader className="p-3 sm:p-6">
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <ReceiptIcon className="w-4 h-4 sm:w-5 sm:h-5" />
            View Receipt
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 sm:space-y-6 p-3 sm:p-6">
          <div className="space-y-2">
            <Label htmlFor="transaction-id" className="text-xs sm:text-sm">Transaction ID or Receipt #</Label>
            <div className="flex gap-2">
              <Input
                id="transaction-id"
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                placeholder="Enter transaction ID..."
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="flex-1 h-9 sm:h-10 text-sm"
              />
              <Button onClick={handleSearch} className="gradient-primary h-9 sm:h-10 px-3 sm:px-4 text-xs sm:text-sm">
                <SearchIcon className="w-3 h-3 sm:w-4 sm:h-4 sm:mr-2" />
                <span className="hidden sm:inline">Search</span>
              </Button>
            </div>
          </div>

          <div className="text-center py-6 sm:py-12">
            <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-3 sm:mb-4 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center">
              <ReceiptIcon className="w-8 h-8 sm:w-10 sm:h-10 text-blue-600" />
            </div>
            <h3 className="text-base sm:text-lg mb-2">View Your Receipt</h3>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto px-4">
              Enter your transaction ID or receipt number to view your purchase details.
              <span className="hidden sm:inline"> You can also scan the QR code from your receipt.</span>
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const transactionDate = new Date(transaction.timestamp);
  const dateString = transactionDate.toLocaleDateString('en-ZA');
  const timeString = transactionDate.toLocaleTimeString('en-ZA', { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: false 
  });

  return (
    <div className="w-full space-y-3 sm:space-y-4">
      {/* Success Header */}
      <Alert className="border-green-500 bg-green-50 dark:bg-green-950/20 py-2 px-3">
        <CheckCircleIcon className="h-4 w-4 sm:h-5 sm:w-5 text-green-600" />
        <AlertDescription className="text-green-800 dark:text-green-200 text-xs sm:text-sm">
          Receipt found! Transaction completed.
        </AlertDescription>
      </Alert>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-2 justify-end print:hidden">
        <Button variant="outline" size="sm" onClick={handlePrint} className="h-8 text-xs sm:h-9 sm:text-sm">
          <PrinterIcon className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
          Print
        </Button>
        <Button variant="outline" size="sm" onClick={handleShare} className="h-8 text-xs sm:h-9 sm:text-sm">
          <ShareIcon className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
          Share
        </Button>
        {onClose && (
          <Button variant="outline" size="sm" onClick={onClose} className="h-8 text-xs sm:h-9 sm:text-sm">
            Close
          </Button>
        )}
      </div>

      {/* Receipt Card */}
      <Card className="glass-card-strong">
        <CardHeader className="text-center border-b pb-3 sm:pb-6 pt-3 sm:pt-6 px-3 sm:px-6">
          <div className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-2 sm:mb-4 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center shadow-luxury">
            <span className="text-white text-lg sm:text-xl">R</span>
          </div>
          <CardTitle className="text-xl sm:text-2xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            {PRODUCTION_CONFIG.COMPANY_NAME}
          </CardTitle>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1 sm:mt-2">Premium Point of Sale</p>
          <div className="text-xs text-muted-foreground space-y-0.5 sm:space-y-1 mt-2 sm:mt-3">
            <p className="text-[10px] sm:text-xs">{PRODUCTION_CONFIG.COMPANY_ADDRESS}</p>
            <p className="text-[10px] sm:text-xs">Tel: {PRODUCTION_CONFIG.COMPANY_PHONE}</p>
            <p className="text-[10px] sm:text-xs">VAT: {PRODUCTION_CONFIG.COMPANY_VAT_NUMBER}</p>
          </div>
        </CardHeader>

        <CardContent className="p-3 sm:p-6 space-y-3 sm:space-y-6">
          {/* Transaction Info Grid */}
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            <div className="space-y-0.5 sm:space-y-1">
              <div className="flex items-center gap-1 sm:gap-2 text-muted-foreground text-[10px] sm:text-xs">
                <CalendarIcon className="w-3 h-3" />
                <span>Date</span>
              </div>
              <p className="text-xs sm:text-sm">{dateString}</p>
            </div>
            <div className="space-y-0.5 sm:space-y-1">
              <div className="flex items-center gap-1 sm:gap-2 text-muted-foreground text-[10px] sm:text-xs">
                <ClockIcon className="w-3 h-3" />
                <span>Time</span>
              </div>
              <p className="text-xs sm:text-sm">{timeString}</p>
            </div>
            <div className="space-y-0.5 sm:space-y-1">
              <div className="flex items-center gap-1 sm:gap-2 text-muted-foreground text-[10px] sm:text-xs">
                <UserIcon className="w-3 h-3" />
                <span>Cashier</span>
              </div>
              <p className="text-xs sm:text-sm truncate">{transaction.cashier}</p>
            </div>
            <div className="space-y-0.5 sm:space-y-1">
              <div className="flex items-center gap-1 sm:gap-2 text-muted-foreground text-[10px] sm:text-xs">
                <MonitorIcon className="w-3 h-3" />
                <span>Terminal</span>
              </div>
              <p className="text-xs sm:text-sm truncate">{transaction.terminal}</p>
            </div>
          </div>

          {/* Receipt Number - Highlighted */}
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20 p-2 sm:p-3 rounded-lg border border-blue-200 dark:border-blue-800">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm text-muted-foreground">
                <ReceiptIcon className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">Receipt Number</span>
                <span className="sm:hidden">Receipt</span>
              </div>
              <Badge variant="secondary" className="text-xs sm:text-sm px-2 sm:px-3 py-0.5 sm:py-1">
                {transaction.receiptNumber}
              </Badge>
            </div>
          </div>

          <Separator />

          {/* Items */}
          <div className="space-y-2 sm:space-y-3">
            <h3 className="flex items-center gap-1 sm:gap-2 text-sm sm:text-base">
              <ShoppingBagIcon className="w-4 h-4 sm:w-5 sm:h-5" />
              Items Purchased
            </h3>
            <ScrollArea className="max-h-60 sm:max-h-80">
              <div className="space-y-2 sm:space-y-3 pr-2">
                {transaction.items.map((item, index) => (
                  <div key={index} className="border rounded-lg p-2 sm:p-3 bg-gray-50 dark:bg-gray-900/50">
                    <div className="flex justify-between items-start mb-1 sm:mb-2">
                      <span className="flex-1 pr-2 text-xs sm:text-sm">{item.name}</span>
                      <span className="font-semibold text-xs sm:text-sm">{formatZAR(item.price * item.quantity)}</span>
                    </div>
                    <div className="flex justify-between text-[10px] sm:text-xs text-muted-foreground">
                      <span>{item.quantity} × {formatZAR(item.price)}</span>
                      <span>each</span>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>

          <Separator />

          {/* Totals */}
          <div className="space-y-2 sm:space-y-3">
            <div className="flex justify-between text-xs sm:text-sm">
              <span>Subtotal:</span>
              <span>{formatZAR(transaction.subtotal)}</span>
            </div>
            <div className="flex justify-between text-xs sm:text-sm">
              <span>VAT (15%):</span>
              <span>{formatZAR(transaction.tax)}</span>
            </div>
            <Separator />
            <div className="flex justify-between items-center bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-950/20 dark:to-blue-950/20 p-2 sm:p-3 rounded-lg border border-green-200 dark:border-green-800">
              <span className="text-sm sm:text-base">TOTAL:</span>
              <span className="text-lg sm:text-xl text-green-700 dark:text-green-400">{formatZAR(transaction.total)}</span>
            </div>
          </div>

          <Separator />

          {/* Payment Details */}
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20 p-2 sm:p-3 rounded-lg border border-blue-200 dark:border-blue-800">
            <div className="flex items-center gap-1 sm:gap-2 mb-2">
              <CreditCardIcon className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="text-xs sm:text-sm">Payment Method</span>
            </div>
            <p className="text-base sm:text-lg mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              {transaction.paymentMethod.toUpperCase()}
            </p>
            
            {transaction.paymentMethod.toLowerCase() === 'cash' && (
              <div className="space-y-1 sm:space-y-2 text-xs sm:text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Received:</span>
                  <span>{formatZAR(transaction.paymentReceived)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Change:</span>
                  <span className="text-green-600 dark:text-green-400">{formatZAR(transaction.change)}</span>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="text-center text-[10px] sm:text-xs text-muted-foreground space-y-1 sm:space-y-2 pt-2 sm:pt-4 border-t">
            <p className="text-xs sm:text-sm">{PRODUCTION_CONFIG.RECEIPT_FOOTER_TEXT}</p>
            <p className="hidden sm:block">Please retain this receipt for your records</p>
            <p className="italic">We appreciate your business</p>
            <div className="mt-2 sm:mt-3 pt-1 sm:pt-2 border-t border-dotted space-y-1">
              <p className="break-all">For queries: {PRODUCTION_CONFIG.COMPANY_EMAIL}</p>
              <p className="hidden sm:block">Returns within {PRODUCTION_CONFIG.RETURN_POLICY_DAYS} days with receipt</p>
            </div>
            <div className="pt-1 sm:pt-2 space-y-1">
              <p className="break-words">VAT: {PRODUCTION_CONFIG.COMPANY_VAT_NUMBER}</p>
              <p className="hidden sm:block">CK: {PRODUCTION_CONFIG.COMPANY_REGISTRATION}</p>
              <p className="text-[9px] sm:text-[10px] break-all">ID: {transaction.id}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
