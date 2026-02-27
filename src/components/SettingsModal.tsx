"use client";

import { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useTheme } from "next-themes";
import { 
  X, 
  Settings, 
  Monitor, 
  Smartphone, 
  Palette, 
  Moon, 
  Sun, 
  Laptop,
  CheckCircle2, 
  AlertCircle,
  Bell,
  Shield,
  LogOut,
  Trash2,
  Lock,
  Globe,
  CircleDot
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import gsap from "gsap";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ExtendedUser {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  createdAt?: string | Date;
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

const SemiCircle = () => (
  <svg className="absolute top-0 right-0 w-64 h-64 opacity-10 -mr-24 -mt-24 pointer-events-none text-primary" viewBox="0 0 200 200" fill="none">
    <circle cx="200" cy="0" r="100" fill="currentColor" />
    <circle cx="200" cy="0" r="140" stroke="currentColor" strokeWidth="2" strokeDasharray="12 12" />
  </svg>
);

const FlowerShape = () => (
  <svg className="absolute bottom-0 left-0 w-80 h-80 opacity-10 -ml-32 -mb-32 pointer-events-none text-purple-500" viewBox="0 0 200 200" fill="none">
    {[0, 30, 60, 90, 120, 150].map((rotate, i) => (
      <path 
        key={i}
        fill="currentColor" 
        d="M100 0C105.523 0 110 44.7715 110 100C110 155.228 105.523 200 100 200C94.4772 200 90 155.228 90 100C90 44.7715 94.4772 0 100 0Z" 
        transform={`rotate(${rotate} 100 100)`} 
      />
    ))}
  </svg>
);

export const SettingsModal = ({ isOpen, onClose }: SettingsModalProps) => {
  const { data: session } = useSession();
  const { theme, setTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<'general' | 'devices' | 'appearance' | 'security'>('general');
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
  const sidebarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      // Block body scroll
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
      
      // Initial state for animations
      gsap.set([overlayRef.current, contentRef.current], { opacity: 0 });
      gsap.set(contentRef.current, { scale: 0.95, y: 20 });
      
      const tl = gsap.timeline();
      tl.to(overlayRef.current, { opacity: 1, duration: 0.3, ease: "power2.out" })
        .to(contentRef.current, { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: "back.out(1.7)" }, "-=0.1");
      
      // Staggered entry for sidebar chips
      gsap.fromTo(".settings-tab", 
        { opacity: 0, x: -20 }, 
        { opacity: 1, x: 0, duration: 0.4, stagger: 0.1, ease: "power2.out", delay: 0.2 }
      );
        
    } else {
      setStatus(null);
      // Restore body scroll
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
    setTheme(newTheme);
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
      {/* Overlay */}
      <div 
        ref={overlayRef}
        className="absolute inset-0 bg-background/40 backdrop-blur-xl transition-opacity duration-500 pointer-events-auto"
        onClick={onClose}
      />

      {/* Content */}
      <div 
        ref={contentRef}
        data-lenis-prevent
        className="relative w-full max-w-5xl bg-card border border-border/50 rounded-[2.5rem] shadow-[0_0_50px_-12px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col md:flex-row h-full max-h-[90vh] bg-gradient-card pointer-events-auto"
      >
        <SemiCircle />
        <FlowerShape />
        
        {/* Left Sidebar - Navigation */}
        <div 
          ref={sidebarRef}
          className="w-full md:w-80 bg-muted/30 border-r border-border/50 p-8 flex flex-col gap-8 relative z-10"
        >
          <div className="space-y-2">
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-4">
              <Settings className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-black text-foreground tracking-tight">Settings</h3>
            <p className="text-sm text-muted-foreground font-medium">Configure your experience</p>
          </div>

          <nav className="flex flex-col gap-2">
            {sidebarTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "settings-tab flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all duration-300 font-bold text-sm",
                  activeTab === tab.id 
                    ? "bg-primary text-white shadow-lg shadow-primary/20 scale-[1.02]" 
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <tab.icon className={cn("w-4 h-4", activeTab === tab.id ? "text-white" : "text-primary/60")} />
                {tab.label}
              </button>
            ))}
          </nav>

          <div className="mt-auto space-y-4 pt-8 border-t border-border/50 w-full">
            <div className="bg-background/50 rounded-2xl p-4 border border-border/40 backdrop-blur-md">
              <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mb-2">Member Since</p>
              <div className="flex items-center gap-2">
                <CircleDot className="w-3 h-3 text-green-500" />
                <p className="text-xs font-bold">{(session?.user as ExtendedUser)?.createdAt ? new Date((session?.user as ExtendedUser).createdAt!).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'March 2024'}</p>
              </div>
            </div>
            
            <Button 
               variant="outline" 
               className="w-full rounded-2xl h-12 border-border/50 hover:bg-background shadow-sm font-bold text-sm bg-background/50 backdrop-blur-sm"
               onClick={onClose}
            >
              Back to App
            </Button>
          </div>
        </div>

        {/* Right Panel - Dynamic Content */}
        <div className="flex-1 p-8 md:p-12 overflow-y-auto custom-scrollbar relative z-10 bg-background/20 backdrop-blur-sm">
          <button 
            onClick={onClose}
            className="absolute top-8 right-8 p-2.5 rounded-2xl hover:bg-muted transition-colors text-muted-foreground z-20"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="max-w-2xl mx-auto">
            {/* Status Message */}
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

            {activeTab === 'general' && (
              <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="space-y-2">
                  <h2 className="text-3xl font-black text-foreground tracking-tight">General Preferences</h2>
                  <p className="text-muted-foreground">Manage your basic account configurations and language.</p>
                </div>

                <div className="space-y-6">
                  <div className="group bg-card rounded-[2rem] border border-border/50 p-6 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500">
                          <Globe className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="font-bold text-lg">Platform Language</p>
                          <p className="text-sm text-muted-foreground">Choose your preferred interface language</p>
                        </div>
                      </div>
                      <Badge variant="outline" className="px-4 py-1.5 rounded-xl border-border font-bold text-xs uppercase tracking-wider">English (US)</Badge>
                    </div>
                  </div>

                  <div className="group bg-card rounded-[2rem] border border-border/50 p-6 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-500">
                          <Bell className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="font-bold text-lg">Push Notifications</p>
                          <p className="text-sm text-muted-foreground">Get updates on your progress and tests</p>
                        </div>
                      </div>
                      <div className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 bg-primary">
                        <span className="translate-x-5 pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'appearance' && (
              <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="space-y-2">
                  <h2 className="text-3xl font-black text-foreground tracking-tight">Theme & Appearance</h2>
                  <p className="text-muted-foreground">Personalize how IELTS Wallet looks on your device.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { id: 'light', label: 'Light Mode', icon: Sun, color: 'bg-white text-slate-900 border-slate-200' },
                    { id: 'dark', label: 'Dark Mode', icon: Moon, color: 'bg-slate-950 text-white border-slate-800' },
                    { id: 'system', label: 'System', icon: Laptop, color: 'bg-gradient-to-br from-white to-slate-950 text-foreground border-slate-200/50' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      onClick={() => handleThemeChange(t.id)}
                      className={cn(
                        "relative aspect-[4/5] rounded-[2rem] border-2 p-4 flex flex-col items-center justify-center gap-4 transition-all duration-500 group overflow-hidden",
                        theme === t.id ? "border-primary ring-4 ring-primary/10 scale-105" : "border-border hover:border-primary/40",
                        t.color
                      )}
                    >
                      <div className={cn(
                        "w-12 h-12 rounded-2xl flex items-center justify-center transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6",
                        theme === t.id ? "bg-primary text-white" : "bg-muted/50"
                      )}>
                        <t.icon className="w-6 h-6" />
                      </div>
                      <p className="font-black text-xs uppercase tracking-widest">{t.label}</p>
                      {theme === t.id && (
                        <div className="absolute top-4 right-4 animate-in zoom-in-50 duration-300">
                          <CheckCircle2 className="w-5 h-5 text-primary fill-white" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>

                <div className="bg-muted/30 rounded-[2rem] p-8 border border-border/50">
                  <h4 className="font-bold text-lg mb-4 flex items-center gap-2">
                    <Palette className="w-5 h-5 text-primary" />
                    Preview
                  </h4>
                  <div className="space-y-4">
                    <div className="h-4 w-3/4 bg-foreground/10 rounded-full" />
                    <div className="h-4 w-1/2 bg-foreground/5 rounded-full" />
                    <div className="grid grid-cols-2 gap-4 mt-6">
                      <div className="h-12 rounded-2xl bg-primary/20 border border-primary/20" />
                      <div className="h-12 rounded-2xl bg-muted border border-border" />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'devices' && (
              <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="space-y-2">
                  <h2 className="text-3xl font-black text-foreground tracking-tight">Active Sessions</h2>
                  <p className="text-muted-foreground">Manage your active sessions across different devices.</p>
                </div>

                <div className="space-y-4">
                  {devices.map((device) => (
                    <div 
                      key={device.id}
                      className={cn(
                        `device-item-${device.id} p-6 rounded-[2rem] border border-border/50 bg-card transition-all duration-300 flex items-center justify-between group overflow-hidden relative`,
                        device.isCurrent ? "ring-2 ring-primary/20 border-primary/20" : "hover:shadow-lg hover:shadow-primary/5"
                      )}
                    >
                      <div className="flex items-center gap-6 relative z-10">
                        <div className={cn(
                          "w-16 h-16 rounded-2xl flex items-center justify-center shrink-0",
                          device.type === 'desktop' ? "bg-blue-500/10 text-blue-500" : "bg-purple-500/10 text-purple-500"
                        )}>
                          {device.type === 'desktop' ? <Monitor className="w-7 h-7" /> : <Smartphone className="w-7 h-7" />}
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-lg">{device.name}</h4>
                            {device.isCurrent && (
                              <Badge variant="secondary" className="bg-primary/10 text-primary border-none rounded-lg text-[10px] font-black uppercase">Current Device</Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground font-medium">
                            <span className="flex items-center gap-1.5"><Globe className="w-3.5 h-3.5" /> {device.location}</span>
                            <span className="flex items-center gap-1.5"><CircleDot className="w-3.5 h-3.5" /> {device.browser}</span>
                          </div>
                          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">{device.lastActive}</p>
                        </div>
                      </div>

                      <div className="relative z-10">
                        {!device.isCurrent && (
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => removeDevice(device.id)}
                            className="w-12 h-12 rounded-2xl hover:bg-red-500/10 hover:text-red-500 text-muted-foreground group/btn transition-all"
                          >
                            <Trash2 className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                          </Button>
                        )}
                        {device.isCurrent && (
                          <Badge variant="outline" className="border-green-500/30 text-green-600 bg-green-500/5 px-3 py-1 rounded-xl font-bold">Secure</Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-6 border-t border-border/50">
                   <Button 
                    variant="outline" 
                    className="w-full h-14 rounded-2xl border-red-500/20 text-red-500 hover:bg-red-500 hover:text-white transition-all duration-300 font-bold gap-3"
                  >
                    <LogOut className="w-5 h-5" />
                    Sign Out from All Other Devices
                  </Button>
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="space-y-2">
                  <h2 className="text-3xl font-black text-foreground tracking-tight">Privacy & Security</h2>
                  <p className="text-muted-foreground">Control your data privacy and account security settings.</p>
                </div>

                <div className="space-y-6">
                  <div className="bg-card rounded-[2rem] border border-border/50 p-6 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500">
                        <Lock className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="font-bold text-lg">Two-Factor Authentication</p>
                        <p className="text-sm text-muted-foreground">Add an extra layer of security to your account</p>
                      </div>
                    </div>
                    <Button variant="outline" className="rounded-xl border-border font-bold text-xs uppercase px-4 h-10">Enable</Button>
                  </div>

                  <div className="bg-card rounded-[2rem] border border-border/50 p-6 flex items-center justify-between opacity-60">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500">
                        <Shield className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="font-bold text-lg">Marketing Cookies</p>
                        <p className="text-sm text-muted-foreground">Allow us to improve your experience based on usage</p>
                      </div>
                    </div>
                    <div className="relative inline-flex h-6 w-11 shrink-0 cursor-not-allowed rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out bg-muted">
                        <span className="translate-x-0 pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out" />
                      </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
