"use client";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  Home,
  BookOpen,
  PenTool,
  Mic,
  User,
  Menu,
  X,
  Clock,
  Package,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { icon: Home, label: "Home", href: "/" },
    { icon: Clock, label: "Mock Tests", href: "/mock-tests" },
    { icon: BookOpen, label: "Materials", href: "/materials" },
    { icon: PenTool, label: "Writing Review", href: "/writing" },
    { icon: Mic, label: "Speaking Practice", href: "/speaking" },
    { icon: BookOpen, label: "Vocabulary", href: "/vocabulary" },
  ];

  const pathname = usePathname();

  return (
    <>
      {/* Desktop Navigation */}
      <nav className="hidden lg:block fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b ">
        <div className="container mx-auto w-full">
          <div
            className="flex justify-between
           py-3 items-center">
            {/* Logo */}
            <div className="flex items-center">
              <div className=" rounded-xl flex items-left justify-left">
                <Image
                  src="/assets/logo.png"
                  alt="Logo"
                  width={40}
                  height={40}
                />
              </div>
            </div>

            {/* Navigation Links */}
            <div className="flex items-center gap-1">
              {navItems.map((item) => {
                // active if exact or pathname starts with item.href (excluding just '/') for nested pages
                const isExact = pathname === item.href;
                const isNested =
                  item.href !== "/" && pathname.startsWith(item.href + "/");
                const isActive = isExact || isNested;
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}>
                    <Button
                      variant="ghost"
                      size="sm"
                      className={cn(
                        "gap-2 transition relative",
                        isActive
                          ? "text-foreground font-semibold after:absolute after:-bottom-2 after:left-3 after:right-3 after:h-0.5 after:rounded-full after:bg-gradient-to-r after:from-blue-500 after:to-purple-500"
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
              <Badge className="bg-blue-100 text-blue-700">
                <Package />
                Free Plan
              </Badge>
              <Button
                variant="outline"
                className="bg-gradient-primary hover:bg-gradient-primary-hover hover:text-white text-white cursor-pointer transition-all duration-300 ease-in-out">
                <User className="h-4 w-4" />
                Sign In
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Tablet Navigation */}
      <nav className="hidden md:block lg:hidden fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b">
        <div className="container mx-auto px-4">
          <div className="flex justify-between py-3 items-center">
            {/* Logo */}
            <div className="flex items-center">
              <Image src="/assets/logo.png" alt="Logo" width={36} height={36} />
            </div>

            {/* Compact Navigation Links */}
            <div className="flex items-center gap-1">
              {navItems.slice(0, 4).map((item) => {
                const isExact = pathname === item.href;
                const isNested =
                  item.href !== "/" && pathname.startsWith(item.href + "/");
                const isActive = isExact || isNested;
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}>
                    <Button
                      variant="ghost"
                      size="sm"
                      className={cn(
                        "gap-1 transition relative px-2",
                        isActive
                          ? "text-foreground font-semibold after:absolute after:-bottom-2 after:left-2 after:right-2 after:h-0.5 after:rounded-full after:bg-gradient-to-r after:from-blue-500 after:to-purple-500"
                          : "text-muted-foreground hover:text-foreground hover:bg-accent/40"
                      )}>
                      <item.icon className="h-4 w-4" />
                      <span className="hidden sm:inline">{item.label}</span>
                    </Button>
                  </Link>
                );
              })}
            </div>

            {/* User Actions */}
            <div className="flex items-center gap-2">
              <Badge className="bg-blue-100 text-blue-700 text-xs">
                <Package className="h-3 w-3" />
                Free
              </Badge>
              <Button
                variant="outline"
                size="sm"
                className="bg-gradient-primary hover:bg-gradient-primary-hover text-white cursor-pointer transition-all duration-300 ease-in-out">
                <User className="h-3 w-3" />
                <span className="hidden sm:inline ml-1">Sign In</span>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Navigation */}
      <nav className="md:hidden fixed top-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-lg border-b border-border">
        <div className="flex items-center justify-between h-16 px-4">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <Image src="/assets/logo.png" alt="Logo" width={32} height={32} />
            <div className="font-bold text-sm">IELTS Master</div>
          </div>

          {/* Mobile Menu Button */}
          <Button variant="ghost" size="sm" onClick={() => setIsOpen(!isOpen)}>
            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="absolute top-16 left-0 right-0 bg-background/95 backdrop-blur-lg border-b border-border shadow-lg">
            <div className="p-4 space-y-2 max-h-[calc(100vh-4rem)] overflow-y-auto">
              {navItems.map((item) => {
                const isExact = pathname === item.href;
                const isNested =
                  item.href !== "/" && pathname.startsWith(item.href + "/");
                const isActive = isExact || isNested;
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}>
                    <Button
                      variant="ghost"
                      className={cn(
                        "w-full justify-start gap-3 transition py-3 h-auto",
                        isActive
                          ? "text-foreground font-semibold bg-accent/40"
                          : "text-muted-foreground hover:text-foreground hover:bg-accent/40"
                      )}
                      onClick={() => setIsOpen(false)}>
                      <item.icon className="h-5 w-5" />
                      <span className="text-base">{item.label}</span>
                    </Button>
                  </Link>
                );
              })}

              <div className="pt-4 border-t border-border space-y-3">
                <Button
                  variant="outline"
                  className="w-full bg-gradient-primary hover:bg-gradient-primary-hover text-white border-0 py-3 h-auto">
                  <User className="h-4 w-4 mr-2" />
                  <span className="text-base">Sign In</span>
                </Button>
                <Button className="w-full bg-gradient-success hover:bg-gradient-primary-hover text-white py-3 h-auto">
                  <span className="text-base">Upgrade to Premium</span>
                </Button>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Spacer for fixed navigation */}
      <div className="h-16"></div>
    </>
  );
};

export default Navbar;
