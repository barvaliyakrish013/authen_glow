import { ReactNode } from "react";
import BottomNav from "./BottomNav";

interface Props {
  children: ReactNode;
  hideNav?: boolean;
}

const MobileShell = ({ children, hideNav }: Props) => {
  return (
    <div className="min-h-screen bg-background flex justify-center">
      <div className="w-full max-w-[440px] min-h-screen relative bg-background pb-24">
        {children}
        {!hideNav && <BottomNav />}
      </div>
    </div>
  );
};

export default MobileShell;
