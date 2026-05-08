import React from "react";

const BarcodeScanner = () => {
  return (
    <div className="flex items-center justify-center p-10 text-center">
      <div>
        <h2 className="text-xl font-semibold mb-2">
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