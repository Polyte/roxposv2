import React from 'react';
import QRCode from 'react-qr-code';

interface QRCodeDisplayProps {
  value: string;
  size?: number;
  title?: string;
  description?: string;
  className?: string;
}

export function QRCodeDisplay({ 
  value, 
  size = 128, 
  title = "Scan QR Code",
  description = "Scan to view receipt details",
  className = ""
}: QRCodeDisplayProps) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
      <div className="bg-white p-4 rounded-xl shadow-lg border-2 border-blue-500/20">
        <QRCode
          value={value}
          size={size}
          level="M"
          fgColor="#1e40af"
          bgColor="#ffffff"
          className="rounded-lg"
        />
      </div>
      {(title || description) && (
        <div className="text-center space-y-1">
          {title && (
            <p className="font-semibold text-sm text-gray-700">{title}</p>
          )}
          {description && (
            <p className="text-xs text-gray-500">{description}</p>
          )}
        </div>
      )}
    </div>
  );
}
