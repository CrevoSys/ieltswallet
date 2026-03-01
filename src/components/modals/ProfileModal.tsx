"use client";

import { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import gsap from "gsap";

// Profile Sub-components
import { ProfileSidebar } from "./profile/ProfileSidebar";
import { ProfileForm } from "./profile/ProfileForm";
import { SemiCircle, FlowerShape } from "../ui/DecorativeShapes";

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
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      fetchUserProfile();
      
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
      
      gsap.set([overlayRef.current, contentRef.current], { opacity: 0 });
      gsap.set(contentRef.current, { scale: 0.95, y: 20 });
      
      const tl = gsap.timeline();
      tl.to(overlayRef.current, { opacity: 1, duration: 0.3, ease: "power2.out" })
        .to(contentRef.current, { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: "back.out(1.7)" }, "-=0.1");
        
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

  const fetchUserProfile = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/user/profile');
      if (response.ok) {
        const data = await response.json();
        setUserData(data);
        
        setTimeout(() => {
          gsap.fromTo(".profile-animate", 
            { opacity: 0, y: 10, x: -5 }, 
            { opacity: 1, y: 0, x: 0, duration: 0.4, stagger: 0.05, ease: "power2.out" }
          );
        }, 100);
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
      const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        if (data.secure_url) {
          setUserData(prev => prev ? { ...prev, image: data.secure_url } : null);
          setStatus({ type: 'success', message: 'Image uploaded successfully' });
        }
      } else {
        const error = await response.json();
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
        headers: { 'Content-Type': 'application/json' },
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
    router.push('/#pricing');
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
      <div 
        ref={overlayRef}
        className="absolute inset-0 bg-background/60 transition-opacity duration-500 pointer-events-auto"
        onClick={onClose}
      />

      <div 
        ref={contentRef}
        data-lenis-prevent
        className="relative w-full max-w-5xl bg-card border border-border/50 rounded-[2.5rem] shadow-[0_0_50px_-12px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col md:flex-row h-full max-h-[90vh] bg-gradient-card pointer-events-auto"
      >
        <SemiCircle className="absolute top-0 right-0 w-64 h-64 -mr-24 -mt-24 opacity-20" />
        <FlowerShape className="absolute top-1/2 -translate-y-1/2 -left-40 w-80 h-80 opacity-20" />

        <ProfileSidebar
          userData={userData}
          uploading={uploading}
          onImageClick={() => fileInputRef.current?.click()}
          onUpgradeClick={handleUpgradeClick}
          onClose={onClose}
        />

        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleImageUpload} 
          className="hidden" 
          accept="image/*"
        />

        <div className="flex-1 p-8 md:p-12 overflow-y-auto custom-scrollbar relative z-10 bg-background">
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

            <ProfileForm
              userData={userData}
              loading={loading}
              saving={saving}
              uploading={uploading}
              status={status}
              onChange={handleInputChange}
              onSubmit={handleSaveProfile}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
