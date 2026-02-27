"use client";

import { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { 
  X, 
  User as UserIcon, 
  Mail, 
  Phone, 
  Camera, 
  Loader2, 
  CheckCircle2, 
  AlertCircle,
  Save,
  Briefcase,
  ShieldCheck,
  Zap,
  Calendar,
  Edit3
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import gsap from "gsap";

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface UserData {
  name: string;
  email: string;
  image: string;
  phone?: string;
  bio?: string;
  role?: string;
  credits?: number;
  plan?: string;
  renewalDate?: string;
  createdAt?: string;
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

export const ProfileModal = ({ isOpen, onClose }: ProfileModalProps) => {
  const router = useRouter();
  const { data: session, update } = useSession();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  
  const overlayRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      fetchUserProfile();
      
      // Block body scroll
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
      
      // Initial state for animations
      gsap.set([overlayRef.current, contentRef.current], { opacity: 0 });
      gsap.set(contentRef.current, { scale: 0.95, y: 20 });
      
      const tl = gsap.timeline();
      tl.to(overlayRef.current, { opacity: 1, duration: 0.3, ease: "power2.out" })
        .to(contentRef.current, { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: "back.out(1.7)" }, "-=0.1");
        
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

  const fetchUserProfile = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/user/profile');
      if (response.ok) {
        const data = await response.json();
        setUserData(data);
        
        // Staggered entry for form elements after data loads
        setTimeout(() => {
          gsap.fromTo(".profile-animate", 
            { opacity: 0, y: 10, x: -5 }, 
            { opacity: 1, y: 0, x: 0, duration: 0.4, stagger: 0.05, ease: "power2.out" }
          );
        }, 100);
      } else {
        console.error("Failed to fetch profile");
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setUserData(prev => prev ? { ...prev, [name]: value } : null);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setStatus(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', 'ml_default'); 

    try {
      const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'dzvxpz5ps'; 
      console.log("Using Cloudinary Cloud Name:", cloudName);
      const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        console.log("Cloudinary Upload Success:", data);
        if (data.secure_url) {
          setUserData(prev => prev ? { ...prev, image: data.secure_url } : null);
          setStatus({ type: 'success', message: 'Image uploaded successfully' });
        } else {
          setStatus({ type: 'error', message: 'Upload succeeded but no URL returned' });
        }
      } else {
        const error = await response.json();
        console.error("Cloudinary Upload Failed:", error);
        setStatus({ type: 'error', message: error.message || 'Upload failed' });
      }
    } catch (error) {
      console.error("Upload error:", error);
      setStatus({ type: 'error', message: 'Network error during upload' });
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userData) return;

    setSaving(true);
    setStatus(null);

    try {
      const response = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: userData.name,
          image: userData.image,
          phone: userData.phone,
          bio: userData.bio,
        }),
      });

      if (response.ok) {
        setStatus({ type: 'success', message: 'Profile updated successfully!' });
        
        await update({
          ...session,
          user: {
            ...session?.user,
            name: userData.name,
            image: userData.image,
          }
        });
        
        // Play success animation
        gsap.to(contentRef.current, { 
          scale: 1.02, 
          duration: 0.2, 
          yoyo: true, 
          repeat: 1, 
          ease: "power2.inOut" 
        });

        setTimeout(() => {
          onClose();
        }, 1500);
      } else {
        const error = await response.json();
        setStatus({ type: 'error', message: error.message || 'Failed to update profile' });
      }
    } catch (error) {
      console.error("Save error:", error);
      setStatus({ type: 'error', message: 'Failed to connect to server' });
    } finally {
      setSaving(false);
    }
  };

  const handleUpgradeClick = () => {
    onClose();
    // Use Next.js router to navigate to home with hash
    router.push('/#pricing');
    
    // Fallback if already on home page to ensure smooth scroll
    setTimeout(() => {
      const element = document.getElementById('pricing');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  if (!isOpen) return null;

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

        {/* Left Sidebar - Profile Summary */}
        <div 
          ref={sidebarRef}
          className="w-full md:w-80 bg-muted/30 border-r border-border/50 p-8 flex flex-col items-center text-center gap-6 relative z-10"
        >
          <div className="relative group">
            <div className="w-32 h-32 rounded-[2rem] overflow-hidden ring-4 ring-primary/20 ring-offset-4 ring-offset-background group-hover:ring-primary/40 transition-all duration-500 transform group-hover:scale-105 group-hover:rotate-3 shadow-2xl">
              {userData?.image ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img 
                  src={userData.image} 
                  alt="Profile" 
                  className="object-cover w-full h-full"
                  style={{ width: '100%', height: '100%' }}
                  onError={(e) => {
                    console.error("Image failed to load:", userData.image);
                    (e.target as HTMLImageElement).src = 'https://ui-avatars.com/api/?name=' + (userData.name || 'User');
                  }}
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center">
                  <UserIcon className="w-14 h-14 text-primary/40" />
                </div>
              )}
              {uploading && (
                <div className="absolute inset-0 bg-background/60 backdrop-blur-sm flex items-center justify-center">
                  <Loader2 className="w-8 h-8 text-primary animate-spin" />
                </div>
              )}
            </div>
            
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="absolute -bottom-2 -right-2 p-3 bg-gradient-primary text-white rounded-2xl shadow-xl border-4 border-background hover:scale-110 active:scale-95 transition-all duration-300 disabled:opacity-50 z-10"
            >
              <Camera className="w-4 h-4" />
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleImageUpload} 
              className="hidden" 
              accept="image/*"
            />
          </div>

          <div className="space-y-2 w-full">
            <h3 className="text-2xl font-black text-foreground tracking-tight profile-animate">{userData?.name || "User Profile"}</h3>
            <div className="flex items-center justify-center gap-2 profile-animate">
              <Badge variant="secondary" className="px-3 py-1 rounded-lg bg-primary/10 text-primary border-none font-bold text-[10px] uppercase tracking-wider">
                {userData?.plan || "Free"} Member
              </Badge>
              <Badge variant="outline" className="px-3 py-1 rounded-lg border-border font-bold text-[10px] uppercase tracking-wider flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-green-500" />
                Verified
              </Badge>
            </div>
          </div>

          <div className="w-full space-y-3 pt-4 border-t border-border/50 profile-animate">
            <div className="flex items-center justify-between p-4 bg-background/50 rounded-2xl border border-border/40 shadow-sm backdrop-blur-md">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500">
                  <Zap className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <p className="text-[10px] uppercase font-black text-muted-foreground tracking-widest leading-none mb-1">Credits</p>
                  <p className="text-sm font-bold text-foreground">{userData?.credits || 0}</p>
                </div>
              </div>
              <Button 
                size="sm" 
                className="h-8 px-3 rounded-xl bg-gradient-primary text-white border-none text-[10px] font-black uppercase tracking-wider shadow-sm transition-all hover:scale-105 active:scale-95"
                onClick={handleUpgradeClick}
              >
                Upgrade
              </Button>
            </div>

            <div className="flex items-center gap-3 p-4 bg-background/50 rounded-2xl border border-border/40 shadow-sm backdrop-blur-md">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-500">
                <Calendar className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="text-[10px] uppercase font-black text-muted-foreground tracking-widest leading-none mb-1">Joined</p>
                <p className="text-xs font-bold text-foreground">
                  {userData?.createdAt ? new Date(userData.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'Mar 2024'}
                </p>
              </div>
            </div>
          </div>
          
          <div className="mt-auto w-full profile-animate">
            <Button 
               variant="outline" 
               className="w-full rounded-2xl h-12 border-border/50 hover:bg-background shadow-sm font-bold text-sm bg-background/50 backdrop-blur-sm"
               onClick={onClose}
            >
              Close
            </Button>
          </div>
        </div>

        {/* Right Panel - Form */}
        <div className="flex-1 p-8 md:p-12 overflow-y-auto custom-scrollbar relative z-10 bg-background/20 backdrop-blur-sm">
          <button 
            onClick={onClose}
            className="absolute top-8 right-8 p-2.5 rounded-2xl hover:bg-muted transition-colors text-muted-foreground z-20"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="max-w-2xl mx-auto space-y-10">
            <div className="profile-animate">
              <h2 className="text-3xl font-black text-foreground tracking-tight mb-2">Account Settings</h2>
              <p className="text-muted-foreground">Manage your persona and contact information across the platform.</p>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <div className="relative">
                  <Loader2 className="w-12 h-12 text-primary animate-spin" />
                  <div className="absolute inset-0 w-12 h-12 border-4 border-primary/10 rounded-full" />
                </div>
                <p className="text-muted-foreground font-medium animate-pulse">Synchronizing profile data...</p>
              </div>
            ) : (
              <form onSubmit={handleSaveProfile} className="space-y-10">
                {/* Status Message */}
                {status && (
                  <div className={cn(
                    "p-6 rounded-3xl flex items-center gap-4 animate-in fade-in slide-in-from-top-4 duration-500 shadow-lg relative z-20",
                    status.type === 'success' ? "bg-green-500/10 text-green-600 border border-green-500/20" : "bg-red-500/10 text-red-600 border border-red-500/20"
                  )}>
                    <div className={cn(
                      "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0",
                      status.type === 'success' ? "bg-green-500/20" : "bg-red-500/20"
                    )}>
                      {status.type === 'success' ? <CheckCircle2 className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
                    </div>
                    <div>
                      <p className="font-bold text-lg leading-tight">{status.type === 'success' ? 'Success' : 'Error Occurred'}</p>
                      <p className="text-sm opacity-90">{status.message}</p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 profile-animate">
                  <div className="space-y-3 group">
                    <Label className="text-sm font-black uppercase tracking-widest text-muted-foreground ml-1">Full Name</Label>
                    <div className="relative">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground/50 group-focus-within:text-primary transition-colors">
                        <UserIcon className="w-full h-full" />
                      </div>
                      <Input 
                        name="name"
                        value={userData?.name || ""}
                        onChange={handleInputChange}
                        placeholder="e.g. Abdullah Al Mamun"
                        className="pl-12 h-14 rounded-2xl bg-muted/20 border-border/50 focus:border-primary/50 focus:ring-4 focus:ring-primary/5 transition-all text-base font-medium"
                      />
                    </div>
                  </div>

                  <div className="space-y-3 group pointer-events-none opacity-60">
                    <Label className="text-sm font-black uppercase tracking-widest text-muted-foreground ml-1 flex items-center gap-2">
                       Email Address
                       <Badge variant="outline" className="text-[8px] py-0 h-4 border-muted-foreground/30">Locked</Badge>
                    </Label>
                    <div className="relative">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground/30">
                        <Mail className="w-full h-full" />
                      </div>
                      <Input 
                        value={userData?.email || ""}
                        readOnly
                        className="pl-12 h-14 rounded-2xl bg-muted/10 border-dashed border-border/50 text-base font-medium cursor-not-allowed"
                      />
                    </div>
                  </div>

                  <div className="space-y-3 group">
                    <Label className="text-sm font-black uppercase tracking-widest text-muted-foreground ml-1">Phone Number</Label>
                    <div className="relative">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground/50 group-focus-within:text-primary transition-colors">
                        <Phone className="w-full h-full" />
                      </div>
                      <Input 
                        name="phone"
                        value={userData?.phone || ""}
                        onChange={handleInputChange}
                        placeholder="+880 1XXX-XXXXXX"
                        className="pl-12 h-14 rounded-2xl bg-muted/20 border-border/50 focus:border-primary/50 focus:ring-4 focus:ring-primary/5 transition-all text-base font-medium"
                      />
                    </div>
                  </div>

                  <div className="space-y-3 group pointer-events-none opacity-60">
                    <Label className="text-sm font-black uppercase tracking-widest text-muted-foreground ml-1 flex items-center gap-2">
                      Current Role
                    </Label>
                    <div className="relative">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground/30">
                        <Briefcase className="w-full h-full" />
                      </div>
                      <Input 
                        value={userData?.role || "Individual"}
                        readOnly
                        className="pl-12 h-14 rounded-2xl bg-muted/10 border-dashed border-border/50 text-base font-medium cursor-not-allowed"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-3 profile-animate group">
                  <Label className="text-sm font-black uppercase tracking-widest text-muted-foreground ml-1 flex justify-between">
                    <span>Short Biography</span>
                    <span className="text-[10px] lowercase font-medium">{userData?.bio?.length || 0} / 500 characters</span>
                  </Label>
                  <div className="relative">
                    <Textarea 
                      name="bio"
                      value={userData?.bio || ""}
                      onChange={handleInputChange}
                      placeholder="Share your IELTS journey and goals with us..."
                      className="min-h-[160px] rounded-3xl bg-muted/20 border-border/50 focus:border-primary/50 focus:ring-4 focus:ring-primary/5 transition-all text-base font-medium p-6 resize-none"
                    />
                    <div className="absolute bottom-4 right-4 text-primary/20 group-focus-within:text-primary/10 transition-colors">
                       <Edit3 className="w-12 h-12" />
                    </div>
                  </div>
                </div>

                <div className="pt-6 profile-animate">
                  <Button 
                    type="submit" 
                    disabled={saving || uploading}
                    className="w-full h-16 rounded-[1.5rem] bg-gradient-primary text-white shadow-[0_10px_30px_-10px_rgba(23,89,241,0.5)] hover:scale-[1.02] active:scale-[0.98] hover:shadow-[0_15px_40px_-10px_rgba(23,89,241,0.6)] transition-all duration-300 gap-3 font-black text-lg tracking-tight disabled:opacity-70 disabled:hover:scale-100"
                  >
                    {saving ? (
                      <div className="flex items-center gap-2">
                        <Loader2 className="w-6 h-6 animate-spin" />
                        <span>Applying Changes...</span>
                      </div>
                    ) : (
                      <>
                        <Save className="w-6 h-6" />
                        <span>Update Profile Information</span>
                      </>
                    )}
                  </Button>
                  <p className="text-center mt-6 text-xs text-muted-foreground font-medium flex items-center justify-center gap-2">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Your data is protected and stored securely.
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
