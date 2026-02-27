# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- Install dependencies: `bun install`
- Start development server: `bun run dev` (runs on standard port, usually 3000)
- Build for production: `bun run build`
- Start production server: `bun run start` (or `NODE_ENV=production bun src/index.ts`)

## Architecture & Structure

This is a Bun + React + Tailwind + Shadcn UI monolithic application built as a local Storage/Disk Monitor tool.

- **Frontend & Backend in One**: `src/index.ts` is the main Bun server entry point. It serves an API (`/api/disk`, `/api/list`, `/api/size`) alongside the React frontend (`index.html` via `serve`).
- **Disk Backend**: The Bun backend uses `child_process.exec` (specifically standard Unix utilities like `df` and `du`) and `fs/promises` (`readdir`, `stat`) to query the host machine's (Windows via MinGW/Bash) disk usage and directory contents. Error handling gracefully ignores permission-denied paths.
- **React Frontend**: `src/App.tsx` handles the UI state. It provides a file explorer interface to navigate the `C:/` drive and calculate folder sizes on-demand.
- **Styling UI**: Shadcn UI components and Tailwind exist in `src/components/ui`, configured by `tailwind.config.mjs` (or inline via `bun-plugin-tailwind`).