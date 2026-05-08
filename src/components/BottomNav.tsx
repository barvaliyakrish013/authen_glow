import { Home, Search, ScanLine, Users, User } from "lucide-react";
import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";

const items = [
  { to: "/", icon: Home, label: "Home" },
  { to: "/search", icon: Search, label: "Search" },
  { to: "/verify", icon: ScanLine, label: "Verify", primary: true },
  { to: "/community", icon: Users, label: "Community" },
  { to: "/profile", icon: User, label: "Profile" },
];

const BottomNav = () => {
  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[440px] z-50">
      <div className="mx-3 mb-3 rounded-3xl bg-card/95 backdrop-blur-xl shadow-card border border-border/60 px-2 py-2 flex items-center justify-around">
        {items.map(({ to, icon: Icon, label, primary }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              cn(
                "flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-2xl transition-all",
                primary && "relative -mt-7",
                !primary && isActive && "text-primary",
                !primary && !isActive && "text-muted-foreground"
              )
            }
          >
            {({ isActive }) =>
              primary ? (
                <span className="w-14 h-14 rounded-full bg-berry shadow-glow flex items-center justify-center text-primary-foreground border-4 border-background">
                  <Icon className="w-6 h-6" strokeWidth={2.2} />
                </span>
              ) : (
                <>
                  <Icon className="w-5 h-5" strokeWidth={isActive ? 2.4 : 1.8} />
                  <span className="text-[10px] font-medium">{label}</span>
                </>
              )
            }
          </NavLink>
        ))}
      </div>
    </nav>
  );
};

export default BottomNav;
