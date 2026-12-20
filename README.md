# React + Vite + shadcn/ui Starter Template

A modern React starter template built with Vite, TypeScript, Tailwind CSS, and shadcn/ui components.

## ðŸš€ Features

- âš¡ï¸ **Vite** - Fast build tool and development server
- âš›ï¸ **React 18** - Latest React with hooks support
- ðŸŽ¯ **TypeScript** - Type safety and better developer experience
- ðŸŽ¨ **Tailwind CSS** - Utility-first CSS framework
- ðŸ§© **shadcn/ui** - Beautifully designed components built with Radix UI
- ðŸ“¦ **Path Mapping** - Clean imports with `@/` prefix

## ðŸ“¦ Included shadcn/ui Components

- Button
- Card
- Input
- Label
- Badge
- Dialog
- And more...

## ðŸ› ï¸ Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Start development server**

   ```bash
   npm run dev
   ```

3. **Build for production**

   ```bash
   npm run build
   ```

4. **Preview production build**
   ```bash
   npm run preview
   ```

## ðŸ“ Project Structure

```
src/
â”œâ”€â”€ components/
â”‚   â””â”€â”€ ui/              # shadcn/ui components
â”œâ”€â”€ lib/
â”‚   â””â”€â”€ utils.ts         # Utility functions
â”œâ”€â”€ App.tsx              # Main application component
â”œâ”€â”€ index.css            # Global styles with Tailwind
â””â”€â”€ main.tsx             # Application entry point
```

## ðŸŽ¨ Customization

### Adding New shadcn/ui Components

This template is pre-configured with shadcn/ui. You can add more components by creating them in the `src/components/ui/` directory.

### Tailwind Configuration

The Tailwind configuration is set up with shadcn/ui color variables. You can customize colors and other design tokens in:

- `tailwind.config.js` - Tailwind configuration
- `src/index.css` - CSS custom properties for themes

### TypeScript Configuration

Path mapping is configured for clean imports:

```typescript
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
```

## ðŸŒ— Dark Mode

The template includes dark mode support through Tailwind's `dark:` classes and CSS custom properties.

## ðŸ“š Learn More

- [Vite Documentation](https://vitejs.dev/)
- [React Documentation](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [shadcn/ui](https://ui.shadcn.com/)
- [Radix UI](https://www.radix-ui.com/)

## ðŸ¤ Contributing

Feel free to submit issues and enhancement requests!


---





- **AI-Powered Development** - Get intelligent code suggestions and automated component generation
- **Instant Preview** - See your changes live in real-time sandbox environments
- **Zero Setup** - No local environment configuration needed
- **Collaborative** - Build and share projects with your team
- **Deployment Ready** - One-click deployment to production

---

