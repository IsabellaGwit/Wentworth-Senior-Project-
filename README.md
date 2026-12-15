# Wentworth Senior Project — Virtual WIT

## Overview
A virtual map dedicated to Wentworth Institute of Technology. This is made for our Fall 2026 Senior Project class.

## File Hierarchy
```text
Wentworth-Senior-Project-/
├── README.md
└── University WIT Map/
    ├── package.json          # Project dependencies and scripts
    ├── package-lock.json     # Locked dependency versions for npm ci
    ├── public/               # Static assets (images, icons, etc.)
    └── src/                  # Application source code
        ├── components/       # Reusable UI components
        ├── pages/            # Page views / routes
        └── ...               # Other source files
```

## Prerequisites
- [Node.js](https://nodejs.org/) (includes `npm`)

## How to Run Locally

1. Open your terminal (Mac/Linux) or PowerShell / Command Prompt (Windows).
2. Navigate to the cloned repository folder:
   ```bash
   cd path/to/Wentworth-Senior-Project-
   ```
3. Navigate into the project directory:
   ```bash
   cd "University WIT Map"
   ```
4. Install dependencies:
   ```bash
   npm ci
   ```
5. Start the development server:
   ```bash
   npm run dev
   ```
6. Open the `localhost` URL shown in the terminal output in your web browser.
