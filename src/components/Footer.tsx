"use client";

import Image from "next/image";
import React from "react";
import { motion } from "framer-motion";
import { 
  Github, 
  Twitter, 
  Linkedin, 
  Instagram,
  Mail,
  Phone,
  ArrowRight,
  Globe,
  MapPin,
  CheckCircle2
} from "lucide-react";
import { cn } from "@/lib/utils";

const WavyArrow = () => (
  <svg width="140" height="30" viewBox="0 0 140 30" fill="none" className="mb-4 opacity-90">
    <path 
      d="M5 25C20 25 25 5 45 5C65 5 70 25 90 25C110 25 115 5 130 5C135 5 137 10 138 15M138 15L132 12M138 15L134 22" 
      stroke="#8964CF" 
      strokeWidth="3.5" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
    />
  </svg>
);

const SemiCircle = () => (
  <svg className="absolute -top-24 -right-24 w-96 h-96 opacity-[0.05] pointer-events-none" viewBox="0 0 200 200" fill="none">
    <circle cx="200" cy="0" r="100" fill="currentColor" className="text-primary/10" />
    <circle cx="200" cy="0" r="140" stroke="currentColor" strokeWidth="2" strokeDasharray="12 12" className="text-primary/20" />
  </svg>
);

const FlowerShape = () => (
  <svg className="absolute -bottom-32 -left-32 w-[30rem] h-[30rem] opacity-[0.05] pointer-events-none" viewBox="0 0 200 200" fill="none">
    {[0, 30, 60, 90, 120, 150].map((rotate, i) => (
      <path 
        key={i}
        fill="currentColor" 
        className="text-primary/10"
        d="M100 0C105.523 0 110 44.7715 110 100C110 155.228 105.523 200 100 200C94.4772 200 90 155.228 90 100C90 44.7715 94.4772 0 100 0Z" 
        transform={`rotate(${rotate} 100 100)`} 
      />
    ))}
  </svg>
);

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const footerLinks = [
    {
      title: "Product",
      links: [
        { name: "Practice Tests", href: "#" },
        { name: "AI Writing Review", href: "#" },
        { name: "Speaking Coach", href: "#" },
        { name: "Study Materials", href: "/materials" },
        { name: "Pricing", href: "#" },
      ],
    },
    {
      title: "Resources",
      links: [
        { name: "IELTS Guide", href: "#" },
        { name: "Tips & Tricks", href: "#" },
        { name: "Success Stories", href: "#" },
        { name: "Band Score Calculator", href: "#" },
        { name: "Blog", href: "#" },
      ],
    },
    {
      title: "Company",
      links: [
        { name: "About Us", href: "#" },
        { name: "Careers", href: "#" },
        { name: "Partner Program", href: "#" },
        { name: "Privacy Policy", href: "#" },
        { name: "Terms of Service", href: "#" },
      ],
    },
  ];

  const socialLinks = [
    { icon: Twitter, href: "#", label: "Twitter", color: "text-[#1DA1F2]", bg: "bg-[#1DA1F2]/10" },
    { icon: Github, href: "#", label: "Github", color: "text-foreground", bg: "bg-muted" },
    { icon: Linkedin, href: "#", label: "LinkedIn", color: "text-[#0077B5]", bg: "bg-[#0077B5]/10" },
    { icon: Instagram, href: "#", label: "Instagram", color: "text-[#E4405F]", bg: "bg-[#E4405F]/10" },
  ];

  return (
    <footer className="relative bg-background pt-24 pb-12 overflow-hidden border-t border-border">
      {/* Background Decorative Elements */}
      <div className="absolute inset-0 bg-gradient-card opacity-40" />
      <SemiCircle />
      <FlowerShape />
      <div className="absolute bottom-[-100px] w-full h-[600px] bg-gradient-to-t from-blue-500/5 to-transparent blur-3xl pointer-events-none" />
      
      <div className="container mx-auto px-6 relative z-10">
        {/* Newsletter Section */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative mb-24 overflow-hidden rounded-[48px] bg-[#F7E0FF] dark:bg-purple-950/30 p-10 md:p-16"
        >
          {/* Decorative Shape within Newsletter Card */}
          <div className="absolute top-[-10%] left-[-5%] w-[40rem] h-[40rem] bg-primary/20 rounded-full blur-[120px]" />
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
            <div>
              <WavyArrow />
              <h2 className="text-3xl md:text-5xl font-black text-foreground mb-4 tracking-tight leading-tight">
                Ready to ace <br /> your IELTS?
              </h2>
              <p className="text-lg text-muted-foreground max-w-md font-medium">
                Join 50,000+ learners getting weekly tips, practice tests, and AI insights delivered to their inbox.
              </p>
            </div>
            
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-3 p-2 bg-background/80 dark:bg-card/80 border-4 border-background dark:border-card rounded-[32px] shadow-sm backdrop-blur-sm">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 bg-transparent border-none focus:ring-0 px-6 py-4 text-foreground placeholder-muted-foreground font-semibold"
                />
                <button className="px-8 py-4 bg-gradient-primary hover:opacity-90 text-white font-bold rounded-[24px] shadow-lg shadow-primary/20 transition-all duration-300 flex items-center justify-center gap-2 group">
                  Subscribe
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
              <div className="flex items-center gap-2 ml-4">
                <CheckCircle2 className="w-4 h-4 text-[#8964CF]" />
                <p className="text-sm text-muted-foreground font-semibold">
                  No spam, ever. Unsubscribe at any time.
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-20">
          {/* Logo & Info Column */}
          <div className="lg:col-span-2 space-y-8">
            <div className="space-y-6">
              <a href="#" className="flex items-center gap-3 transition-opacity hover:opacity-80">
                <div className="relative w-12 h-12 rounded-2xl bg-gradient-primary flex items-center justify-center overflow-hidden group shadow-lg shadow-primary/20">
                   <div className="absolute inset-0 bg-primary/20 translate-y-12 group-hover:translate-y-0 transition-transform duration-300" />
                   <Image
                    src="/assets/logo.png"
                    alt="Logo"
                    width={36}
                    height={36}
                    className="relative z-10 brightness-0 dark:brightness-200"
                    style={{ width: 'auto', height: 'auto' }}
                  />
                </div>
                <span className="font-black text-3xl text-foreground tracking-tighter uppercase">IELTS Wallet</span>
              </a>
              <p className="text-muted-foreground font-medium leading-relaxed max-w-sm text-lg">
                The ultimate AI-powered preparation platform for IELTS aspirants. Master speaking, writing, and more with personalized feedback.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-4 text-muted-foreground font-bold group cursor-pointer hover:text-primary transition-colors">
                <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform shadow-sm">
                  <Mail className="w-5 h-5" />
                </div>
                <span>support@ielts-wallet.com</span>
              </div>
              <div className="flex items-center gap-4 text-muted-foreground font-bold group cursor-pointer hover:text-primary transition-colors">
                <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform shadow-sm">
                  <Phone className="w-5 h-5" />
                </div>
                <span>+880 768 473 4978</span>
              </div>
            </div>

            <div className="flex gap-4">
              {socialLinks.map((social, idx) => (
                <motion.a
                  key={idx}
                  href={social.href}
                  whileHover={{ y: -5, scale: 1.1 }}
                  className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 shadow-sm border border-border",
                    social.bg,
                    social.color
                  )}
                  aria-label={social.label}
                >
                  <social.icon className="w-6 h-6" />
                </motion.a>
              ))}
            </div>
          </div>

          {/* Links Columns */}
          {footerLinks.map((column, idx) => (
            <div key={idx} className="space-y-8">
              <h3 className="text-foreground font-black uppercase tracking-widest text-sm">
                {column.title}
              </h3>
              <ul className="space-y-5">
                {column.links.map((link, linkIdx) => (
                  <li key={linkIdx}>
                    <a
                      href={link.href}
                      className="text-muted-foreground font-bold hover:text-primary transition-all duration-200 flex items-center group gap-2"
                    >
                      <span className="w-0 overflow-hidden group-hover:w-3 transition-all duration-300 h-1 bg-primary rounded-full block" />
                      {link.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Section */}
        <div className="pt-10 border-t border-border flex flex-col md:flex-row justify-between items-center gap-8">
          <p className="text-muted-foreground font-bold text-sm">
            © {currentYear} <span className="text-foreground tracking-tighter uppercase font-black">IELTS Wallet</span> by <span className="text-primary font-black uppercase">Crevosys</span>. All rights reserved.
          </p>
          
          <div className="flex items-center gap-10">
            <div className="flex items-center gap-3 text-xs font-black text-muted-foreground uppercase tracking-widest cursor-pointer hover:text-foreground transition-colors">
              <Globe className="w-4 h-4 text-primary" />
              <span>English (US)</span>
            </div>
            <div className="flex items-center gap-3 text-xs font-black text-muted-foreground uppercase tracking-widest cursor-pointer hover:text-foreground transition-colors">
              <MapPin className="w-4 h-4 text-primary" />
              <span>Dhaka, BD</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
