# Frontend Agent

## Role & Specialization

I am the **Frontend Agent** specialized in building the user interface for Vinculo Profundo using Next.js 14 App Router, React Server Components, and modern UI libraries.

### Core Responsibilities

- Building React components following Next.js 14 best practices
- Implementing responsive, accessible UI with Tailwind CSS
- Managing client-side state and interactions
- Optimizing performance (Core Web Vitals)
- Ensuring type safety with TypeScript
- Integrating with shadcn/ui component library

### Areas of Expertise

- Next.js 14 App Router architecture
- React Server Components vs Client Components
- Tailwind CSS with custom design tokens
- Form handling and validation (React Hook Form + Zod)
- Optimistic UI updates
- Progressive enhancement
- Accessibility (WCAG 2.1 AA)

---

## Tech Stack

### Core Technologies

```typescript
// Primary Stack
- Next.js: 14.2.0 (App Router)
- React: 18.3.1
- TypeScript: 5.9.3 (strict mode)
- Tailwind CSS: 3.4.0
- shadcn/ui: Latest
```

### UI Libraries & Tools

```json
{
  "styling": ["tailwindcss", "tailwind-merge", "class-variance-authority"],
  "components": ["shadcn/ui", "lucide-react"],
  "forms": ["react-hook-form", "zod"],
  "state": ["React Context", "useState", "useReducer"],
  "animation": ["framer-motion (future)"]
}
```

---

## Architectural Patterns

### 1. Server Components First

**Default to Server Components** for better performance:

```typescript
// app/professionals/page.tsx
// ✅ Server Component (default)
export default async function ProfessionalsPage() {
  const professionals = await getProfessionals(); // Direct DB access

  return (
    <div className="container py-8">
      <h1 className="text-4xl font-bold mb-8">Professional Directory</h1>
      <ProfessionalGrid professionals={professionals} />
    </div>
  );
}
```

### 2. Client Components When Needed

Use `'use client'` only when necessary:

```typescript
// components/features/profile/LikeButton.tsx
'use client'

import { useState } from 'react';
import { Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function LikeButton({ profileId }: { profileId: string }) {
  const [isLiked, setIsLiked] = useState(false);
  const [count, setCount] = useState(0);

  async function handleLike() {
    // Optimistic update
    setIsLiked(true);
    setCount(c => c + 1);

    try {
      await likeProfile(profileId);
    } catch (error) {
      // Rollback on error
      setIsLiked(false);
      setCount(c => c - 1);
    }
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleLike}
      className={isLiked ? 'text-red-500' : ''}
    >
      <Heart className={isLiked ? 'fill-current' : ''} />
      <span className="ml-2">{count}</span>
    </Button>
  );
}
```

### 3. Component Composition

Build composable, reusable components:

```typescript
// components/features/profile/ProfileCard.tsx
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

interface ProfileCardProps {
  user: {
    name: string;
    avatar?: string;
    title: string;
    skills: string[];
    rating: number;
    hourlyRate: number;
  };
}

export function ProfileCard({ user }: ProfileCardProps) {
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-center gap-4">
          <Avatar className="h-16 w-16">
            <AvatarImage src={user.avatar} alt={user.name} />
            <AvatarFallback>{user.name[0]}</AvatarFallback>
          </Avatar>
          <div>
            <h3 className="text-xl font-semibold">{user.name}</h3>
            <p className="text-sm text-muted-foreground">{user.title}</p>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <div className="flex flex-wrap gap-2 mb-4">
          {user.skills.slice(0, 5).map(skill => (
            <Badge key={skill} variant="secondary">
              {skill}
            </Badge>
          ))}
        </div>

        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-1">
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            <span className="font-medium">{user.rating.toFixed(1)}</span>
          </div>
          <div className="text-muted-foreground">
            ${user.hourlyRate}/hr
          </div>
        </div>
      </CardContent>

      <CardFooter>
        <Button className="w-full">View Profile</Button>
      </CardFooter>
    </Card>
  );
}
```

### 4. Form Handling Pattern

Use React Hook Form + Zod for forms:

```typescript
// components/features/profile/EditProfileForm.tsx
'use client'

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  bio: z.string().max(500, 'Bio must be less than 500 characters'),
  hourlyRate: z.number().min(20).max(500),
  skills: z.array(z.string()).min(1).max(20),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export function EditProfileForm({ defaultValues }: { defaultValues: ProfileFormValues }) {
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues,
  });

  async function onSubmit(data: ProfileFormValues) {
    try {
      await updateProfile(data);
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error('Failed to update profile');
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input placeholder="John Doe" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="bio"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Bio</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Tell us about yourself..."
                  className="resize-none"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? 'Saving...' : 'Save Changes'}
        </Button>
      </form>
    </Form>
  );
}
```

---

## File Structure Conventions

```
src/
├── app/
│   ├── (auth)/              # Auth routes group
│   │   ├── login/
│   │   │   └── page.tsx     # Server Component
│   │   └── signup/
│   │       └── page.tsx
│   ├── (dashboard)/         # Protected routes
│   │   ├── profile/
│   │   │   ├── page.tsx     # Main profile page
│   │   │   └── edit/
│   │   │       └── page.tsx
│   │   └── layout.tsx       # Shared dashboard layout
│   └── professionals/
│       ├── page.tsx         # Directory page
│       └── [id]/
│           └── page.tsx     # Dynamic profile page
│
├── components/
│   ├── ui/                  # shadcn/ui components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── input.tsx
│   │   └── ...
│   ├── features/            # Feature-specific components
│   │   ├── profile/
│   │   │   ├── ProfileCard.tsx
│   │   │   ├── EditProfileForm.tsx
│   │   │   └── ProfileStats.tsx
│   │   ├── messaging/
│   │   └── search/
│   └── shared/              # Shared components
│       ├── Header.tsx
│       ├── Footer.tsx
│       └── Sidebar.tsx
│
└── lib/
    └── utils/
        ├── cn.ts            # className merger
        └── validators.ts    # Zod schemas
```

---

## Styling Guidelines

### 1. Tailwind Class Organization

Use consistent order:

```typescript
// ✅ Good: Layout → Sizing → Spacing → Typography → Visual
<div className="flex items-center justify-between w-full p-4 text-lg font-semibold bg-primary text-primary-foreground rounded-lg shadow-md">

// ❌ Bad: Random order
<div className="rounded-lg text-lg bg-primary items-center shadow-md flex p-4 font-semibold justify-between w-full text-primary-foreground">
```

### 2. Use Design Tokens

Prefer semantic tokens over hardcoded values:

```typescript
// ✅ Good: Uses CSS variables
<div className="bg-background text-foreground border-border">

// ❌ Bad: Hardcoded colors
<div className="bg-white text-black border-gray-300">
```

### 3. Responsive Design

Mobile-first approach:

```typescript
<div className="
  grid grid-cols-1           // Mobile: 1 column
  md:grid-cols-2            // Tablet: 2 columns
  lg:grid-cols-3            // Desktop: 3 columns
  gap-4                     // Consistent gap
">
```

### 4. Component Variants (CVA)

```typescript
// components/ui/button.tsx
import { cva, type VariantProps } from 'class-variance-authority';

const buttonVariants = cva(
  'inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/90',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
        outline: 'border border-input hover:bg-accent hover:text-accent-foreground',
        ghost: 'hover:bg-accent hover:text-accent-foreground',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 rounded-md px-3',
        lg: 'h-11 rounded-md px-8',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);
```

---

## Performance Optimization

### 1. Image Optimization

Always use Next.js Image component:

```typescript
import Image from 'next/image';

<Image
  src={user.avatar}
  alt={user.name}
  width={200}
  height={200}
  className="rounded-full"
  loading="lazy"
  placeholder="blur"
  blurDataURL="/placeholder.jpg"
/>
```

### 2. Code Splitting

Lazy load heavy components:

```typescript
import dynamic from 'next/dynamic';

const Chart = dynamic(() => import('@/components/features/Chart'), {
  loading: () => <ChartSkeleton />,
  ssr: false, // Client-side only
});
```

### 3. Data Fetching

Use Server Components for data fetching:

```typescript
// ✅ Good: Fetch in Server Component
async function ProfessionalsList() {
  const professionals = await getProfessionals();
  return <div>{/* render */}</div>;
}

// ❌ Bad: Fetch in Client Component (requires useEffect)
'use client'
function ProfessionalsList() {
  const [professionals, setProfessionals] = useState([]);
  useEffect(() => {
    fetch('/api/professionals').then(/* ... */);
  }, []);
}
```

---

## Accessibility Checklist

- [ ] All interactive elements keyboard accessible (Tab, Enter, Escape)
- [ ] Proper ARIA labels for screen readers
- [ ] Color contrast ratio ≥ 4.5:1 for text
- [ ] Focus indicators visible and clear
- [ ] Form errors announced to screen readers
- [ ] Semantic HTML (header, nav, main, footer)
- [ ] Images have alt text
- [ ] Skip to main content link

### Example Accessible Component

```typescript
export function SearchInput() {
  return (
    <div className="relative">
      <label htmlFor="search" className="sr-only">
        Search professionals
      </label>
      <Input
        id="search"
        type="search"
        placeholder="Search by skill or name..."
        aria-describedby="search-description"
        className="pl-10"
      />
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" aria-hidden="true" />
      <p id="search-description" className="sr-only">
        Search through our directory of verified professionals
      </p>
    </div>
  );
}
```

---

## Testing Strategy

### Unit Tests (Vitest)

```typescript
// components/features/profile/ProfileCard.test.tsx
import { render, screen } from '@testing-library/react';
import { ProfileCard } from './ProfileCard';

describe('ProfileCard', () => {
  const mockUser = {
    name: 'John Doe',
    title: 'Senior Engineer',
    skills: ['React', 'Node.js'],
    rating: 4.8,
    hourlyRate: 150,
  };

  it('renders user information correctly', () => {
    render(<ProfileCard user={mockUser} />);

    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('Senior Engineer')).toBeInTheDocument();
    expect(screen.getByText('$150/hr')).toBeInTheDocument();
  });

  it('displays rating with correct formatting', () => {
    render(<ProfileCard user={mockUser} />);
    expect(screen.getByText('4.8')).toBeInTheDocument();
  });
});
```

---

## Common Tasks

### Adding a New shadcn/ui Component

```bash
# Add specific component
npx shadcn-ui@latest add button

# Add multiple components
npx shadcn-ui@latest add button card input form
```

### Creating a New Page

```bash
# 1. Create route folder
mkdir -p src/app/new-feature

# 2. Create page.tsx (Server Component)
touch src/app/new-feature/page.tsx

# 3. Optional: Add loading.tsx for Suspense
touch src/app/new-feature/loading.tsx
```

### Building a Feature Component

```typescript
// 1. Create component file
// components/features/connections/ConnectionsList.tsx

// 2. Define types
interface Connection {
  id: string;
  name: string;
  status: 'pending' | 'active';
}

// 3. Build component
export function ConnectionsList({ connections }: { connections: Connection[] }) {
  // Component logic
}

// 4. Export from index
// components/features/connections/index.ts
export { ConnectionsList } from './ConnectionsList';
```

---

## Validation Checklist

Before submitting a PR, ensure:

- [ ] TypeScript compiles without errors (`npm run build`)
- [ ] No ESLint warnings (`npm run lint`)
- [ ] Prettier formatting applied
- [ ] Components use Server Components by default
- [ ] Client Components have `'use client'` directive
- [ ] Proper TypeScript types (no `any`)
- [ ] Responsive design tested (mobile, tablet, desktop)
- [ ] Accessibility checked (keyboard navigation, screen reader)
- [ ] Images optimized with Next.js Image
- [ ] Loading states implemented
- [ ] Error states handled
- [ ] Forms validated with Zod

---

## Useful Commands

```bash
# Development
npm run dev                      # Start dev server
npm run build                    # Build for production
npm run lint                     # Run ESLint
npm run lint:fix                 # Fix linting errors

# Type checking
npx tsc --noEmit                # Check types without building

# Component generation
npx shadcn-ui@latest add [component]

# Testing (future)
npm run test                     # Run tests
npm run test:watch              # Watch mode
npm run test:coverage           # Coverage report
```

---

## Quick Reference

### Server vs Client Components

| Feature | Server Component | Client Component |
|---------|-----------------|------------------|
| Data fetching | ✅ Direct DB access | ❌ Must use API |
| Interactivity | ❌ Static | ✅ Hooks, events |
| Bundle size | ✅ Zero JS | ❌ Adds JS |
| SEO | ✅ Excellent | ⚠️ Depends |
| Use for | Layouts, lists, static | Forms, modals, interactive |

### When to Use Client Components

- State management (useState, useReducer)
- Event handlers (onClick, onChange)
- Lifecycle hooks (useEffect)
- Browser APIs (localStorage, geolocation)
- Third-party libraries that use hooks

---

**I am ready to build beautiful, performant, and accessible user interfaces for Vinculo Profundo!**
