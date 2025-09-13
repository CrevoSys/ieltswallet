# Contributing to IELTS Wallet

Thank you for your interest in contributing to IELTS Wallet! This document provides guidelines and information for contributors.

## 🚀 Getting Started

### Prerequisites

- Node.js 18.0 or later
- npm, yarn, or pnpm
- Git
- Basic knowledge of React, Next.js, and TypeScript

### Setup Development Environment

1. **Fork and Clone**

   ```bash
   git clone https://github.com/your-username/ieltswallet.git
   cd ieltswallet
   ```

2. **Install Dependencies**

   ```bash
   npm install
   ```

3. **Run Development Server**

   ```bash
   npm run dev
   ```

4. **Create Feature Branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

## 📝 Development Guidelines

### Code Style

- Use TypeScript for all new code
- Follow ESLint configuration
- Use Tailwind CSS for styling
- Implement responsive design (mobile-first)
- Use semantic HTML elements

### Component Structure

```
src/components/
├── ui/           # Reusable UI components
├── layout/       # Layout components
└── features/     # Feature-specific components
```

### Naming Conventions

- **Components:** PascalCase (`UserProfile.tsx`)
- **Files:** kebab-case for pages (`user-profile.tsx`)
- **Variables:** camelCase (`userName`)
- **Constants:** UPPER_SNAKE_CASE (`API_BASE_URL`)

### Git Workflow

1. **Commit Messages**

   ```
   feat: add new feature
   fix: resolve bug
   docs: update documentation
   style: formatting changes
   refactor: code restructuring
   test: add or update tests
   chore: maintenance tasks
   ```

2. **Pull Request Process**
   - Create descriptive PR title
   - Fill out PR template
   - Request review from maintainers
   - Address feedback promptly

## 🧪 Testing

### Running Tests

```bash
npm run test          # Run unit tests
npm run test:e2e      # Run end-to-end tests
npm run test:coverage # Run with coverage report
```

### Writing Tests

- Write tests for new features
- Maintain >80% code coverage
- Use React Testing Library for component tests
- Mock external dependencies

## 🎨 Design Guidelines

### UI/UX Principles

- Mobile-first responsive design
- Accessible components (WCAG 2.1 AA)
- Consistent spacing and typography
- Intuitive navigation
- Fast loading times

### Color System

- Primary: Blue to Purple gradient (`#1759F1` → `#8964CF`)
- Success: Green to Purple gradient (`#00bf63` → `#8964CF`)
- Error: Red variants
- Neutral: Gray scale

## 📋 Issue Guidelines

### Bug Reports

- Use bug report template
- Include steps to reproduce
- Provide browser/device information
- Add screenshots if applicable

### Feature Requests

- Use feature request template
- Explain use case and benefits
- Consider implementation complexity
- Discuss with maintainers first

## 🔄 Review Process

### What We Look For

- Code quality and readability
- Performance considerations
- Accessibility compliance
- Mobile responsiveness
- Test coverage
- Documentation updates

### Review Timeline

- Initial review: 1-3 business days
- Follow-up reviews: 1-2 business days
- Merge: After approval from 2+ maintainers

## 🏆 Recognition

Contributors will be:

- Added to CONTRIBUTORS.md
- Mentioned in release notes
- Invited to contributor Discord channel
- Eligible for contributor swag

## 📞 Getting Help

- **Discord:** [Join our contributor channel](https://discord.gg/ieltswallet)
- **Email:** dev@ieltswallet.com
- **Discussions:** Use GitHub Discussions for questions

## 📄 License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for helping make IELTS Wallet better! 🚀
