import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  Camera, 
  History, 
  Palette as PaletteIcon, 
  Sparkles,
  UserCircle,
  ShieldAlert
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const navItems = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Analyze Color",
    href: "/analyze",
    icon: Camera,
  },
  {
    title: "My Analyses",
    href: "/analyses",
    icon: History,
  },
  {
    title: "Saved Palettes",
    href: "/palettes",
    icon: PaletteIcon,
  },
  {
    title: "Style Recommendations",
    href: "/recommendations",
    icon: Sparkles,
  },
  {
    title: "Profile",
    href: "/profile",
    icon: UserCircle,
  },
];

export function Sidebar({ className, onClick }: { className?: string; onClick?: () => void }) {
  const [location] = useLocation();
  const { isAdmin } = useAuth();

  return (
    <div className={cn("pb-12 w-full", className)}>
      <div className="space-y-4 py-4">
        <div className="px-3 py-2">
          <h2 className="mb-2 px-4 text-xs font-semibold tracking-tight text-muted-foreground uppercase">
            Consultation
          </h2>
          <div className="space-y-1">
            {navItems.map((item) => (
              <Button
                key={item.href}
                variant={location === item.href || location.startsWith(item.href + '/') ? "secondary" : "ghost"}
                className={cn(
                  "w-full justify-start font-medium",
                  location === item.href || location.startsWith(item.href + '/') 
                    ? "bg-secondary text-secondary-foreground" 
                    : "text-foreground hover:bg-muted hover:text-foreground"
                )}
                asChild
                onClick={onClick}
              >
                <Link href={item.href}>
                  <item.icon className="mr-2 h-4 w-4" />
                  {item.title}
                </Link>
              </Button>
            ))}
          </div>
        </div>
        
        {isAdmin && (
          <div className="px-3 py-2">
            <h2 className="mb-2 px-4 text-xs font-semibold tracking-tight text-muted-foreground uppercase">
              Administration
            </h2>
            <div className="space-y-1">
              <Button
                variant={location.startsWith("/admin") ? "secondary" : "ghost"}
                className={cn(
                  "w-full justify-start font-medium",
                  location.startsWith("/admin") 
                    ? "bg-secondary text-secondary-foreground" 
                    : "text-foreground hover:bg-muted hover:text-foreground"
                )}
                asChild
                onClick={onClick}
              >
                <Link href="/admin">
                  <ShieldAlert className="mr-2 h-4 w-4" />
                  Admin Dashboard
                </Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Need to import Button inside the file but since it's a simple wrapper we can just import it at top
import { Button } from "@/components/ui/button";