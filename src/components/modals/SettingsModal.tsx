"use client";

import { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useTheme } from "next-themes";
import { switchThemeAnimated } from "@/lib/theme-transition";
import { 
  X, 
  Settings, 
  Monitor, 
  Palette, 
  Shield,
  CheckCircle2, 
  AlertCircle
} from "lucide-react";
import { cn } from "@/lib/utils";
import gsap from "gsap";

// Settings Sub-components
import { SettingsSidebar } from "./settings/SettingsSidebar";
import { GeneralTab } from "./settings/GeneralTab";
import { AppearanceTab } from "./settings/AppearanceTab";
import { DevicesTab } from "./settings/DevicesTab";
import { SecurityTab } from "./settings/SecurityTab";
import { SemiCircle, FlowerShape } from "../ui/DecorativeShapes";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Device {
  id: string;
  name: string;
  type: 'desktop' | 'mobile';
  location: string;
  lastActive: string;
  isCurrent: boolean;
  browser: string;
}

export const SettingsModal = ({ isOpen, onClose }: SettingsModalProps) => {
  const { data: session } = useSession();
  const { theme, setTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<'general' | 'appearance' | 'devices' | 'security'>('general');
  const [devices, setDevices] = useState<Device[]>([
    {
      id: '1',
      name: 'Chrome on macOS',
      type: 'desktop',
      location: 'Dhaka, Bangladesh',
      lastActive: 'Active now',
      isCurrent: true,
      browser: 'Chrome 122.0.0'
    },
    {
      id: '2',
      name: 'Safari on iPhone 15 Pro',
      type: 'mobile',
      location: 'Dhaka, Bangladesh',
      lastActive: '2 hours ago',
      isCurrent: false,
      browser: 'Mobile Safari'
    },
    {
      id: '3',
      name: 'Edge on Windows 11',
      type: 'desktop',
      location: 'Sylhet, Bangladesh',
      lastActive: 'Yesterday at 4:30 PM',
      isCurrent: false,
      browser: 'Edge 121.0.0'
    }
  ]);
  
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  
  const overlayRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
      
      gsap.set([overlayRef.current, contentRef.current], { opacity: 0 });
      gsap.set(contentRef.current, { scale: 0.95, y: 20 });
      
      const tl = gsap.timeline();
      tl.to(overlayRef.current, { opacity: 1, duration: 0.3, ease: "power2.out" })
        .to(contentRef.current, { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: "back.out(1.7)" }, "-=0.1");
      
      gsap.fromTo(".settings-tab", 
        { opacity: 0, x: -20 }, 
        { opacity: 1, x: 0, duration: 0.4, stagger: 0.1, ease: "power2.out", delay: 0.2 }
      );
        
    } else {
      setStatus(null);
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    }

    return () => {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const removeDevice = (id: string) => {
    if (devices.find(d => d.id === id)?.isCurrent) return;
    
    gsap.to(`.device-item-${id}`, {
      opacity: 0,
      x: 50,
      duration: 0.4,
      onComplete: () => {
        setDevices(prev => prev.filter(device => device.id !== id));
        setStatus({ type: 'success', message: 'Device session removed successfully' });
        setTimeout(() => setStatus(null), 3000);
      }
    });
  };

  const handleThemeChange = (newTheme: string) => {
    switchThemeAnimated(setTheme, newTheme);
    setStatus({ type: 'success', message: `Theme changed to ${newTheme}` });
    setTimeout(() => setStatus(null), 2000);
  };

  if (!isOpen) return null;

  const sidebarTabs = [
    { id: 'general', label: 'General', icon: Settings },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'devices', label: 'Devices', icon: Monitor },
    { id: 'security', label: 'Privacy & Security', icon: Shield },
  ] as const;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 lg:p-8 overflow-hidden pointer-events-none">
      <div 
        ref={overlayRef}
        className="absolute inset-0 bg-background/60 transition-opacity duration-500 pointer-events-auto"
        onClick={onClose}
      />

      <div 
        ref={contentRef}

        className="relative w-full max-w-5xl bg-card border border-border/50 rounded-[2.5rem] shadow-[0_0_50px_-12px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col md:flex-row h-full max-h-[90vh] bg-gradient-card pointer-events-auto"
      >
        <SemiCircle className="absolute top-0 right-0 w-64 h-64 -mr-24 -mt-24 opacity-20" />
        <FlowerShape className="absolute top-1/2 -translate-y-1/2 -left-40 w-80 h-80 opacity-20" />
        
        <SettingsSidebar
          tabs={sidebarTabs}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          session={session}
          onClose={onClose}
        />

        <div className="flex-1 p-8 md:p-12 overflow-y-auto custom-scrollbar relative z-10 bg-background">
          <button 
            onClick={onClose}
            className="absolute top-8 right-8 p-2.5 rounded-2xl hover:bg-muted transition-colors text-muted-foreground z-20"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="max-w-2xl mx-auto">
            {status && (
              <div className={cn(
                "mb-8 p-6 rounded-3xl flex items-center gap-4 animate-in fade-in slide-in-from-top-4 duration-500 shadow-lg border relative z-20",
                status.type === 'success' ? "bg-green-500/10 text-green-600 border-green-500/20" : "bg-red-500/10 text-red-600 border-red-500/20"
              )}>
                <div className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                  status.type === 'success' ? "bg-green-500/20" : "bg-red-500/20"
                )}>
                  {status.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                </div>
                <p className="font-bold">{status.message}</p>
              </div>
            )}

            {activeTab === 'general' && <GeneralTab />}
            {activeTab === 'appearance' && (
              <AppearanceTab theme={theme} onThemeChange={handleThemeChange} />
            )}
            {activeTab === 'devices' && (
              <DevicesTab devices={devices} onRemoveDevice={removeDevice} />
            )}
            {activeTab === 'security' && <SecurityTab />}
          </div>
        </div>
      </div>
    </div>
  );
};
