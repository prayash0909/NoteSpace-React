# NoteSpace

NoteSpace is a lightweight note-taking workspace built with React, TypeScript, Vite, Tailwind CSS, and Zustand. Notes are stored in the browser, so you can use the app without creating an account or connecting to a backend.

## Features

- Create, edit, and delete notes
- Organize notes with built-in and custom categories
- Search note titles, content, and categories
- Pin important notes and filter the pinned list
- Write Markdown with a formatting toolbar and live preview
- Export an individual note as a `.md` file
- Export all notes as a JSON backup and import that backup later
- Light and dark themes, with the theme preference saved locally
- Responsive layout for desktop, tablet, and mobile screens

## Tech stack

- React 19 and TypeScript
- Vite
- Tailwind CSS 4
- Zustand with persist middleware
- React Markdown, remark-gfm, and rehype-sanitize
- Lucide React icons

## Getting started

Use Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite in your terminal.

## Available scripts

```bash
npm run dev      # Start the development server
npm run build    # Type-check and create a production build
npm run lint     # Run ESLint
npm run preview  # Preview the production build locally
```

## Data and backups

Notes and categories are saved in browser local storage under `notespace-storage`. The theme preference is stored separately under `notespace-theme`. Clearing browser site data will remove locally stored notes, so export a JSON backup regularly if the notes are important.

Use **Export All** to download a JSON backup. Use **Import** to merge notes from a previously exported NoteSpace JSON backup into the current workspace. Imported notes are added alongside existing notes.

## Project structure

```text
src/
  components/
    MarkdownEditor.tsx
  store/
    noteStore.ts
  App.tsx
  index.css
  main.tsx
public/
```

## Privacy note

NoteSpace does not currently use a server or cloud sync. Notes remain in the browser's local storage on the device and browser where they were created.
