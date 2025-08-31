# 📚 Book Finder – Open Library (React + Vite)

A clean, responsive web app for searching books via the **Open Library Search API**.

## ✨ Features
- Search by **title** (required) and refine by **author**, **language**, **publish year range**
- Sort by **relevance**, **first publish year**, or **title**
- **Pagination** and page size control (10–50)
- **Debounced** typing to reduce requests
- Clear loading **skeletons**, helpful **empty** and **error** states
- **Recent searches** stored in localStorage
- Mobile-first, accessible UI

## 🧰 Tech
- React 18 (hooks & built-in state) + Vite
- Fetch API (no auth)
- Minimal CSS (no Tailwind required)

## 🔌 API
- Search: `https://openlibrary.org/search.json`
- Cover images: `https://covers.openlibrary.org/b/id/{cover}-M.jpg`

## 🚀 Local Setup
```bash
# 1) Install deps
npm i

# 2) Start dev server
npm run dev

# 3) Build for production
npm run build && npm run preview
```

## 🌐 Deploy
- Upload this project to **StackBlitz** or **CodeSandbox** (import from GitHub or drag-and-drop the folder/zip).
- Share the live URL as your deployment.

## 📝 Notes for Submission
- **Level 1 (50%)**: attach your ChatGPT link (this conversation).
- **Level 2 (30%)**: provide the StackBlitz/CodeSandbox live link.
- **Level 3 (20%)**: submit this repo/zip with this README and comments in code.

## 👩‍🎓 Persona
Alex, a college student, wants fast, flexible book search. This app lets Alex filter and sort to quickly find relevant books and see covers at a glance.
