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

## 🎧 Listening module

Routes: `/listening` (books 10–21) → `/listening/{book}` (tests 1–4) → `/listening/{book}/{test}` (the test).
One page renders every test from `data/listening/cambridge-{book}/test-{test}.json`. Nothing in the code is book-specific.

| Piece | Where |
| --- | --- |
| Types + validation (zod) | `src/types/listening.ts` |
| Loader (shows which field is wrong) | `src/lib/listening-data.ts` |
| Answer checking + band table | `src/lib/listening.ts` (tests: `npm test`) |
| Question components | `src/components/listening/questions/` |
| Type → component map | `src/components/listening/QuestionRenderer.tsx` |
| Audio URL / signed URL | `src/lib/audio.ts`, `src/app/api/audio/route.ts` |
| Placeholder data | `npm run listening:demo` (skips files that already exist) |

**Audio.** Upload to R2 as `cambridge-{book}/test-{test}/part-{part}.mp3`. Public bucket: set
`NEXT_PUBLIC_AUDIO_BASE_URL`. Private bucket: leave it empty and set `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`,
`R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, and the player will fetch a 1-hour signed URL from `/api/audio`. To use a different file for one
part, add `"audioUrl": "https://…"` to that part. See `.env.example`.

### How to add a real test

1. Open `data/listening/cambridge-{book}/test-{test}.json` (for example `cambridge-18/test-2.json`) and replace its demo content.
2. Keep `book`, `test` and four `parts` (`"part": 1` to `4`, in order). Each part has a `groups` array.
   Groups appear on screen **in array order**, so copy them in the order the book prints them.
3. For each block in the PDF that starts "Questions X–Y", add one group. Paste the heading and instructions into
   `instruction`, using `\n` for a line break. CAPITALISED words such as "ONE WORD ONLY" are shown in bold automatically.
4. Copy the answers from the answer key at the back of the book. Every answer is an **array of accepted
   alternatives**. Matching ignores case, extra spaces and a trailing full stop. Write each variant the key allows
   (`"15th"`, `"fifteenth"`), and split optional words into separate entries (`"(the) bridge"` → `["bridge", "the bridge"]`).
5. Questions 1–40 must each appear exactly once. Run `npm run dev` and open the test. If the JSON is wrong, the page lists
   every broken field (for example `parts.1.groups.0.questions.2.options.0: must start with a capital letter`).
   Fix those first: some checks, such as a missing answer key or a duplicated number, only run once the field errors are gone.
6. Images (maps, plans) go in `public/listening/…` and are referenced as `"/listening/…"`.

The six group types, each shown as it maps from the book:

**1. `note-completion`**: notes, forms, sentences and summaries. Each gap is `{{n}}`. Lines starting `# ` are headings, `- ` are bullets.
```json
{
  "type": "note-completion",
  "instruction": "Questions 1–5. Complete the notes below.\nWrite ONE WORD AND/OR A NUMBER for each answer.",
  "title": "Hotel Booking Form",
  "content": "Name: Mrs {{1}}\nRoom: {{2}} room\n\n# Extras\n- Breakfast at {{3}} am\n- Parking costs £{{4}} a night\n- Leaving on {{5}}",
  "answers": { "1": ["Smith"], "2": ["double"], "3": ["7.30", "7:30"], "4": ["12"], "5": ["Friday"] }
}
```

**2. `table-completion`**: `columns` are the header cells and each `rows` entry is one table row. A cell can hold any number of `{{n}}`.
```json
{
  "type": "table-completion",
  "instruction": "Questions 6–8. Complete the table below.\nWrite ONE WORD ONLY for each answer.",
  "columns": ["Tour", "Starts at", "Includes"],
  "rows": [["City walk", "{{6}}", "free {{7}}"], ["River trip", "the pier", "a {{8}} on board"]],
  "answers": { "6": ["museum"], "7": ["map"], "8": ["lunch"] }
}
```

**3. `mcq`**: one answer from A/B/C. Each option starts with its letter.
```json
{
  "type": "mcq",
  "instruction": "Questions 11–12. Choose the correct letter, A, B or C.",
  "questions": [
    { "id": 11, "text": "The museum was built in", "options": ["A 1850.", "B 1902.", "C 1925."], "answer": ["B"] },
    { "id": 12, "text": "Visitors must", "options": ["A book ahead.", "B pay cash.", "C leave bags."], "answer": ["A"] }
  ]
}
```

**4. `checkbox`**: "Choose TWO/THREE letters". `ids` are the question numbers, and `max` equals the number of ids and of letters in `answer`.
Each correct letter earns one mark, in any order.
```json
{
  "type": "checkbox",
  "instruction": "Questions 21 and 22. Choose TWO letters, A–E.",
  "ids": [21, 22],
  "max": 2,
  "text": "Which TWO problems did the students mention?",
  "options": ["A cost", "B time", "C noise", "D distance", "E weather"],
  "answer": ["B", "D"]
}
```

**5. `matching`**: the lettered box goes in `options`, and each numbered item gets a letter dropdown.
```json
{
  "type": "matching",
  "instruction": "Questions 25–27. What does the speaker say about each place?\nChoose THREE answers from the box and write the correct letter, A–E, next to Questions 25–27.",
  "optionsTitle": "Comments",
  "options": ["A too crowded", "B good value", "C hard to reach", "D recently reopened", "E closed in winter"],
  "questions": [
    { "id": 25, "text": "The castle", "answer": ["D"] },
    { "id": 26, "text": "The market", "answer": ["A"] },
    { "id": 27, "text": "The lighthouse", "answer": ["C"] }
  ]
}
```
For a flowchart ("Complete the flowchart below"), add `"flowchart": true` and a `title`: the questions are then drawn as boxed steps joined by arrows.

**6. `map`**: a map, plan or diagram image with the letters printed on it, and one question per label.
```json
{
  "type": "map",
  "instruction": "Questions 15–17. Label the map below.\nWrite the correct letter, A–H, next to Questions 15–17.",
  "title": "Greenfield Park",
  "image": "/listening/cambridge-18-test-2-map.png",
  "options": ["A", "B", "C", "D", "E", "F", "G", "H"],
  "questions": [
    { "id": 15, "text": "Café", "answer": ["F"] },
    { "id": 16, "text": "Bike hire", "answer": ["B"] },
    { "id": 17, "text": "Toilets", "answer": ["H"] }
  ]
}
```

`data/listening/cambridge-21/test-1.json` is a complete worked example that uses all six types.
A group with a `type` the app doesn't know shows a warning box on the page instead of crashing it.
To add a new type, add its zod schema to `BY_TYPE` in `src/types/listening.ts`, write the component, and register it in `QuestionRenderer.tsx`.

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

The day-by-day plan, the "done" checklist for each test, and a log of every commit are in **[PROGRESS.md](PROGRESS.md)**.

| Phase | Dates (est.) | Status |
| --- | --- | --- |
| Core platform, auth, payments, dashboard, AI writing and speaking tools | to Nov 2026 | ✅ Done |
| 1. Listening content, Cambridge 10–21 (48 tests) | 5 – 8 Dec 2026 | 🔄 46 / 48 (C21, C20, C19, C18, C17, C16, C15, C14, C13, C12, C11, C10 T1–T2) |
| 2. Listening wrap-up: QA, cleanup, PR | 9 – 10 Dec | ⏳ |
| 3. Reading: engine and Cambridge 10–21 | 11 Dec – 10 Jan 2027 | ⏳ |
| 4. Writing: Cambridge Task 1 and 2 with AI scoring | 11 – 25 Jan | ⏳ |
| 5. Speaking: Cambridge Parts 1–3 with AI examiner | 26 Jan – 10 Feb | ⏳ |
| 6. Full mock tests and progress analytics | 11 – 24 Feb | ⏳ |
| 7. Launch hardening | 25 Feb – 7 Mar | ⏳ |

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
