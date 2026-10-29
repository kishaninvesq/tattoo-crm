# figma-make-app

React + Vite + Tailwind CSS project running inside Figma Make.

## Development Server

A Vite development server is **already running** on `$PORT` (default 8443). You don't need to start it manually.

- Preview URL: The user can access the running app through the preview panel
- Hot reload: Changes to source files are reflected immediately

## Project Structure

This is the canonical project structure. Start with task-relevant files below. Only follow imports or inspect other files when required, when a documented path is missing, or when the repository contradicts this guide.

- `src/main.tsx` - React entrypoint; imports `src/index.css` and mounts `src/App.tsx` into the `#root` element
- `src/App.tsx` - Primary application component and the usual starting point for UI work
- `src/index.css` - Global CSS entrypoint and Tailwind CSS v4 import
- `index.html` - Vite HTML shell containing the `#root` element and loading `src/main.tsx`
- `package.json` - Project dependencies and the Vite build, development, preview, and formatting scripts
- `vite.config.ts` - Vite configuration with React, Tailwind CSS v4, and Figma Make plugins plus the `@` alias for `src`
- `.mise.toml` - Toolchain versions for Node.js and pnpm

## Dependencies

- Runtime: React 19 and React DOM 19
- Styling: Tailwind CSS v4 with the `@tailwindcss/vite` plugin
- Build tooling: Vite 8, TypeScript 5.7, and `@vitejs/plugin-react`
- Formatting: oxfmt

## Styling

This project uses **Tailwind CSS v4** through the `@tailwindcss/vite` plugin configured in `vite.config.ts`. `src/index.css` imports Tailwind with `@import 'tailwindcss';`. Use Tailwind utility classes directly in JSX and put global CSS or Tailwind v4 theme customization in `src/index.css`. This scaffold does not need a Tailwind config file or PostCSS config.

`src/main.tsx` imports `src/index.css`, so global font wiring belongs in `src/index.css`. Keep CSS `@import` statements first, then add any `@font-face` rules and font-family defaults there.

## Code quality

- Use double quotes for strings containing apostrophes (`"We're here to help"`), or escape them in single-quoted strings. An unescaped apostrophe in a single-quoted string breaks the build.
- Ensure JSX tags are closed and braces are balanced.
- Export components as default exports.

## Design System & Color Tokens

Always adhere to these official Figma design tokens for theme colors and surfaces:

### Background & Canvas
- Canvas: `#090E12` (`background.canvas`)

### Borders
- Default: `#2A3034` (`border.default`)
- Studio Navigation: `#1C2428` (`border.studio-navigation`)
- Subtle: `#252B2E` (`border.subtle`)
- Input: `#343A3E` (`border.input`)
- Action Button: `#52575B` (`border.action-button`)
- Lead Stage Selector: `#90703E` (`border.lead-stage-selector`)
- More Designs: `#3A4248` (`border.more-designs`)
- Vector Accents:
  - Vector Gold: `#F6D49A` (`border.vector`)
  - Vector Mint: `#75D9B3` (`border.vector-2`)
  - Vector Green: `#1CBD55` (`border.vector-3`)
  - Vector Blue: `#2385F4` (`border.vector-4`)
  - Vector Pine: `#268961` (`border.vector-5`)
  - Vector Slate: `#7C838B` (`border.vector-6`)
  - Vector Mint Light: `#D9FFE9` (`border.vector-7`)
- Stage Markers: `#23865C`, `#FBDC9B`, `#757D83`

### Text
- Primary: `#F1F2F4` (`text.primary`)
- Secondary: `#B4B9BF` (`text.secondary`)
- Muted: `#888F96` (`text.muted`)
- On Accent: `#FFFFFF` (`text.on-accent`)
- Status: `#BDE3D2` (`text.status`)
- Stage: `#E7D8BD` (`text.stage`)
- Stage Number: `#172015` (`text.stage-number`)
- Progress Arrow: `#41474C` (`text.progress-arrow`)
- Stage Label: `#CBCDB8` (`text.stage-label`)
- Tab Label: `#DDD7B1` (`text.tab-label`)
- Date: `#E4E6E7` (`text.date`)
- Studio Name: `#B7AB91` (`text.studio-name`)
- Sender / Dark: `#15171B` (`text.sender`)
- Read Receipt: `#16A7D2` (`text.read-receipt`)
- Message / Subtext: `#4E5158`, `#4D6550`, `#CCD0D3`, `#55565B`, `#37393D`, `#78787D`, `#526850`
- Filename / Filesize: `#55565D`, `#7A7D83`

### Surface
- Navigation Item: `#302414` (`surface.navigation-item`)
- Global Search: `#101519` (`surface.global-search`)
- Panel: `#0F1418` (`surface.panel`)
- Account Avatar: `#2B333C` (`surface.account-avatar`)
- Client Avatar: `#1A2024` (`surface.client-avatar`)
- Active Status: `#123E2D` (`surface.active-status`)
- Lead Stage Selector: `#3B2D16` (`surface.lead-stage-selector`)
- Note Input: `#11181C` (`surface.note-input`)
- Message Input: `#161E22` (`surface.message-input`)
- Message Composer: `#0B1418` (`surface.message-composer`)
- Quick Action: `#171D21` (`surface.quick-action`)
- More Designs: `#0A0E11`, `#151B1F`
- Send Message: `#26875E` (`surface.send-message`)
- Notification Count: `#E6444D` (`surface.notification-count`)
- Stage Marker: `#29BA75`, `#FFC04A`
- Connector Lines: `#39BB7C`, `#DBAF5B`
- Payment Badges: `#123D2E` (indicator `#F5A51B`), `#3D301B` (indicator `#B4BDC2`), `#282E33`
- Client Request: `#D2F7CE`
- PDF File: `#DF4A45`

### Accent
- Gold: `#F3BF64` (`accent.gold`)

