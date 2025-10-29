import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Button } from './ui/button';
import { ReceiptIcon } from 'lucide-react';
import { ReceiptViewer } from './ReceiptViewer';

interface ReceiptViewerDialogProps {
  transactionId?: string;
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function ReceiptViewerDialog({ 
  transactionId, 
  trigger,
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange
}: ReceiptViewerDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;
  const setOpen = isControlled ? controlledOnOpenChange || (() => {}) : setInternalOpen;

  const defaultTrigger = (
    <Button variant="outline" size="sm" className="gap-2">
      <ReceiptIcon className="w-4 h-4" />
      View Receipt
    </Button>
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || defaultTrigger}
      </DialogTrigger>
      <DialogContent className="max-w-lg w-[95vw] max-h-[85vh] overflow-y-auto p-3 sm:p-6">
        <DialogHeader className="space-y-1 pb-2">
          <DialogTitle className="flex items-center gap-2 text-lg sm:text-xl">
            <ReceiptIcon className="w-4 h-4 sm:w-5 sm:h-5" />
            Receipt
          </DialogTitle>
          <DialogDescription className="text-xs sm:text-sm">
            View and print receipt details
          </DialogDescription>
        </DialogHeader>
        <ReceiptViewer 
          transactionId={transactionId} 
          onClose={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
