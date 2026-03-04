"use client";
import { useState, useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  Home,
  BookOpen,
  User,
  Menu,
  X,
  Clock,
  Package,
  NotebookPen,
  LogOut,
  Settings,
  ShieldCheck,
  Calendar,
  Zap,
  Coins
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { AuthModal } from "./modals/AuthModal";
import { ProfileModal } from "./modals/ProfileModal";
import { SettingsModal } from "./modals/SettingsModal";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

import { useSession, signOut } from "next-auth/react";
import { ThemeToggle } from "./ThemeToggle";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const { data: session } = useSession();
  const [dbUser, setDbUser] = useState<any>(null);
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl");

  useEffect(() => {
    const fetchUserData = async () => {
      if (session?.user?.email) {
        try {
          const response = await fetch('/api/user/profile');
          if (response.ok) {
            const data = await response.json();
            setDbUser(data);
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
        }
      }
    };
    fetchUserData();
  }, [session]);

  const user = dbUser || session?.user;

  const openAuth = (mode: "login" | "signup") => {
    setAuthMode(mode);
    setIsAuthModalOpen(true);
  };

  useEffect(() => {
    if (session?.user && !session.user.role) {
      setAuthMode("signup");
      setIsAuthModalOpen(true);
    }
  }, [session]);

  useEffect(() => {
    if (callbackUrl && !session) {
      setAuthMode("login");
      setIsAuthModalOpen(true);
    }
  }, [callbackUrl, session]);

  const handleLogout = () => {
    signOut();
  };

  const navItems = [
    { icon: Home, label: "Home", href: "/" },
    { icon: Clock, label: "Mock Tests", href: "/mock-tests" },
    { icon: BookOpen, label: "Materials", href: "/materials" },
    { icon: NotebookPen, label: "Practice", href: "/practice" },
    { icon: BookOpen, label: "Vocabulary", href: "/vocabulary" },
  ];

  const pathname = usePathname();

  const handleUpgradeClick = (e: React.MouseEvent) => {
    if (pathname === "/") {
      e.preventDefault();
      const pricingSection = document.getElementById("pricing");
      if (pricingSection) {
        pricingSection.scrollIntoView({ behavior: "smooth" });
      }
      setIsOpen(false);
    }
  };

  return (
    <>
      {/* Desktop Navigation */}
      <nav className="hidden lg:block fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b ">
        <div className="container mx-auto w-full px-6">
          <div className="flex justify-between py-3 items-center">
            {/* Logo */}
            <div className="flex items-center">
              <Link href="/" className="flex items-center gap-2">
                <Image 
                  src="/assets/logo.png" 
                  alt="Logo" 
                  width={40} 
                  height={40} 
                  priority 
                  style={{ width: 'auto', height: 'auto' }}
                />
              </Link>
            </div>

            {/* Navigation Links */}
            <div className="flex items-center gap-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href + "/"));
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}>
                    <Button
                      variant="ghost"
                      size="sm"
                      className={cn(
                        "gap-2 transition relative h-10 px-4 rounded-xl",
                        isActive
                          ? "text-primary font-bold bg-primary/10"
                          : "text-muted-foreground hover:text-foreground hover:bg-accent/40"
                      )}>
                      <item.icon className="h-4 w-4" />
                      {item.label}
                    </Button>
                  </Link>
                );
              })}
            </div>

            {/* User Actions */}
            <div className="flex items-center gap-3">
              {user && (
                <div className="relative group">
                  <Badge className="bg-primary/[0.08] dark:bg-primary/15 text-primary border border-primary/20 px-3 py-1.5 font-bold flex gap-1.5 items-center cursor-default hover:bg-primary/15 transition-colors duration-200 shadow-sm">
                    <Package className="h-3.5 w-3.5 stroke-[2.5px] text-primary" />
                    <span className="text-primary tracking-tight font-black">{user.plan?.toLowerCase() === "premium" ? "Pro" : "Free"}</span>
                    <span className="w-px h-3 bg-primary/20 mx-1" />
                    <span className="text-primary font-black">{user.credits ?? (user.plan?.toLowerCase() === "premium" ? 50 : 5)} Credits</span>
                  </Badge>

                  {/* Hover Card */}
                  <div className="absolute top-full right-0 w-64 pt-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-[60]">
                    <div className="bg-card rounded-2xl shadow-2xl border border-border p-4 translate-y-2 group-hover:translate-y-0 transition-all duration-300 space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
                            <Zap className="h-4 w-4 text-blue-600" />
                          </div>
                          <div>
                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-wider">Available Credits</p>
                            <p className="text-sm font-bold text-foreground">{user.credits ?? (user.plan?.toLowerCase() === "premium" ? 50 : 5)} Credits</p>
                          </div>
                        </div>
                        <Badge variant="outline" className="text-[10px] uppercase tracking-wider bg-muted text-muted-foreground border-border">
                          {user.plan?.toLowerCase() === "premium" ? "Pro" : "Free"}
                        </Badge>
                      </div>

                      <div className="flex items-center gap-2 px-1">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <div>
                            <p className="text-[11px] text-muted-foreground font-black uppercase tracking-tight">Next Renewal</p>
                            <p className="text-xs font-medium text-foreground">
                            {user.renewalDate
                              ? new Date(user.renewalDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
                              : "N/A"}
                          </p>
                        </div>
                      </div>

                      <div className="pt-2">
                        <Link
                          href="/#pricing"
                          className="block w-full"
                          onClick={handleUpgradeClick}
                        >
                          <Button className="w-full bg-gradient-primary hover:opacity-90 text-white border-none rounded-xl h-9 text-xs font-bold gap-2">
                            <Coins className="h-3.5 w-3.5" />
                            Upgrade to Pro
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              <ThemeToggle />
              <UserMenu 
                user={user} 
                openAuth={openAuth} 
                setIsProfileModalOpen={setIsProfileModalOpen} 
                setIsSettingsModalOpen={setIsSettingsModalOpen} 
                handleLogout={handleLogout}
              />
            </div>
          </div>
        </div>
      </nav>

      {/* Tablet & Mobile Navigation Simplified for readability */}
      <nav className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-lg border-b border-border h-16">
        <div className="flex items-center justify-between h-full px-4">
          <Link href="/" className="flex items-center gap-2">
            <Image 
              src="/assets/logo.png" 
              alt="Logo" 
              width={32} 
              height={32} 
              priority
              style={{ width: 'auto', height: 'auto' }}
            />
            <div className="font-bold text-sm tracking-tight">IELTS Wallet</div>
          </Link>
          <div className="flex items-center gap-2">
            {!user && (
              <Button 
                size="sm" 
                onClick={() => openAuth("login")}
                className="bg-gradient-primary text-white border-none rounded-xl"
              >
                Sign In
              </Button>
            )}
            <ThemeToggle />
            <Button variant="ghost" size="sm" onClick={() => setIsOpen(!isOpen)} className="rounded-xl">
              {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="absolute top-16 left-0 right-0 bg-background backdrop-blur-xl border-b border-border shadow-2xl h-[calc(100vh-4rem)] overflow-y-auto animae-in fade-in slide-in-from-top-4 duration-300">
            <div className="p-4 space-y-2">
              <div className="pb-4 mb-4 border-b">
                <UserMenu 
                  isMobile 
                  user={user} 
                  openAuth={openAuth} 
                  setIsProfileModalOpen={setIsProfileModalOpen} 
                  setIsSettingsModalOpen={setIsSettingsModalOpen} 
                  handleLogout={handleLogout}
                />
                {user && (
                  <div className="mt-4 px-2">
                    <div className="flex items-center justify-between p-3 bg-primary/5 rounded-2xl border border-primary/10">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 shadow-sm flex items-center justify-center border border-primary/20">
                          <Package className="h-5 w-5 text-primary stroke-[2.5px]" />
                        </div>
                        <div>
                          <p className="text-xs font-black text-primary/60 dark:text-primary/70 uppercase tracking-tighter">{user.plan?.toLowerCase() === "premium" ? "Pro" : "Free"}</p>
                          <p className="text-base font-black text-primary">{user.credits ?? (user.plan?.toLowerCase() === "premium" ? 50 : 5)} Credits</p>
                        </div>
                      </div>
                      <Link 
                        href="/#pricing" 
                        onClick={(e) => {
                          handleUpgradeClick(e);
                          setIsOpen(false);
                        }}
                      >
                        <Button size="sm" className="bg-gradient-primary text-white border-none rounded-xl h-8 text-[10px] font-bold">
                          Upgrade
                        </Button>
                      </Link>
                    </div>
                  </div>
                )}
              </div>
              {navItems.map((item) => {
                const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href + "/"));
                return (
                  <Link key={item.label} href={item.href} onClick={() => setIsOpen(false)}>
                    <Button
                      variant="ghost"
                      className={cn(
                        "w-full justify-start gap-4 transition py-4 h-auto rounded-2xl text-base mb-1",
                        isActive ? "text-primary font-bold bg-primary/10" : "text-muted-foreground"
                      )}
                    >
                      <item.icon className="h-5 w-5" />
                      {item.label}
                    </Button>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </nav>

      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
        initialMode={authMode}
      />

      <ProfileModal 
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
      />

      <SettingsModal 
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
      />

      <div className="h-16"></div>
    </>
  );
};

const UserMenu = ({ 
  isMobile = false, 
  user, 
  openAuth, 
  setIsProfileModalOpen, 
  setIsSettingsModalOpen, 
  handleLogout 
}: { 
  isMobile?: boolean; 
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  user: any;
  openAuth: (mode: "login" | "signup") => void;
  setIsProfileModalOpen: (open: boolean) => void;
  setIsSettingsModalOpen: (open: boolean) => void;
  handleLogout: () => void;
}) => (
  <div className={cn("flex items-center", isMobile ? "flex-col w-full gap-3" : "gap-3")}>
    {!user ? (
      <Button
        onClick={() => openAuth("login")}
        variant="outline"
        className={cn(
          "bg-gradient-primary hover:opacity-90 text-white cursor-pointer transition-all duration-300 ease-in-out border-none",
          isMobile ? "w-full py-6 h-auto text-base" : ""
        )}>
        <User className="h-4 w-4" />
        Sign In
      </Button>
    ) : (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button 
            variant="ghost" 
            className={cn(
              "p-0 w-10 h-10 hover:bg-accent/40 rounded-full flex items-center justify-center",
              isMobile ? "w-12 h-12" : ""
            )}
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-xs shadow-sm ring-2 ring-primary/20 ring-offset-2 ring-offset-background overflow-hidden border-none outline-none">
              {user.image ? (
                <Image src={user.image} alt="User" width={32} height={32} unoptimized className="w-full h-full object-cover" />
              ) : (
                user.email?.[0]?.toUpperCase() || "U"
              )}
            </div>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" sideOffset={8} className="w-56 p-2 rounded-2xl shadow-xl border-border bg-card">
          <div className="px-2 py-3">
            <p className="text-xs font-bold text-muted-foreground/60 uppercase tracking-wider mb-1">Signed in as</p>
            <p className="text-sm font-bold text-foreground truncate">{user.name || user.email || "User"}</p>
          </div>
          <DropdownMenuSeparator className="bg-border/50" />
          <DropdownMenuItem 
            onClick={() => setIsProfileModalOpen(true)}
            className="rounded-xl py-2.5 cursor-pointer font-medium focus:bg-primary/10 focus:text-primary"
          >
            <User className="mr-2 h-4 w-4" />
            <span>Profile</span>
          </DropdownMenuItem>
          <DropdownMenuItem className="rounded-xl py-2.5 cursor-pointer font-medium focus:bg-primary/10 focus:text-primary">
            <ShieldCheck className="mr-2 h-4 w-4" />
            <span>My Progress</span>
          </DropdownMenuItem>
          <DropdownMenuItem 
            onClick={() => setIsSettingsModalOpen(true)}
            className="rounded-xl py-2.5 cursor-pointer font-medium focus:bg-blue-50 focus:text-blue-700"
          >
            <Settings className="mr-2 h-4 w-4" />
            <span>Settings</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator className="bg-border/50" />
          <DropdownMenuItem 
            onClick={handleLogout}
            className="rounded-xl py-2.5 cursor-pointer font-medium focus:bg-red-50 focus:text-red-600 text-red-500"
          >
            <LogOut className="mr-2 h-4 w-4" />
            <span>Sign Out</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    )}
  </div>
);

export default Navbar;
