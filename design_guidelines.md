# VCard QR Code Generator - Design Guidelines

## Design Approach
**System**: Material Design principles for form-focused utility applications
**Rationale**: This is a utility-focused tool requiring efficient data entry and clear visual feedback. Material Design provides excellent patterns for forms, inputs, and result displays.

## Layout Strategy

### Single-Page Application Layout
- **Container**: max-w-4xl centered layout for optimal form readability
- **Two-Column Split** (on desktop):
  - Left: Form inputs (60% width)
  - Right: QR code preview/results (40% width)
  - Stack to single column on mobile (form first, then results)

### Spacing System
Use Tailwind units: **2, 4, 6, 8, 12** for consistent rhythm
- Section padding: py-8 to py-12
- Form field spacing: space-y-6
- Component gaps: gap-4 or gap-6
- Inner element spacing: p-4

## Typography Hierarchy

**Font Stack**: 
- Primary: Inter (Google Fonts) - clean, modern sans-serif for UI
- Monospace: JetBrains Mono - for displaying URLs/technical details

**Scale**:
- Page title: text-3xl font-bold
- Section headers: text-xl font-semibold
- Form labels: text-sm font-medium
- Input text: text-base
- Helper text: text-sm
- Button text: text-base font-medium

## Component Library

### Form Components
**Input Fields** (6 total):
- Outlined style with floating labels
- Clear label hierarchy above each input
- Proper input types: text, email, tel
- Consistent height (h-12)
- Focus states with border emphasis
- Placeholder text for examples

**Form Layout**:
- Vertical stacking with space-y-6
- Group related fields (Name fields together)
- Full-width inputs for better mobile UX

### Action Buttons
**Primary CTA**: "Generate QR Code"
- Prominent, full-width (on mobile) or inline (on desktop)
- Solid fill style
- Clear loading state during generation

**Secondary Actions**: 
- Download QR Code (PNG)
- Download VCard (.vcf)
- Copy Shortlink
- Both as outlined button style below QR display

### QR Code Display Area
**Results Card**:
- Elevated card container (shadow-lg)
- Centered QR code image (256x256px or larger)
- Shortlink URL displayed below in monospace font with copy button
- Download action buttons below
- Empty state when no QR generated yet (placeholder with icon and helper text)

### Navigation/Header
**Simple Top Bar**:
- App logo/title on left
- Optional: GitHub link or info icon on right
- Sticky positioning for long forms
- Minimal height (h-16)

### Footer
- Simple centered text
- Links to: About, Privacy, Terms
- Tech credits (e.g., "Powered by QR Code API")

## Visual Elements

### Icons
**Library**: Heroicons (outline style)
- Download icon for download buttons
- Copy icon for copy-to-clipboard
- QR code icon for empty state
- User/contact icons for form field prefixes (optional subtle enhancement)

### Cards & Containers
- Form container: Subtle border or light background to distinguish from page
- QR result card: Elevated with shadow-lg, rounded corners (rounded-lg)
- Consistent border radius: rounded-lg throughout

### States & Feedback
**Loading States**:
- Spinner on generate button during QR creation
- Skeleton loader for QR preview area

**Success States**:
- Brief success message after generation
- Visual confirmation when copying shortlink

**Validation**:
- Inline error messages below invalid fields
- Required field indicators (asterisk)
- Real-time validation feedback

## Responsive Behavior

**Desktop (lg+)**:
- Two-column layout with form and preview side-by-side
- max-w-4xl container

**Tablet (md)**:
- Stack to single column
- Maintain generous spacing

**Mobile (base)**:
- Full-width inputs
- Larger touch targets (min h-12)
- Stack all elements vertically

## Images
**No hero image required** - This is a utility app focused on functionality. The QR code itself becomes the primary visual element once generated.

## Accessibility
- Proper label associations for all inputs
- Clear focus indicators
- ARIA labels for icon buttons
- Keyboard navigation support
- High contrast text throughout

## Key User Flow
1. User lands → Clear form ready for input
2. Fills contact details → Real-time validation
3. Clicks generate → Loading state → QR appears
4. Views QR + shortlink → Download/copy options visible
5. Can edit and regenerate immediately

**Design Philosophy**: Clean, efficient, trustworthy. Every element serves the core function of quickly creating and sharing VCard QR codes.