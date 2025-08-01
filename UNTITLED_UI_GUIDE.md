# Untitled UI Integration Guide

This guide shows how to use Untitled UI components and icons in our slide deck editor application.

## 🎨 Available Components

### 1. Untitled UI Buttons

We've created a custom `UntitledButton` component that follows the Untitled UI design system:

```tsx
import { UntitledButton } from '@/components/ui/untitled-button';

// Primary buttons with different sizes
<UntitledButton color="primary" size="sm">Button sm</UntitledButton>
<UntitledButton color="primary" size="md">Button md</UntitledButton>
<UntitledButton color="primary" size="lg">Button lg</UntitledButton>
<UntitledButton color="primary" size="xl">Button xl</UntitledButton>
```

#### Available Colors:
- `primary` - Blue theme
- `secondary` - Gray theme  
- `success` - Green theme
- `warning` - Yellow theme
- `error` - Red theme
- `info` - Indigo theme

#### Available Sizes:
- `sm` - Small (32px height)
- `md` - Medium (40px height)
- `lg` - Large (48px height)
- `xl` - Extra Large (56px height)

#### Available Variants:
- `solid` - Filled background (default)
- `outline` - Bordered with transparent background
- `ghost` - Transparent with hover effects

## 🎯 Usage Examples

### Basic Button Usage
```tsx
// Primary action button
<UntitledButton color="primary" size="md" onClick={handleAction}>
  Generate Slides
</UntitledButton>

// Secondary action button
<UntitledButton color="secondary" variant="outline" size="md">
  Cancel
</UntitledButton>

// Success button for confirmations
<UntitledButton color="success" size="md">
  Save Changes
</UntitledButton>

// Error button for destructive actions
<UntitledButton color="error" variant="outline" size="md">
  Delete Slide
</UntitledButton>
```

### Disabled States
```tsx
<UntitledButton color="primary" size="md" disabled>
  Loading...
</UntitledButton>
```

## 🔗 Integration with Slide Deck Editor

We've integrated Untitled UI buttons into our slide deck editor:

1. **Generate Slides Button** - Uses primary color for main actions
2. **Submit for Review Button** - Uses primary color for important actions
3. **Demo Page** - Shows all button variants and colors

## 📱 Demo Page

Visit `/untitled-demo` to see all available button variants, colors, and sizes in action.

## 🎨 Design System Benefits

### Consistent Styling
- All buttons follow the same design patterns
- Consistent spacing, typography, and colors
- Proper hover and focus states

### Accessibility
- Proper focus indicators
- Screen reader support
- Keyboard navigation

### Responsive Design
- Buttons scale appropriately on different screen sizes
- Touch-friendly sizing on mobile devices

## 🚀 Future Enhancements

### Planned Components
1. **Untitled UI Icons** - Replace Lucide icons with Untitled UI icons
2. **Form Components** - Input fields, selects, checkboxes
3. **Navigation Components** - Breadcrumbs, tabs, pagination
4. **Feedback Components** - Alerts, toasts, modals
5. **Data Display** - Tables, cards, lists

### Icon Integration
```tsx
// Future implementation with Untitled UI icons
import { 
  Home01,
  Eye,
  ChevronRight,
  Plus,
  Trash01,
  Settings01
} from '@untitledui-icons/react';
```

## 📚 Resources

- [Untitled UI Icons](https://www.untitledui.com/resources/icons)
- [Untitled UI File Icons](https://www.untitledui.com/resources/file-icons)
- [Untitled UI Social Buttons](https://www.untitledui.com/react/components/social-buttons)
- [Untitled UI React Components](https://www.untitledui.com/react)

## 🛠️ Development

### Adding New Components
1. Create component in `client/src/components/ui/`
2. Follow Untitled UI design patterns
3. Add proper TypeScript types
4. Include accessibility features
5. Add to demo page for testing

### Styling Guidelines
- Use Tailwind CSS classes
- Follow Untitled UI color palette
- Maintain consistent spacing (4px grid)
- Use proper typography scale
- Include hover and focus states

## 🎯 Best Practices

1. **Consistency** - Always use the same component for similar actions
2. **Accessibility** - Include proper ARIA labels and keyboard support
3. **Performance** - Use proper React patterns (memo, callbacks)
4. **Testing** - Test all variants and states
5. **Documentation** - Keep this guide updated with new components

## 🔄 Migration Strategy

### Phase 1: Buttons ✅
- [x] Create UntitledButton component
- [x] Integrate into slide deck editor
- [x] Create demo page

### Phase 2: Icons (Next)
- [ ] Install Untitled UI icons package
- [ ] Replace Lucide icons systematically
- [ ] Update all icon imports

### Phase 3: Advanced Components
- [ ] Form components
- [ ] Navigation components
- [ ] Feedback components
- [ ] Data display components

This guide will be updated as we add more Untitled UI components to our application. 