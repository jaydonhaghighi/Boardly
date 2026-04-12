# Boardly

Boardly is a Firebase-backed collaboration app for small teams that need shared notes and a lightweight Kanban board in the same workspace. The app is built with `Next.js`, `TypeScript`, `Firebase Auth`, `Firestore`, `TipTap`, `Yjs`, and `dnd-kit`.

## What’s included

- Private workspace auth with Google and email/password sign-in
- Automatic first-user bootstrap for a starter workspace, project, board, folder, and note
- One board per project with custom columns, drag-and-drop cards, assignees, due dates, labels, linked notes, and archive flows
- Rich collaborative notes with TipTap + Yjs, slash insertions, checklists, links, and lightweight presence
- Project-scoped fuzzy search across notes and cards
- Workspace settings with member listing and in-app invite records
- Firestore rules, emulator config, unit tests, and a Playwright smoke test

## Environment

Copy `.env.example` to `.env.local` and fill in your Firebase web app configuration:

```bash
cp .env.example .env.local
```

To run locally against the Firebase Emulator Suite instead of a live project, set:

```bash
NEXT_PUBLIC_USE_FIREBASE_AUTH_EMULATOR=true
NEXT_PUBLIC_USE_FIRESTORE_EMULATOR=true
```

You can also split them if you need mixed behavior during development:

```bash
NEXT_PUBLIC_USE_FIREBASE_AUTH_EMULATOR=false
NEXT_PUBLIC_USE_FIRESTORE_EMULATOR=true
```

## Local development

Install dependencies:

```bash
npm install
```

Start the app:

```bash
npm run dev
```

Start Firebase emulators:

```bash
npm run emulators
```

If you specifically want the Firebase Hosting emulator too, use:

```bash
npm run emulators:all
```

`npm run emulators` intentionally starts only `auth` and `firestore` for local development. The Hosting emulator tries to emulate the Next.js framework layer and may require extra Firebase experiments that are not needed when the app is already running through `npm run dev`.
To avoid that, the local script uses `firebase.local.json`, which excludes Hosting entirely.

Open `http://localhost:3000`.

## Scripts

```bash
npm run dev
npm run build
npm run lint
npm run test:unit
npm run test:e2e
npm run emulators
npm run emulators:all
```

## Firebase structure

Firestore is modeled under:

- `users/{userId}`
- `workspaces/{workspaceId}`
- `workspaces/{workspaceId}/memberships/{userId}`
- `workspaces/{workspaceId}/invites/{emailLower}`
- `workspaces/{workspaceId}/projects/{projectId}`
- `projects/.../folders`, `documents`, `boards`, `columns`, `cards`
- `documents/{documentId}/updates` for Yjs updates
- `documents/{documentId}/presence` for lightweight collaborator presence

## Deployment

This repo includes `firebase.json`, `firestore.rules`, and `firestore.indexes.json` for Firebase Hosting + Firestore setup. Before deployment:

1. Create a Firebase project and web app.
2. Fill in `.env.local` with the Firebase config.
3. Run `firebase login`.
4. Run `firebase use --add` to bind the local repo to your Firebase project.
5. Deploy with `firebase deploy`.

## Current limits

- Files and attachments are intentionally out of scope.
- Invite records are stored in-app; email delivery is not implemented.
- Document history is autosave-oriented, not a full user-facing version browser.
- Presence is document-level, not per-cursor collaboration.
