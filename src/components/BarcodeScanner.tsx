import React from "react";

const BarcodeScanner = () => {
  return (
    <div className="flex items-center justify-center p-10 text-center">
      <div>
        <h2 className="mb-2 text-[18px] font-light tracking-[0.02em] text-[#7A7A8C] [font-family:var(--font-display)]">
          Scanner Temporarily Disabled
        </h2>
        <p className="text-muted-foreground">
          Barcode scanner is being upgraded.
        </p>
      </div>
    </div>
  );
};

export default BarcodeScanner;