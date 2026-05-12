---
name: PetMetric
colors:
  surface: '#15121b'
  surface-dim: '#15121b'
  surface-bright: '#3b3742'
  surface-container-lowest: '#0f0d15'
  surface-container-low: '#1d1a23'
  surface-container: '#211e27'
  surface-container-high: '#2c2832'
  surface-container-highest: '#37333d'
  on-surface: '#e7e0ed'
  on-surface-variant: '#cbc3d7'
  inverse-surface: '#e7e0ed'
  inverse-on-surface: '#322f39'
  outline: '#958ea0'
  outline-variant: '#494454'
  surface-tint: '#d0bcff'
  primary: '#d0bcff'
  on-primary: '#3c0091'
  primary-container: '#a078ff'
  on-primary-container: '#340080'
  inverse-primary: '#6d3bd7'
  secondary: '#adc6ff'
  on-secondary: '#002e6a'
  secondary-container: '#0566d9'
  on-secondary-container: '#e6ecff'
  tertiary: '#ffb869'
  on-tertiary: '#482900'
  tertiary-container: '#ca801e'
  on-tertiary-container: '#3f2300'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#e9ddff'
  primary-fixed-dim: '#d0bcff'
  on-primary-fixed: '#23005c'
  on-primary-fixed-variant: '#5516be'
  secondary-fixed: '#d8e2ff'
  secondary-fixed-dim: '#adc6ff'
  on-secondary-fixed: '#001a42'
  on-secondary-fixed-variant: '#004395'
  tertiary-fixed: '#ffdcbb'
  tertiary-fixed-dim: '#ffb869'
  on-tertiary-fixed: '#2c1700'
  on-tertiary-fixed-variant: '#673d00'
  background: '#15121b'
  on-background: '#e7e0ed'
  surface-variant: '#37333d'
typography:
  display:
    fontFamily: Geist
    fontSize: 64px
    fontWeight: '700'
    lineHeight: '1.1'
    letterSpacing: -0.04em
  headline-lg:
    fontFamily: Geist
    fontSize: 32px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Geist
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.2'
  headline-md:
    fontFamily: Geist
    fontSize: 24px
    fontWeight: '500'
    lineHeight: '1.3'
  body-lg:
    fontFamily: Geist
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Geist
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  label-sm:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: '1.0'
    letterSpacing: 0.05em
  caption:
    fontFamily: Geist
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.4'
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 40px
  xxl: 80px
  container-max: 1440px
  gutter: 24px
---

## Brand & Style

The visual identity of this design system centers on the intersection of high-end technology and empathetic pet care. It adopts a "Silicon Valley Noir" aesthetic—sophisticated, dark-mode primary, and hyper-functional. The brand personality is authoritative yet visionary, aiming to evoke a sense of "intelligence behind the curtain."

The design movement is a fusion of **Minimalism** and **Glassmorphism**. It utilizes expansive negative space to reduce cognitive load while employing translucent, layered surfaces to create a sense of physical depth. The interface feels like a high-fidelity instrument panel: precise, premium, and futuristic. Target users are tech-forward pet owners who value data-driven insights and a seamless, high-status digital experience.

## Colors

This design system utilizes a deep, nocturnal palette designed for high-contrast legibility and premium feel. 

- **Primary & Secondary:** Electric Purple and Deep Blue form the core brand identity. They are primarily used in gradients for action-oriented elements and data visualizations.
- **Surface Strategy:** Backgrounds utilize Rich Black for the base layer, with Slate used for container surfaces to provide subtle tonal separation.
- **Interactive Accents:** Pure White is reserved for high-priority text and iconography to ensure maximum clarity against dark backgrounds.
- **Glassmorphism:** Overlays and floating cards use a semi-transparent white or slate fill with a 1px border at 8% opacity to simulate a physical glass edge.

## Typography

The typography system is engineered for technical precision. **Geist** is used for all primary communication, offering a clean, sans-serif aesthetic that feels modern and unobtrusive. 

For technical data, metrics, and AI-generated labels, **JetBrains Mono** provides a "developer-tool" feel that reinforces the platform's intelligence and accuracy. 

- **Hierarchy:** Use tight letter spacing for large display headings to mimic premium editorial layouts.
- **Legibility:** Maintain generous line heights for body text to ensure readability against dark backgrounds. 
- **Color:** Primary text should be pure white, while secondary/supporting text should drop to 60% opacity.

## Layout & Spacing

This design system follows a 12-column fluid grid for desktop and a single-column stack for mobile. It prioritizes "generous breathing room" to reflect a premium, uncluttered experience.

- **Rhythm:** All spacing is based on a 4px base unit. 
- **Margins:** Desktop layouts utilize 80px side margins (xxl), while mobile transitions to 16px (md).
- **Component Spacing:** Content within glass cards should have a minimum internal padding of 24px (lg) to maintain a feeling of lightness.
- **Sectioning:** Use large vertical gaps (xxl) between major content blocks to prevent visual density from feeling overwhelming.

## Elevation & Depth

Depth is conveyed through **Glassmorphism** and **Ambient Shadows** rather than traditional opaque stacking.

- **The Base:** The bottom-most layer is the Rich Black background.
- **The Glass Layer:** Floating UI elements use a background blur (Backdrop Filter: blur(20px)) combined with a 10-15% translucent Slate fill.
- **Shadows:** Use large, highly diffused shadows (e.g., blur: 40px) with a very low opacity (0.4) and a slight Deep Blue tint to make cards feel like they are floating over an illuminated source.
- **Strokes:** Every elevated card must have a 1px inner border (top and left slightly brighter) to define the edge against the dark background.

## Shapes

The shape language is inspired by the "Squircle" and Apple’s high-radius aesthetics. 

- **Main Containers:** Cards and large sections use a 1rem (16px) radius to feel approachable yet structured.
- **Interactive Elements:** Buttons and input fields follow the same 1rem radius, creating a consistent "rounded" language across the board.
- **Small Components:** Tags and chips use a pill-shape (full radius) to distinguish them from structural blocks.

## Components

### Buttons & CTAs
Primary buttons utilize the purple-to-blue gradient with white text. They should have a subtle outer glow on hover. Secondary buttons use a glass-style border with no fill.

### Floating UI Cards
These are the primary content containers. They must feature backdrop-blur, a 1px border-stroke, and soft shadows. Headers within cards should be separated by a subtle 1px line.

### High-Fidelity Charts
Analytics widgets should use thin, 2px stroke lines for data. Gradients should fill the area beneath line charts, fading from the brand colors to transparent. Grid lines should be minimal and low-contrast.

### Sidebar & Navigation
The sidebar should be a fixed, glassmorphic panel on the left. Navigation icons should be "futuristic"—thin-stroke, linear icons with glowing active states.

### AI Intelligence Widgets
Specific widgets for pet health insights should feature a "shimmer" effect or a pulsing gradient border to signify active AI processing.

### Inputs
Search and data entry fields are "Ghost" style: transparent backgrounds with a subtle border that becomes Electric Purple on focus.