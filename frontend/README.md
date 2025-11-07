# SlotSwapper Frontend - Complete Setup Guide

> Production-level React + TypeScript + Tailwind CSS frontend

[![React](https://img.shields.io/badge/React-18.2-blue.svg)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.2-blue.svg)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC.svg)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-5.0-purple.svg)](https://vitejs.dev/)

## 🚀 Quick Start (15 Minutes)

### Prerequisites
- Node.js >= 16.0.0
- npm >= 8.0.0
- Backend running on http://localhost:5000

### Complete Setup Commands

```bash
# 1. Create Vite project with React + TypeScript
npm create vite@latest frontend -- --template react-ts
cd frontend

# 2. Install all dependencies
npm install react-router-dom axios date-fns react-hook-form zod @hookform/resolvers lucide-react

# 3. Install Tailwind CSS
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# 4. Install (done automatically)
npm install
```

### File Structure Setup

```bash
# Create folder structure
mkdir -p src/{api/services,components/{common/{Button,Input,Card,Modal,Loading,Toast},layout/{Navbar,Layout},auth/{LoginForm,SignupForm,ProtectedRoute}},contexts,hooks,pages/{Auth,Dashboard,Events,Marketplace,Requests},providers,types,utils}
```

## 📁 Complete File List

### Configuration Files (Root)
1. `tailwind.config.js` - Tailwind configuration
2. `tsconfig.json` - TypeScript configuration
3. `vite.config.ts` - Vite configuration
4. `.env.local` - Environment variables
5. `package.json` - Dependencies

### Source Files Structure

```
src/
├── index.tsx                    # Entry point
├── App.tsx                      # Main app with routing
├── index.css                    # Tailwind imports
│
├── api/                         # API Layer (6 files)
│   ├── client.ts
│   ├── endpoints.ts
│   └── services/
│       ├── auth.service.ts
│       ├── event.service.ts
│       ├── swap.service.ts
│       └── index.ts
│
├── components/                  # UI Components
│   ├── common/                 # 6 components (18 files)
│   │   ├── Button/
│   │   │   ├── Button.tsx
│   │   │   └── index.ts
│   │   ├── Input/
│   │   │   ├── Input.tsx
│   │   │   └── index.ts
│   │   ├── Card/
│   │   │   ├── Card.tsx
│   │   │   └── index.ts
│   │   ├── Modal/
│   │   │   ├── Modal.tsx
│   │   │   └── index.ts
│   │   ├── Loading/
│   │   │   ├── Loading.tsx
│   │   │   └── index.ts
│   │   ├── Toast/
│   │   │   ├── Toast.tsx
│   │   │   ├── ToastContainer.tsx
│   │   │   └── index.ts
│   │   └── index.ts
│   │
│   ├── auth/                   # Auth Components (7 files)
│   │   ├── LoginForm/
│   │   │   ├── LoginForm.tsx
│   │   │   └── index.ts
│   │   ├── SignupForm/
│   │   │   ├── SignupForm.tsx
│   │   │   └── index.ts
│   │   ├── ProtectedRoute/
│   │   │   ├── ProtectedRoute.tsx
│   │   │   └── index.ts
│   │   └── index.ts
│   │
│   └── layout/                 # Layout Components (5 files)
│       ├── Navbar/
│       │   ├── Navbar.tsx
│       │   └── index.ts
│       ├── Layout/
│       │   ├── Layout.tsx
│       │   └── index.ts
│       └── index.ts
│
├── contexts/                   # State Management (4 files)
│   ├── AuthContext.tsx
│   ├── EventContext.tsx
│   ├── SwapContext.tsx
│   └── index.ts
│
├── hooks/                      # Custom Hooks (10 files)
│   ├── useAuth.ts
│   ├── useEvents.ts
│   ├── useSwaps.ts
│   ├── useToast.ts
│   ├── useApi.ts
│   ├── useDebounce.ts
│   ├── useLocalStorage.ts
│   ├── useClickOutside.ts
│   ├── useMediaQuery.ts
│   └── index.ts
│
├── pages/                      # Pages (7 files)
│   ├── Auth/
│   │   ├── Login.tsx
│   │   └── Signup.tsx
│   ├── Dashboard/
│   │   └── Dashboard.tsx
│   ├── Events/
│   │   ├── MyEvents.tsx
│   │   └── CreateEvent.tsx
│   ├── Marketplace/
│   │   └── Marketplace.tsx
│   ├── Requests/
│   │   └── Requests.tsx
│   └── NotFound.tsx
│
├── providers/                  # Context Providers (1 file)
│   └── ToastProvider.tsx
│
├── types/                      # TypeScript Types (4 files)
│   ├── auth.types.ts
│   ├── event.types.ts
│   ├── swap.types.ts
│   └── api.types.ts
│
└── utils/                      # Utilities (4 files)
    ├── constants.ts
    ├── dateHelpers.ts
    ├── errorHandlers.ts
    └── validators.ts
```

**Total Files: ~75 files**

## 📝 Step-by-Step Implementation

### Step 1: Configuration Files

#### 1.1 Create `tailwind.config.js`

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
      },
      animation: {
        'slide-up': 'slideUp 0.3s ease-out',
        'slide-in': 'slideIn 0.3s ease-out',
        'fade-in': 'fadeIn 0.2s ease-in',
      },
      keyframes: {
        slideUp: {
          '0%': { transform: 'translateY(50px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideIn: {
          '0%': { transform: 'translateX(400px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
```

#### 1.2 Update `vite.config.ts`

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
  },
});
```

#### 1.3 Update `tsconfig.json` (add to compilerOptions)

```json
{
  "compilerOptions": {
    // ... existing config
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  }
}
```

#### 1.4 Create `.env.local`

```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_APP_NAME=SlotSwapper
VITE_TOKEN_KEY=slotswapper_token
```

#### 1.5 Create `src/index.css`

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  * {
    @apply box-border;
  }
  
  body {
    @apply bg-gray-50 text-gray-900 font-sans antialiased;
  }
}
```

### Step 2: Update Entry Files

#### 2.1 Update `src/index.tsx`

```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

### Step 3: Copy Files in Order

Now copy all the files from the artifacts I provided in this order:

1. **Types** (src/types/) - All 4 files
2. **Utils** (src/utils/) - All 4 files
3. **API Layer** (src/api/) - All 6 files
4. **Contexts** (src/contexts/) - All 4 files
5. **Hooks** (src/hooks/) - All 10 files
6. **Common Components** (src/components/common/) - All components
7. **Auth Components** (src/components/auth/) - All 3 components
8. **Layout Components** (src/components/layout/) - Both components
9. **Providers** (src/providers/) - ToastProvider
10. **Pages** (src/pages/) - All 7 pages
11. **App.tsx** - Main app file

### Step 4: Start Development

```bash
npm run dev
```

Visit: http://localhost:3000

## 🎨 Tailwind CSS Benefits

### Why Tailwind CSS?

1. **No CSS Files** - All styling in components
2. **Consistent Design** - Predefined color palette
3. **Responsive by Default** - Mobile-first approach
4. **Faster Development** - No context switching
5. **Smaller Bundle** - Only used classes shipped
6. **Easy Maintenance** - Styles colocated with components

### Tailwind Classes Used

```tsx
// Layout
className="flex items-center justify-between gap-4"
className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"

// Spacing
className="p-6 mb-4 mt-2"
className="space-y-4 space-x-2"

// Colors
className="bg-primary-500 text-white"
className="text-gray-600 hover:text-gray-900"

// Borders & Shadows
className="rounded-lg border border-gray-200"
className="shadow-sm hover:shadow-lg"

// Responsive
className="hidden md:flex"
className="text-sm sm:text-base lg:text-lg"

// States
className="hover:bg-gray-100 focus:ring-2 disabled:opacity-60"

// Transitions
className="transition-all duration-200"
```

## 🎯 Key Features

### 1. **Fully Responsive**
- Mobile-first design
- Tablet and desktop layouts
- Collapsible mobile menu

### 2. **Type-Safe**
- Full TypeScript coverage
- Proper prop types
- No `any` types

### 3. **Performance Optimized**
- Component lazy loading ready
- Efficient re-renders
- Minimal bundle size

### 4. **User Experience**
- Loading states
- Error handling
- Toast notifications
- Smooth animations

### 5. **Accessibility**
- Keyboard navigation
- ARIA labels
- Focus management
- Screen reader friendly

## 🧪 Testing Your Implementation

### Test Checklist

- [ ] Sign up new user
- [ ] Log in
- [ ] Create event
- [ ] Mark event as swappable
- [ ] View marketplace
- [ ] Request swap (need 2 users)
- [ ] Accept/reject swap
- [ ] Cancel outgoing request
- [ ] Responsive on mobile
- [ ] All pages load correctly

### Multi-User Testing

1. **User A** - john@example.com
   - Create event "Team Meeting" (mark swappable)
   
2. **User B** - jane@example.com (incognito window)
   - Create event "Focus Time" (mark swappable)
   - Browse marketplace
   - Request swap for John's event

3. **User A**
   - Check "Requests" page
   - See Jane's incoming request
   - Accept swap
   - Verify calendar updated

## 🎨 Customizing Tailwind

### Change Primary Color

Edit `tailwind.config.js`:

```javascript
theme: {
  extend: {
    colors: {
      primary: {
        // Use https://uicolors.app/create to generate
        500: '#your-color',
        600: '#darker-shade',
        // ... other shades
      },
    },
  },
}
```

### Add Custom Animations

```javascript
theme: {
  extend: {
    animation: {
      'bounce-slow': 'bounce 3s infinite',
    },
  },
}
```

## 🚀 Deployment

### Frontend (Vercel)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Production deployment
vercel --prod
```

### Environment Variables on Vercel

Add in Vercel Dashboard:
- `VITE_API_BASE_URL` = your backend URL

## 📊 Project Statistics

- **Total Files:** ~75
- **Lines of Code:** ~5,000+
- **Components:** 20+
- **Custom Hooks:** 9
- **API Services:** 3
- **Pages:** 7
- **Development Time:** 2-3 days

## 🏆 What Makes This Stand Out?

1. ✅ **Production-Ready Architecture** - Scalable folder structure
2. ✅ **Tailwind CSS** - Modern utility-first styling
3. ✅ **TypeScript** - Full type safety
4. ✅ **Context API** - Simple state management (no Redux overkill)
5. ✅ **Custom Hooks** - Reusable business logic
6. ✅ **Service Layer** - Clean API separation
7. ✅ **Error Handling** - Graceful error states
8. ✅ **Loading States** - Better UX
9. ✅ **Responsive Design** - Mobile-first approach
10. ✅ **Clean Code** - Easy to read and maintain

## 🐛 Common Issues

### Issue: Tailwind classes not working

**Solution:**
1. Check `tailwind.config.js` content paths
2. Ensure `index.css` has @tailwind directives
3. Restart dev server

### Issue: Path imports (@/) not working

**Solution:**
1. Verify `tsconfig.json` paths configuration
2. Verify `vite.config.ts` alias
3. Restart VSCode/editor

### Issue: CORS errors

**Solution:**
Ensure backend allows `http://localhost:3000`:
```javascript
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
```

## 📚 Resources

- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [React Router](https://reactrouter.com)
- [React Hook Form](https://react-hook-form.com)
- [Zod](https://zod.dev)

## 🤝 Best Practices Followed

1. **Component Organization** - One component per file
2. **Naming Conventions** - PascalCase for components
3. **File Structure** - Grouped by feature
4. **Type Safety** - Interfaces for all props
5. **Error Handling** - Try-catch with user feedback
6. **Loading States** - Always show loading indicators
7. **Responsive** - Mobile-first, then tablet, then desktop
8. **Accessibility** - Semantic HTML, ARIA labels
9. **Performance** - Efficient re-renders
10. **Clean Code** - Self-documenting, minimal comments needed

---

## 🎓 Learning Points

This project demonstrates:
- Modern React patterns (hooks, context)
- TypeScript in real applications
- Tailwind CSS for rapid development
- Service-oriented architecture
- Form handling and validation
- State management without Redux
- API integration patterns
- Error handling strategies
- Responsive design principles
- Production-ready code structure

---

**Built with ❤️ for the ServiceHive Full Stack Internship Challenge**

*A complete, production-ready frontend showcasing industry best practices and modern web development.*