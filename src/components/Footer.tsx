"use client";

import Image from "next/image";
import Link from "next/link";
import React from "react";
import { motion } from "framer-motion";
import { 
  Github, 
  Twitter, 
  Linkedin, 
  Instagram,
  Mail,
  ArrowRight,
  Globe,
  MapPin
} from "lucide-react";
import { cn } from "@/lib/utils";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const footerLinks = [
    {
      title: "Product",
      links: [
        { name: "Practice Tests", href: "/practice" },
        { name: "AI Writing Review", href: "/practice?module=writing" },
        { name: "Speaking Coach", href: "#" },
        { name: "Study Materials", href: "/materials" },
        { name: "Pricing", href: "/pricing" },
      ],
    },
    {
      title: "Resources",
      links: [
        { name: "IELTS Guide", href: "/materials" },
        { name: "Mock Tests", href: "/mock-tests" },
        { name: "Cambridge Practice", href: "/practice/cambridge" },
        { name: "Prep Materials", href: "/practice/prep-materials" },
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
    <footer className="relative bg-background pt-20 pb-12 overflow-hidden">
      {/* Day sky in light theme, night sky in dark; top fades into the page so the footer joins the FAQ */}
      <div aria-hidden className="absolute inset-0 pointer-events-none">
        <Image src="/assets/images/iw-footer-day.webp" alt="" fill sizes="100vw" className="object-cover object-bottom opacity-70 dark:hidden" />
        <Image src="/assets/images/iw-footer-night.webp" alt="" fill sizes="100vw" className="object-cover object-bottom hidden dark:block" />
        <div className="absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-background via-background/70 to-transparent" />
      </div>

      <div className="container mx-auto px-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="mb-20 flex flex-col md:flex-row md:items-center md:justify-between gap-6"
        >
          <div>
            <h2 className="text-2xl md:text-3xl font-black text-foreground tracking-tight">Ready to ace your IELTS?</h2>
            <p className="mt-1 text-muted-foreground font-medium">Start practicing free with real tests and instant AI feedback.</p>
          </div>
          <Link
            href="/practice"
            className="self-start md:self-auto inline-flex items-center gap-2 rounded-2xl bg-cta hover:bg-cta-hover text-white font-bold px-6 h-12 shadow-lg shadow-cta/25 transition-colors group"
          >
            Start practicing
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-20">
          {/* Logo & Info Column */}
          <div className="lg:col-span-2 space-y-8">
            <div className="space-y-6">
              <Link href="/" className="inline-flex transition-transform hover:scale-[1.03]">
                <Image
                  src="/assets/ielts-wallet-logo.webp"
                  alt="IELTS Wallet"
                  width={1497}
                  height={687}
                  sizes="160px"
                  className="h-16 w-auto"
                />
              </Link>
              <p className="text-muted-foreground font-medium leading-relaxed max-w-sm text-lg">
                The ultimate AI-powered preparation platform for IELTS aspirants. Master speaking, writing, and more with personalized feedback.
              </p>
            </div>

            <div className="space-y-4">
              <a href="mailto:ieltswalletofficial@gmail.com" className="flex items-center gap-4 text-muted-foreground font-bold group cursor-pointer hover:text-primary transition-colors">
                <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform shadow-sm">
                  <Mail className="w-5 h-5" />
                </div>
                <span>ieltswalletofficial@gmail.com</span>
              </a>
              <a href="https://maps.google.com/?q=Sylhet,Bangladesh" target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 text-muted-foreground font-bold group cursor-pointer hover:text-primary transition-colors">
                <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform shadow-sm">
                  <MapPin className="w-5 h-5" />
                </div>
                <span>Sylhet, Bangladesh</span>
              </a>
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
                    <Link
                      href={link.href}
                      className="text-muted-foreground font-bold hover:text-primary transition-all duration-200 flex items-center group gap-2"
                    >
                      <span className="w-0 overflow-hidden group-hover:w-3 transition-all duration-300 h-1 bg-primary rounded-full block" />
                      {link.name}
                    </Link>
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
              <span>Sylhet, Bangladesh</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
