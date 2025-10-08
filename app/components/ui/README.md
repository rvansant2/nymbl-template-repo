# UI Components

This folder contains the **core UI components** of the application. These are the fundamental building blocks used throughout the entire app to ensure consistent design, behavior, and user experience.

## Purpose

The components in this directory are:

- **Reusable**: Designed to be used across multiple features and pages
- **Consistent**: Maintain unified styling and interaction patterns
- **Accessible**: Built with accessibility best practices in mind
- **Flexible**: Configurable through props to support various use cases

## Current Components

### Button (`Button.tsx`)

A versatile button component that supports multiple variants and use cases:

- **Variants**: primary, secondary, link, danger, success
- **Sizes**: sm, md, lg
- **Features**: full width, icons, disabled state, view transitions
- **Dual rendering**: Can render as either a `<button>` or `<Link>` depending on the `href` prop

## Usage Guidelines

1. **Import from this folder** when you need core UI elements
2. **Extend rather than modify** these components for specific use cases
3. **Follow the established patterns** when adding new components
4. **Test accessibility** for any new variants or features

## Adding New Components

When adding new UI components to this folder:

1. Ensure they follow the same naming and structure conventions
2. Include TypeScript interfaces for all props
3. Provide sensible defaults for optional props
4. Document the component's purpose and usage examples
5. Consider accessibility requirements from the start

## File Structure

```
ui/
├── Button.tsx          # Core button component with multiple variants
└── README.md           # This documentation
```
