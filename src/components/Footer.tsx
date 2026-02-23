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
  MapPin
} from "lucide-react";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const footerLinks = [
    {
      title: "Product",
      links: [
        { name: "Practice Tests", href: "#" },
        { name: "AI Writing Review", href: "#" },
        { name: "Speaking Coach", href: "#" },
        { name: "Study Materials", href: "#" },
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
    { icon: Twitter, href: "#", label: "Twitter" },
    { icon: Github, href: "#", label: "Github" },
    { icon: Linkedin, href: "#", label: "LinkedIn" },
    { icon: Instagram, href: "#", label: "Instagram" },
  ];

  return (
    <footer className="relative bg-neutral-950 text-neutral-400 pt-24 pb-12 overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[1px] bg-gradient-to-r from-transparent via-purple-500/50 to-transparent" />
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-purple-600/10 blur-[120px] rounded-full" />
      
      <div className="container mx-auto px-6 relative z-10">
        {/* Newsletter Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 tracking-tight">
              Ready to ace your IELTS?
            </h2>
            <p className="text-lg text-neutral-400 max-w-md">
              Join 50,000+ learners getting weekly tips, practice tests, and AI insights delivered to their inbox.
            </p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="relative"
          >
            <div className="flex flex-col sm:flex-row gap-3 p-2 bg-neutral-900/50 border border-neutral-800 rounded-2xl backdrop-blur-sm">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 bg-transparent border-none focus:ring-0 px-4 py-3 text-white placeholder-neutral-500"
              />
              <button className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-xl transition-all duration-300 flex items-center justify-center gap-2 group">
                Subscribe
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
            <p className="mt-3 text-xs text-neutral-500 ml-2">
              No spam, ever. Unsubscribe at any time.
            </p>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-20">
          {/* Logo & Info Column */}
          <div className="lg:col-span-2 space-y-8">
            <div className="space-y-4">
              <a href="#" className="flex items-center gap-3 transition-opacity hover:opacity-80">
                <div className="relative w-10 h-10 rounded-xl bg-purple-600 flex items-center justify-center overflow-hidden group">
                   <div className="absolute inset-0 bg-white/20 translate-y-10 group-hover:translate-y-0 transition-transform duration-300" />
                   <Image
                    src="/assets/logo.png"
                    alt="Logo"
                    width={32}
                    height={32}
                    className="relative z-10 invert brightness-0"
                  />
                </div>
                <span className="font-bold text-2xl text-white tracking-tight">IELTS Wallet</span>
              </a>
              <p className="text-neutral-400 leading-relaxed max-w-sm">
                The ultimate AI-powered preparation platform for IELTS aspirants. Master speaking, writing, and more with personalized feedback.
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm group cursor-pointer hover:text-purple-400 transition-colors">
                <Mail className="w-4 h-4" />
                <span>support@ielts-wallet.com</span>
              </div>
              <div className="flex items-center gap-3 text-sm group cursor-pointer hover:text-purple-400 transition-colors">
                <Phone className="w-4 h-4" />
                <span>+880 768 473 4978</span>
              </div>
            </div>

            <div className="flex gap-4">
              {socialLinks.map((social, idx) => (
                <motion.a
                  key={idx}
                  href={social.href}
                  whileHover={{ y: -3 }}
                  className="w-10 h-10 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center hover:bg-purple-600 hover:border-purple-600 hover:text-white transition-all duration-300"
                  aria-label={social.label}
                >
                  <social.icon className="w-5 h-5" />
                </motion.a>
              ))}
            </div>
          </div>

          {/* Links Columns */}
          {footerLinks.map((column, idx) => (
            <div key={idx} className="space-y-6">
              <h3 className="text-white font-semibold uppercase tracking-wider text-sm">
                {column.title}
              </h3>
              <ul className="space-y-4">
                {column.links.map((link, linkIdx) => (
                  <li key={linkIdx}>
                    <a
                      href={link.href}
                      className="hover:text-purple-400 transition-colors duration-200 flex items-center group gap-1"
                    >
                      <span className="w-0 overflow-hidden group-hover:w-2 transition-all duration-300 h-[1px] bg-purple-400 block" />
                      {link.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Section */}
        <div className="pt-8 border-t border-neutral-900 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-sm">
            © {currentYear} IELTS Wallet by <span className="text-white font-medium">Crevosys</span>. All rights reserved.
          </p>
          
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2 text-xs">
              <Globe className="w-3 h-3 text-purple-500" />
              <span>English (US)</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <MapPin className="w-3 h-3 text-purple-500" />
              <span>Dhaka, BD</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

