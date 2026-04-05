import { useUser, useClerk, Show } from "@clerk/react";
import { Link, useLocation } from "wouter";
import { Sparkles, Menu, X, LogOut, User, LayoutDashboard, Palette, Wand2, Star, Settings } from "lucide-react";
import { useState } from "react";

const NAV_LINKS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/quiz", label: "Analyze", icon: Wand2 },
  { href: "/palettes", label: "Palettes", icon: Palette },
  { href: "/recommendations", label: "Style Tips", icon: Star },
];

export function Navbar() {
  const { user } = useUser();
  const { signOut } = useClerk();
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const isAdmin = (user?.publicMetadata?.role as string) === "admin";

  return (
    <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-purple-100 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/dashboard">
          <div className="flex items-center gap-2 cursor-pointer">
            <div className="w-8 h-8 rounded-lg gradient-pill flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-[#1A1A2E] text-lg">HueSense AI</span>
          </div>
        </Link>

        <Show when="signed-in">
          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map(link => (
              <Link key={link.href} href={link.href}>
                <button className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                  location.startsWith(link.href) ? "bg-pink-50 text-[#E91E8C]" : "text-gray-600 hover:text-[#E91E8C] hover:bg-pink-50"
                }`}>
                  <link.icon className="w-4 h-4" />
                  {link.label}
                </button>
              </Link>
            ))}
            {isAdmin && (
              <Link href="/admin">
                <button className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                  location === "/admin" ? "bg-pink-50 text-[#E91E8C]" : "text-gray-600 hover:text-[#E91E8C] hover:bg-pink-50"
                }`}>
                  <Settings className="w-4 h-4" />
                  Admin
                </button>
              </Link>
            )}
          </div>

          <div className="hidden md:flex items-center gap-3 relative">
            <button
              onClick={() => setDropdownOpen(d => !d)}
              onBlur={() => setTimeout(() => setDropdownOpen(false), 200)}
              className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-purple-50 transition-colors"
            >
              {user?.imageUrl ? (
                <img src={user.imageUrl} alt="" className="w-7 h-7 rounded-full" />
              ) : (
                <div className="w-7 h-7 rounded-full gradient-pill flex items-center justify-center text-white text-xs font-bold">
                  {user?.firstName?.[0] ?? "U"}
                </div>
              )}
              <span className="text-sm font-medium text-[#1A1A2E]">{user?.firstName ?? "User"}</span>
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-2xl shadow-lg border border-purple-100 py-2 z-50">
                <Link href="/profile">
                  <button className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-purple-50 transition-colors">
                    <User className="w-4 h-4" />
                    Profile
                  </button>
                </Link>
                <hr className="my-1 border-purple-100" />
                <button
                  onClick={() => signOut()}
                  className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </Show>

        <Show when="signed-out">
          <div className="flex items-center gap-3">
            <Link href="/sign-in">
              <button className="text-sm font-medium text-gray-600 hover:text-[#E91E8C] px-3 py-2 transition-colors">
                Sign In
              </button>
            </Link>
            <Link href="/sign-up">
              <button className="gradient-cta text-white text-sm font-semibold px-4 py-2 rounded-full">
                Get Started
              </button>
            </Link>
          </div>
        </Show>

        <Show when="signed-in">
          <button
            onClick={() => setMobileOpen(o => !o)}
            className="md:hidden p-2 rounded-xl hover:bg-purple-50"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </Show>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-purple-100 bg-white px-4 py-3 space-y-1">
          {NAV_LINKS.map(link => (
            <Link key={link.href} href={link.href}>
              <button
                onClick={() => setMobileOpen(false)}
                className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-700 hover:bg-pink-50 hover:text-[#E91E8C] transition-colors text-left"
              >
                <link.icon className="w-4 h-4" />
                {link.label}
              </button>
            </Link>
          ))}
          <hr className="border-purple-100 my-2" />
          <button
            onClick={() => { signOut(); setMobileOpen(false); }}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-colors text-left"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      )}
    </nav>
  );
}
