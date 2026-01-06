# Job Application Tracker - Development Guide

## Table of Contents
1. [Application Overview](#application-overview)
2. [Tech Stack Explained](#tech-stack-explained)
3. [Why This Tech Stack?](#why-this-tech-stack)
4. [Step-by-Step Setup Process](#step-by-step-setup-process)
5. [Project Structure](#project-structure)
6. [Development Workflow](#development-workflow)
7. [Building for Production](#building-for-production)
8. [Using This Process for Future Projects](#using-this-process-for-future-projects)

---

## Application Overview

### What is Job Application Tracker?
A **desktop application** that helps users track their job applications. Unlike web apps that run in a browser, this runs as a standalone program on your Windows PC (also buildable for Mac/Linux).

### Why Desktop Instead of Web?
- **Offline access** - Works without internet
- **Native feel** - Runs like a real Windows program with its own window
- **Privacy** - Your data stays on your computer
- **No hosting costs** - No need for a web server
- **Installable** - Creates an .exe file you can share or install

---

## Tech Stack Explained

### 1. Electron
**What it is:** A framework that lets you build desktop applications using web technologies (HTML, CSS, JavaScript).

**How it works:**
- Electron bundles Chromium (the engine behind Chrome) and Node.js together
- Your web code runs inside this bundled browser
- The result looks and feels like a native desktop app

**Real-world examples built with Electron:**
- Visual Studio Code (the editor you're using right now!)
- Discord
- Slack
- Notion

### 2. React
**What it is:** A JavaScript library for building user interfaces.

**Why we use it:**
- **Component-based** - Build reusable UI pieces (buttons, forms, cards)
- **Reactive** - UI updates automatically when data changes
- **Large ecosystem** - Tons of libraries and community support
- **Industry standard** - Most popular frontend framework

### 3. Vite
**What it is:** A modern build tool and development server.

**What it does:**
- **Development server** - Runs your React code with hot reload (instant updates)
- **Bundler** - Packages your code for production
- **Fast** - Much faster than older tools like Webpack

### 4. electron-builder
**What it is:** A tool that packages your Electron app into installable executables.

**Output formats:**
- Windows: `.exe` installer, portable `.exe`
- Mac: `.dmg`, `.zip`
- Linux: `.AppImage`, `.deb`

---

## Why This Tech Stack?

### Alternatives Considered

| Approach | Pros | Cons | Best For |
|----------|------|------|----------|
| **Electron + React** (our choice) | Web skills work, cross-platform, huge ecosystem | Larger app size (~150MB) | Full-featured desktop apps |
| **Tauri + React** | Smaller size (~10MB), faster | Newer, smaller community | Size-conscious apps |
| **C# WPF/WinForms** | Native Windows, small size | Windows only, different language | Windows-only enterprise apps |
| **Python + PyQt** | Python ecosystem | Packaging complexity | Python developers |

### Why We Chose Electron + React + Vite:
1. **Familiar technologies** - If you know HTML/CSS/JS, you can build desktop apps
2. **Cross-platform** - Same code runs on Windows, Mac, Linux
3. **Rich ecosystem** - npm has packages for everything
4. **Production-ready** - VS Code proves it works at scale
5. **Fast development** - Vite's hot reload makes coding fast
6. **Modern React** - Access to latest React features and patterns

---

## Step-by-Step Setup Process

Here's exactly what we did to set up this project:

### Step 1: Create React Project with Vite
```bash
npm create vite@latest . -- --template react
```
This scaffolded a React project with:
- `src/` folder with App.jsx and main.jsx
- `index.html` entry point
- `vite.config.js` configuration
- `package.json` with scripts

### Step 2: Install Electron Dependencies
```bash
npm install --save-dev electron electron-builder
npm install --save-dev concurrently wait-on electron-is-dev
```

**Package purposes:**
| Package | Purpose |
|---------|---------|
| `electron` | The Electron framework itself |
| `electron-builder` | Creates .exe installers |
| `concurrently` | Runs Vite and Electron at the same time |
| `wait-on` | Waits for Vite server before launching Electron |
| `electron-is-dev` | Detects if running in dev or production mode |

### Step 3: Create Electron Main Process File
Created `electron.cjs` - this is the "main process" that:
- Creates the application window
- Sets window size (900x700)
- Loads the React app (from Vite in dev, from dist in production)
- Handles app lifecycle (open, close, minimize)

**Why `.cjs` extension?**
- React/Vite uses ES Modules (`import/export`)
- Electron works better with CommonJS (`require/module.exports`)
- The `.cjs` extension tells Node.js to use CommonJS for this file only

### Step 4: Configure package.json
Added/modified these fields:
```json
{
  "main": "electron.cjs",           // Entry point for Electron
  "type": "module",                 // Use ES Modules for Vite
  "homepage": "./",                 // Correct paths in production build
  "scripts": {
    "dev": "concurrently -k \"vite\" \"wait-on http://localhost:5173 && electron .\"",
    "build": "vite build && electron-builder"
  },
  "build": {
    // electron-builder configuration
  }
}
```

### Step 5: Add App Icon
Placed `icon.png` in the `public/` folder for the app window icon.

---

## Project Structure

```
Jobapplicationtracker/
├── electron.cjs          # Electron main process (creates window)
├── package.json          # Dependencies and scripts
├── vite.config.js        # Vite configuration
├── index.html            # HTML template
├── public/
│   ├── icon.png          # App icon
│   └── vite.svg          # Vite logo (can delete)
├── src/
│   ├── main.jsx          # React entry point
│   ├── App.jsx           # Main React component (YOUR CODE GOES HERE)
│   ├── App.css           # Styles for App
│   ├── index.css         # Global styles
│   └── assets/           # Images, fonts, etc.
├── node_modules/         # Installed packages (don't edit)
├── dist/                 # Production build output (auto-generated)
└── release/              # Installer files (auto-generated)
```

### Key Files to Edit:
- **`src/App.jsx`** - Your main application UI
- **`src/App.css`** - Your application styles
- **`src/index.css`** - Global styles
- **`electron.cjs`** - Window settings, menus, system integration

---

## Development Workflow

### Starting Development
```bash
npm run dev
```
This runs two processes:
1. **Vite** starts at `http://localhost:5173`
2. **Electron** waits for Vite, then opens your app in a window

### Development Features
- **Hot Reload** - Edit React code, see changes instantly
- **DevTools** - Opens automatically for debugging (F12 in the window)
- **Error overlay** - Errors show directly in the app

### Stopping Development
- Close the Electron window, OR
- Press `Ctrl+C` in the terminal

### Running Commands While Developing
Open a **new terminal** (click `+` or `Ctrl+Shift+``) to run other commands while the app is running.

---

## Building for Production

### Create Installer
```bash
npm run build
```

This does two things:
1. **Vite build** - Bundles React into optimized `dist/` folder
2. **electron-builder** - Packages into installers in `release/` folder

### Output Files (in `release/` folder)
- `Job Application Tracker Setup X.X.X.exe` - Windows installer
- `Job Application Tracker X.X.X.exe` - Portable version (no install needed)

### Build for Other Platforms
Modify `package.json` build config or use flags:
```bash
npm run build -- --mac    # macOS (requires Mac)
npm run build -- --linux  # Linux
```

---

## Using This Process for Future Projects

### Yes, Follow This Process When:
- Building a **desktop application** with a GUI
- You want **cross-platform** support (Windows, Mac, Linux)
- You're comfortable with **JavaScript/React**
- App size (~150MB) is acceptable
- You need **web-like features** (fetch data, modern UI)

### Quick Start Template for Future Projects

```bash
# 1. Create project folder
mkdir my-desktop-app
cd my-desktop-app

# 2. Initialize React with Vite
npm create vite@latest . -- --template react

# 3. Install Electron dependencies
npm install --save-dev electron electron-builder concurrently wait-on electron-is-dev

# 4. Create electron.cjs (copy from this project)
# 5. Update package.json with scripts and build config
# 6. Run: npm run dev
```

### Consider Alternatives When:
| Scenario | Better Choice |
|----------|---------------|
| App size must be tiny (<50MB) | Tauri |
| Windows-only, native look required | C# WPF |
| Simple CLI tool | Node.js only |
| Need system-level access | C++, Rust |
| Mobile app | React Native, Flutter |

---

## Common Commands Reference

| Command | Description |
|---------|-------------|
| `npm run dev` | Start app in development mode |
| `npm run build` | Create production installer |
| `npm run build:vite` | Only build React (no installer) |
| `npm run electron` | Run Electron directly (for debugging) |
| `npm run preview` | Preview production build locally |
| `npm install <package>` | Add a new dependency |

---

## Troubleshooting

### App won't start
1. Make sure `npm install` completed successfully
2. Check that `electron.cjs` exists (not `electron.js`)
3. Run `npm run electron` to see error messages

### Terminal is stuck
- The dev server is running. Press `Ctrl+C` to stop, or open a new terminal.

### Changes not appearing
- Make sure you're editing files in `src/` folder
- Check the terminal for errors
- Try restarting `npm run dev`

### Build fails
1. Close any running instances of the app
2. Delete `dist/` and `release/` folders
3. Run `npm run build` again

---

## Next Steps

Now that your environment is ready:

1. **Design your UI** - Sketch what the app should look like
2. **Edit `src/App.jsx`** - Start building your job tracker interface
3. **Add components** - Create files like `src/components/JobForm.jsx`
4. **Style it** - Edit `src/App.css` or add a CSS framework
5. **Add data persistence** - Use localStorage or a database like SQLite

Happy coding! 🚀
