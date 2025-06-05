# CourseFunnels Design Tokens
Based on Salla.com's design system

## Color Palette

### Primary Colors
- Primary: `#00495A` (rgb(0, 73, 86)) - Deep teal, used for main brand elements, headers, and primary buttons
- PrimaryPricing: `#004D5A` (rgb(0, 77, 90)) - Slightly lighter teal, used for pricing elements

### Secondary Colors
- Secondary: `#76E8CD` (rgb(118, 232, 205)) - Mint green, used for accents, secondary buttons, and highlights
- Secondary-d: `#73E7CC` (rgb(115, 231, 204)) - Slightly darker mint green
- SecondaryVariant2: `#96EDD9` (rgb(150, 237, 217)) - Lighter mint green
- Secondary-50: `#BAF3E6` (rgb(186, 243, 230)) - Very light mint green
- Secondary-25: `#CFF7EE` (rgb(207, 247, 238)) - Extremely light mint green

### Background Colors
- Background: `#EEFCF9` (rgb(238, 252, 249)) - Very light mint background
- BgSecondary: `#F8F8F8` (rgb(248, 248, 248)) - Light gray background
- Light Background: `#FCFCFC` (rgb(252, 252, 252)) - Almost white background

### Accent Colors
- Accent Orange: `#FFBF69` (rgb(255, 191, 105)) - Orange accent for call-to-actions and highlights
- Light Orange: `#FFEFDA` (rgb(255, 239, 218)) - Light orange background

### Neutral Colors
- Gray-50: `#F9FAFB` (rgb(249, 250, 251))
- Gray-100: `#F3F4F6` (rgb(243, 244, 246))
- Gray-200: `#E5E7EB` (rgb(229, 231, 235))
- Gray-600: `#4B5563` (rgb(75, 85, 99))
- Grayer-100: `#F8F8F8` (rgb(248, 248, 248))

### Status Colors
- Success: `#10B981` (rgb(16, 185, 129)) - Emerald green for success states
- Error: `#EF4444` (rgb(239, 68, 68)) - Red for error states
- Warning: `#FB923C` (rgb(251, 146, 60)) - Orange for warning states
- Info: `#60A5FA` (rgb(96, 165, 250)) - Blue for information states

## Typography

### Font Family
- Primary Font: `PingARLT, PT Sans, sans-serif`
- Font Weights:
  - Light: PingAR+LT-Light
  - Regular: PingAR+LT-Regular
  - Medium: PingAR+LT-Medium
  - Bold: PingAR+LT-Bold

### Font Sizes
Based on the Tailwind CSS classes used in Salla.com:
- xs: 0.75rem (12px)
- sm: 0.875rem (14px)
- base: 1rem (16px)
- lg: 1.125rem (18px)
- xl: 1.25rem (20px)
- 2xl: 1.5rem (24px)
- 3xl: 1.875rem (30px)
- 4xl: 2.25rem (36px)
- 5xl: 3rem (48px)

### Line Heights
- tight: 1.25
- normal: 1.5
- relaxed: 1.75

## Spacing

### Margin and Padding
Based on the Tailwind CSS classes used in Salla.com:
- 0: 0px
- 1: 0.25rem (4px)
- 2: 0.5rem (8px)
- 3: 0.75rem (12px)
- 4: 1rem (16px)
- 5: 1.25rem (20px)
- 6: 1.5rem (24px)
- 8: 2rem (32px)
- 10: 2.5rem (40px)
- 12: 3rem (48px)
- 16: 4rem (64px)
- 20: 5rem (80px)
- 24: 6rem (96px)
- 32: 8rem (128px)
- 40: 10rem (160px)
- 56: 14rem (224px)

## Borders and Shadows

### Border Radius
- none: 0px
- sm: 0.125rem (2px)
- DEFAULT: 0.25rem (4px)
- md: 0.375rem (6px)
- lg: 0.5rem (8px)
- xl: 0.75rem (12px)
- 2xl: 1rem (16px)
- 3xl: 1.5rem (24px)
- full: 9999px (rounded full)

### Shadows
- sm: 0 1px 2px 0 rgb(0 0 0 / 0.05)
- DEFAULT: 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)
- md: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)
- lg: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)
- xl: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)

## Transitions

- DEFAULT: 150ms cubic-bezier(0.4, 0, 0.2, 1)
- all: all 150ms cubic-bezier(0.4, 0, 0.2, 1)
- colors: color, background-color, border-color, text-decoration-color, fill, stroke 150ms cubic-bezier(0.4, 0, 0.2, 1)
- opacity: opacity 150ms cubic-bezier(0.4, 0, 0.2, 1)
- shadow: box-shadow 150ms cubic-bezier(0.4, 0, 0.2, 1)
- transform: transform 150ms cubic-bezier(0.4, 0, 0.2, 1)

## Usage Guidelines

### Primary Colors
- Use Primary (`#00495A`) for main navigation, headers, and primary action buttons
- Use Secondary (`#76E8CD`) for accents, highlights, and secondary actions
- Use Background (`#EEFCF9`) for page backgrounds and containers

### Typography
- Use PingARLT as the primary font family
- Use appropriate font weights to create hierarchy:
  - Bold for headers and important content
  - Medium for subheadings and emphasized text
  - Regular for body text
  - Light for secondary information

### Component Styling
- Buttons should use the primary color for main actions and secondary colors for alternative actions
- Forms should use light backgrounds with primary colored borders when focused
- Cards should use white backgrounds with subtle shadows
- Navigation elements should use the primary color scheme

### Accessibility
- Ensure sufficient contrast between text and background colors
- Use appropriate font sizes for readability (minimum 14px for body text)
- Maintain consistent spacing for improved visual hierarchy and readability
