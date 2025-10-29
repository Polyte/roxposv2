/**
 * Transaction Storage Utilities
 * Manages local storage of transaction data for QR code access
 */

export interface StoredTransaction {
  id: string;
  key: string;
  timestamp: string;
}

const TRANSACTION_EXPIRY_DAYS = 30;
const TRANSACTION_LIST_KEY = 'transaction_list';

/**
 * Store a transaction in localStorage for QR code access
 */
export function storeTransaction(transaction: any): boolean {
  try {
    const transactionKey = `transaction_${transaction.id}`;
    localStorage.setItem(transactionKey, JSON.stringify(transaction));
    
    // Update transaction list
    const transactionList = getTransactionList();
    transactionList.push({
      id: transaction.id,
      key: transactionKey,
      timestamp: transaction.timestamp
    });
    localStorage.setItem(TRANSACTION_LIST_KEY, JSON.stringify(transactionList));
    
    return true;
  } catch (error) {
    console.error('Failed to store transaction:', error);
    return false;
  }
}

/**
 * Retrieve a transaction from localStorage
 */
export function getTransaction(transactionId: string): any | null {
  try {
    const transactionKey = `transaction_${transactionId}`;
    const data = localStorage.getItem(transactionKey);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Failed to retrieve transaction:', error);
    return null;
  }
}

/**
 * Get list of all stored transactions
 */
export function getTransactionList(): StoredTransaction[] {
  try {
    const data = localStorage.getItem(TRANSACTION_LIST_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to get transaction list:', error);
    return [];
  }
}

/**
 * Clean up expired transactions from localStorage
 */
export function cleanupExpiredTransactions(): number {
  try {
    const transactionList = getTransactionList();
    const now = new Date();
    const expiryMs = TRANSACTION_EXPIRY_DAYS * 24 * 60 * 60 * 1000;
    
    let cleanedCount = 0;
    const remainingTransactions: StoredTransaction[] = [];
    
    transactionList.forEach(tx => {
      const txDate = new Date(tx.timestamp);
      const age = now.getTime() - txDate.getTime();
      
      if (age > expiryMs) {
        // Transaction expired, remove it
        try {
          localStorage.removeItem(tx.key);
          cleanedCount++;
        } catch (err) {
          console.warn('Failed to remove expired transaction:', tx.id);
        }
      } else {
        // Transaction still valid
        remainingTransactions.push(tx);
      }
    });
    
    // Update transaction list
    localStorage.setItem(TRANSACTION_LIST_KEY, JSON.stringify(remainingTransactions));
    
    return cleanedCount;
  } catch (error) {
    console.error('Failed to cleanup transactions:', error);
    return 0;
  }
}

/**
 * Get storage statistics
 */
export function getStorageStats(): {
  totalTransactions: number;
  oldestTransaction: string | null;
  newestTransaction: string | null;
  estimatedSize: number;
} {
  const transactionList = getTransactionList();
  
  let oldestTimestamp: string | null = null;
  let newestTimestamp: string | null = null;
  let estimatedSize = 0;
  
  transactionList.forEach(tx => {
    if (!oldestTimestamp || tx.timestamp < oldestTimestamp) {
      oldestTimestamp = tx.timestamp;
    }
    if (!newestTimestamp || tx.timestamp > newestTimestamp) {
      newestTimestamp = tx.timestamp;
    }
    
    // Estimate size (rough approximation)
    try {
      const data = localStorage.getItem(tx.key);
      if (data) {
        estimatedSize += data.length * 2; // UTF-16 encoding
      }
    } catch (err) {
      // Ignore
    }
  });
  
  return {
    totalTransactions: transactionList.length,
    oldestTransaction: oldestTimestamp,
    newestTransaction: newestTimestamp,
    estimatedSize // in bytes
  };
}

/**
 * Initialize transaction storage (run on app start)
 * Cleans up expired transactions automatically
 */
export function initializeTransactionStorage(): void {
  try {
    const cleaned = cleanupExpiredTransactions();
    if (cleaned > 0) {
      console.log(`Cleaned up ${cleaned} expired transactions`);
    }
    
    const stats = getStorageStats();
    console.log(`Transaction storage initialized: ${stats.totalTransactions} transactions, ~${Math.round(stats.estimatedSize / 1024)}KB`);
  } catch (error) {
    console.error('Failed to initialize transaction storage:', error);
  }
}

/**
 * Generate a shareable URL for a transaction
 */
export function getTransactionShareUrl(transactionId: string): string {
  const baseUrl = window.location.origin;
  return `${baseUrl}/receipt/${transactionId}`;
}

/**
 * Generate a shareable QR code value for a transaction
 */
export function getTransactionQRValue(transactionId: string): string {
  return getTransactionShareUrl(transactionId);
}
