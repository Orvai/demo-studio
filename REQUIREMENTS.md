# Requirements & Setup Instructions

## Prerequisites

Make sure you have the following installed on your system:

- **Node.js** (v18 or higher) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js) or **yarn** as a package manager

Verify installation:
```bash
node --version
npm --version
```

## Installation

1. **Clone or navigate to the project directory**:
   ```bash
   cd demo-studio
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

## Running the Project

### Development Mode
Start the development server:
```bash
npm run dev
```
The application will be available at `http://localhost:3000`

### Production Build
Build the project for production:
```bash
npm run build
```

### Start Production Server
Run the built production version:
```bash
npm start
```

### Linting
Check code quality:
```bash
npm run lint
```

## Project Structure

- `src/` - Source code
  - `app/` - Next.js app directory (pages & API routes)
  - `features/` - Feature modules (landing, studio, import)
  - `design-system/` - Reusable UI components & tokens
  - `store/` - Zustand state management
  - `types/` - TypeScript type definitions
  - `data/` - Data repositories & mocks
- `public/` - Static assets
- `package.json` - Project dependencies & scripts

## Environment Variables

If you need to set environment variables, create a `.env.local` file in the root directory.

## Tech Stack

- **Framework**: Next.js 16
- **Language**: TypeScript
- **React**: v19
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Linting**: ESLint
- **Build Tool**: PostCSS

## Troubleshooting

- **Port 3000 already in use**: Change the port with `npm run dev -- -p 3001`
- **Dependencies not installing**: Delete `node_modules` and `package-lock.json`, then run `npm install` again
- **Build failures**: Ensure you're running Node.js v18 or higher

For more information, check the [README.md](./README.md)
