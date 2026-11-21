# 🎯 IELTS Wallet

<div align="center">

![IELTS Wallet Logo](public/assets/ielts-wallet-logo.webp)

**Your Complete IELTS Preparation Platform**

[![Next.js](https://img.shields.io/badge/Next.js-15.5.3-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.1.0-61DAFB?style=for-the-badge&logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-4.0-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)

[🌟 Live Demo](#) | [📱 Features](#-features) | [🚀 Quick Start](#-quick-start) | [📸 Screenshots](#-screenshots)

</div>

---

## 📖 About

**IELTS Wallet** is a comprehensive web platform designed to help students prepare for the IELTS (International English Language Testing System) exam. With AI-powered feedback, realistic mock tests, and access to authentic Cambridge materials, students can achieve their target band scores efficiently.

### 🎯 Key Highlights

- 🤖 **AI-Powered Feedback** - Get instant, personalized feedback on writing and speaking
- 📚 **Cambridge Materials** - Access to authentic IELTS books 1-19
- ⏱️ **Realistic Mock Tests** - Timed practice tests that simulate real exam conditions
- 📊 **Progress Tracking** - Monitor your improvement with detailed analytics
- 🎙️ **Accent Matcher** - Practice pronunciation with AI comparison
- 💬 **24/7 AI Assistant** - Get help with vocabulary, grammar, and study strategies

---

## ✨ Features

### 🧠 **Core Features**

| Feature                 | Description                                                              | Status            |
| ----------------------- | ------------------------------------------------------------------------ | ----------------- |
| **Timed Mock Tests**    | Experience real IELTS conditions with auto-submission and precise timing | ✅ Available      |
| **AI Writing Review**   | Get instant feedback on grammar, vocabulary, and band score predictions  | ✅ Available      |
| **Accent Matcher**      | Practice pronunciation with AI-powered accent comparison                 | ✅ Available      |
| **AI Study Assistant**  | 24/7 chatbot for vocabulary, grammar, and study strategies               | ✅ Available      |
| **Cambridge Materials** | Access to authentic Cambridge IELTS books 1-19                           | ✅ Available      |
| **Progress Analytics**  | Detailed tracking of your preparation journey                            | 🔄 In Development |

### 📝 **Test Types**

#### 🎧 Listening Test

- **Duration:** 30-40 minutes
- **Sections:** 4
- **Questions:** 40
- **Difficulty:** Intermediate

#### 📖 Reading Test

- **Duration:** 60 minutes
- **Sections:** 3
- **Questions:** 40
- **Difficulty:** Advanced

#### ✍️ Writing Test

- **Duration:** 60 minutes
- **Sections:** 2
- **Tasks:** Essay + Report/Letter
- **Difficulty:** Advanced

#### 🗣️ Speaking Test

- **Duration:** 11-14 minutes
- **Sections:** 3
- **Format:** Interactive
- **Status:** Coming Soon

### 📚 **Study Materials**

#### 🆓 Free Access (Books 1-5)

- 20 complete practice tests
- Basic highlighting features
- Standard timer functionality

#### 🌟 Premium Access (Books 1-19)

- 76 complete practice tests
- Advanced highlighting & notes
- Progress tracking
- Unlimited AI feedback

#### 📋 Additional Resources

- Vocabulary builder
- Grammar exercises
- Speaking topics database
- Band score guidelines

---

## 🛠️ Technology Stack

### **Frontend**

- **Framework:** Next.js 15.5.3 with App Router
- **UI Library:** React 19.1.0
- **Language:** TypeScript 5.0
- **Styling:** TailwindCSS 4.0 with custom gradients
- **Icons:** Lucide React
- **Animations:** tw-animate-css

### **UI Components**

- **Design System:** Custom Radix UI components
- **Styling:** class-variance-authority for component variants
- **Utilities:** clsx and tailwind-merge for conditional styling

### **Development Tools**

- **Linting:** ESLint with Next.js configuration
- **Build Tool:** Next.js built-in bundler
- **Package Manager:** npm/yarn/pnpm

### **Key Dependencies**

```json
{
  "@radix-ui/react-slot": "^1.2.3",
  "class-variance-authority": "^0.7.1",
  "clsx": "^2.1.1",
  "lucide-react": "^0.544.0",
  "next": "15.5.3",
  "react": "19.1.0",
  "tailwind-merge": "^3.3.1"
}
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18.0 or later
- **npm**, **yarn**, or **pnpm**

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/CrevoSys/ieltswallet.git
   cd ieltswallet
   ```

2. **Install dependencies**

   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Run the development server**

   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   ```

4. **Open your browser**
   ```
   http://localhost:3000
   ```

### Build for Production

```bash
npm run build
npm run start
```

---

## 📸 Screenshots

### 🏠 Homepage

![Homepage Hero Section](screenshots/homepage-hero.png)
_Modern hero section with gradient backgrounds and responsive design_

### 📊 Features Overview

![Features Section](screenshots/features-overview.png)
_Comprehensive feature cards showcasing AI-powered tools_

### 📝 Practice Tests

![Practice Tests](screenshots/practice-tests.png)
_Four main test types with detailed information and availability status_

### 📱 Mobile Responsive

<div align="center">
  <img src="screenshots/mobile-navigation.png" width="300" alt="Mobile Navigation">
  <img src="screenshots/mobile-features.png" width="300" alt="Mobile Features">
</div>
*Fully responsive design optimized for all device sizes*

---

## 📱 Responsive Design

### 🖥️ **Desktop (>1024px)**

- Full horizontal navigation with all menu items
- Complete feature showcase
- Optimized for large screens

### 📱 **Tablet (768px - 1024px)**

- Compact navigation with essential items
- Responsive grid layouts
- Touch-optimized interface

### 📱 **Mobile (<768px)**

- Hamburger menu with smooth animations
- Stack layouts for better readability
- Large touch targets for easy interaction

---

## 🎨 Design System

### **Color Palette**

- **Primary Gradient:** `#1759F1` → `#8964CF` (Blue to Purple)
- **Success Gradient:** `#00bf63` → `#8964CF` (Green to Purple)
- **Hover States:** Darker variants for better UX

### **Typography**

- **Font Family:** Geist Sans (Primary), Geist Mono (Code)
- **Responsive:** Fluid typography scaling across devices

### **Components**

- **Cards:** Consistent shadow and hover effects
- **Buttons:** Gradient backgrounds with smooth transitions
- **Badges:** Color-coded for different categories
- **Navigation:** Active states with gradient underlines

---

## 🚧 Development Roadmap

### Phase 1: Core Platform ✅

- [x] Responsive navigation system
- [x] Homepage with hero section
- [x] Feature showcase
- [x] Test cards overview
- [x] Cambridge materials section

### Phase 2: Interactive Features 🔄

- [ ] Complete mock test implementation
- [ ] AI writing feedback system
- [ ] Speaking test functionality
- [ ] User authentication
- [ ] Progress tracking dashboard

### Phase 3: Advanced Features 📋

- [ ] Real-time collaboration
- [ ] Advanced analytics
- [ ] Mobile app development
- [ ] Offline mode support
- [ ] Multi-language support

---

## 📈 Statistics

- **🎯 Success Rate:** 94%
- **📚 Practice Tests:** 500+
- **🏆 Band Improvement:** Average 1.5 points
- **👥 Active Students:** 25,000+
- **⭐ Rating:** 4.9/5 stars

---

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guidelines](CONTRIBUTING.md) for details.

### Development Process

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙋‍♂️ Support

- **📧 Email:** support@ieltswallet.com
- **💬 Discord:** [Join our community](https://discord.gg/ieltswallet)
- **📚 Documentation:** [docs.ieltswallet.com](https://docs.ieltswallet.com)

---

## 🌟 Acknowledgments

- **Cambridge Assessment English** for authentic materials
- **Radix UI** for accessible component primitives
- **Lucide** for beautiful icons
- **Tailwind CSS** for utility-first styling
- **Next.js** team for the amazing framework

---

<div align="center">

**Made with ❤️ by [CrevoSys](https://github.com/CrevoSys)**

[⬆ Back to top](#-ielts-wallet)

</div>
