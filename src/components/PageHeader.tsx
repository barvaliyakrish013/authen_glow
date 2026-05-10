import { ChevronLeft, Share2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface Props {
  title?: string;
  showShare?: boolean;
  transparent?: boolean;
}

const PageHeader = ({ title, showShare, transparent }: Props) => {
  const navigate = useNavigate();
  return (
    <header className={`sticky top-0 z-30 flex items-center justify-between px-4 h-14 ${transparent ? "bg-transparent" : "bg-background/85 backdrop-blur-xl border-b border-border/50"}`}>
      <button
        onClick={() => navigate(-1)}
        className="w-10 h-10 rounded-full bg-card shadow-soft flex items-center justify-center"
        aria-label="Back"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      {title && <h1 className="select-none pointer-events-none text-[17px] font-normal tracking-[0.04em] text-[#1A1A2E] [font-family:var(--font-ui)]">{title}</h1>}
      {showShare ? (
        <button className="w-10 h-10 rounded-full bg-card shadow-soft flex items-center justify-center" aria-label="Share">
          <Share2 className="w-4 h-4" />
        </button>
      ) : <div className="w-10" />}
    </header>
  );
};

export default PageHeader;
