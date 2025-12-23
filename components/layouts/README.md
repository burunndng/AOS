# Sidebar and MainLayout Components

## Overview
This directory contains reusable layout components for responsive sidebar navigation.

## Components

### Sidebar.tsx
A responsive sidebar component that:
- Is permanently visible on desktop (md+ breakpoints)
- Slides in from the left on mobile with an overlay backdrop
- Includes a close button for mobile
- Supports accessible ARIA attributes

**Props:**
- `open: boolean` - Controls whether the sidebar is visible (used for mobile)
- `onClose: () => void` - Callback when the sidebar should be closed
- `className?: string` - Additional CSS classes

### MainLayout.tsx
A complete page layout that includes:
- A sticky header with hamburger menu (mobile only)
- Integrated Sidebar component (permanent on desktop, toggleable on mobile)
- Main content area with responsive padding

**Props:**
- `children: React.ReactNode` - The main content to render

## Usage

```tsx
import MainLayout from './components/layouts/MainLayout';

function App() {
  return (
    <MainLayout>
      <YourContent />
    </MainLayout>
  );
}
```

## Note on Integration

The main `App.tsx` already implements a mobile-toggleable sidebar using `NavSidebar` component with similar functionality. These components (Sidebar and MainLayout) provide an alternative, standalone implementation of the same pattern.

To integrate MainLayout into the existing app, you would need to:
1. Replace the existing sidebar logic in App.tsx with MainLayout
2. Migrate NavSidebar navigation items to the new Sidebar component
3. Ensure all existing functionality is preserved

Since the existing implementation is already working well, these components serve as:
- A reference implementation of responsive sidebar patterns
- Reusable components for new pages or sections
- A demonstration of accessible sidebar design
