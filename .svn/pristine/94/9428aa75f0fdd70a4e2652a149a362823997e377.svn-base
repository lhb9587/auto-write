# AGENTS.md - Auto Writer Project

## Build Commands
- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm preview` - Preview production build

## Code Style Guidelines

### TypeScript/React
- Use TypeScript interfaces for component props and store state
- Prefer functional components with hooks
- Use `React.forwardRef` for components that need refs

### Imports
- React imports first
- Group imports: React, then external libraries, then internal modules
- Use named imports over default imports where possible

### Naming Conventions
- Components: PascalCase (e.g., `Button`, `MainWorkArea`)
- Functions/variables: camelCase (e.g., `useCaseStore`, `addCase`)
- Types/interfaces: PascalCase (e.g., `CaseType`, `BasicInfo`)
- Files: PascalCase for components, camelCase for utilities

### Styling
- Use Tailwind CSS with custom gray color palette
- Use `cn()` utility (clsx + tailwind-merge) for conditional classes
- Follow established color scheme (blue for primary, gray for neutrals)

### State Management
- Use Zustand for global state (`useCaseStore`)
- Define clear interfaces for store state and actions
- Keep actions pure and side-effect free

### Error Handling
- Use try/catch blocks for async operations
- Handle loading states appropriately in UI components

### Code Organization
- Components in `src/components/` with UI primitives in `ui/` subdirectory
- Store logic in `src/store/`
- Keep components focused and reusable