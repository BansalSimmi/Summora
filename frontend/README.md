# Summora Frontend

Modern, high-performance React + Tailwind CSS frontend for **Summora** (AI Summarizer for Text, PDF, Video & More), recreated with 100% fidelity from the preview application.

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js (v18+)
- npm or pnpm

### 2. Run Development Server
```bash
cd frontend
npm run dev
```
The application will start at `http://localhost:3000`.

### 3. Build for Production
```bash
cd frontend
npm run build
```
Production assets are output to `frontend/dist/`.

---

## 📂 Architecture & Components

```
frontend/
├── public/
│   └── favicon.svg              # Brand icon
├── src/
│   ├── components/
│   │   ├── landing/
│   │   │   ├── Nav.jsx          # Responsive navigation bar with blur effect
│   │   │   ├── Logo.jsx         # SVG Summora logo mark & typography
│   │   │   ├── Hero.jsx         # 3D interactive tilt hero with kinetic typography
│   │   │   ├── Marquee.jsx      # Infinite smooth editorial marquee
│   │   │   ├── Bento.jsx        # 10-tool bento grid layout
│   │   │   ├── Previews.jsx     # Mini interactive preview widgets for each format
│   │   │   ├── BeforeAfter.jsx  # Scroll-driven report reduction demonstration
│   │   │   ├── Workflow.jsx     # 3-step animated workflow process
│   │   │   ├── UseCases.jsx     # Persona tabs (Students, Professionals, Creators)
│   │   │   ├── Pricing.jsx      # Monthly/Yearly toggle with feature comparison table
│   │   │   ├── Faq.jsx          # Radix UI smooth accordion FAQ
│   │   │   ├── Cta.jsx          # Conversion card with input trigger
│   │   │   ├── Footer.jsx       # Global footer with all tool deep-links
│   │   │   └── tools.js         # Complete data catalog for all 10 summarizers
│   │   ├── ui/
│   │   │   └── accordion.jsx    # Radix UI Accordion wrapper
│   │   └── Seo.jsx              # Helmet meta tags provider
│   ├── pages/
│   │   ├── Home.jsx             # Main landing experience
│   │   └── ToolPage.jsx         # Dynamic deep-dive page for each tool (`/tools/:slug`)
│   ├── lib/
│   │   └── utils.js             # Tailwind class merging utility
│   ├── App.js                   # Application root with Lenis smooth scroll & routing
│   ├── App.css                  # Typography, grain overlay, grid backgrounds, animations
│   ├── index.js                 # React DOM mount with React Query provider
│   └── index.css                # Tailwind base design tokens & CSS variables
├── index.html                   # HTML template with Google Fonts (Outfit, Plus Jakarta Sans, etc.)
├── package.json
├── tailwind.config.js
└── vite.config.js
```

---

## 🛠️ The 10 Featured Summarizer Tools
1. **AI Text Summary** (`/tools/ai-text-summarizer`)
2. **YouTube Video Summarizer** (`/tools/youtube-video-summarizer`)
3. **AI Word / Doc Summarizer** (`/tools/ai-word-doc-summarizer`)
4. **AI PDF Summarizer** (`/tools/ai-pdf-summarizer`)
5. **AI PPT Summarizer** (`/tools/ai-ppt-summarizer`)
6. **AI Video Summarizer** (`/tools/ai-video-summarizer`)
7. **Image to Text & Summarizer** (`/tools/image-to-text-summarizer`)
8. **AI Audio Summarizer** (`/tools/ai-audio-summarizer`)
9. **Free Article Summarizer** (`/tools/free-article-summarizer`)
10. **Webpage URL Summarizer** (`/tools/webpage-url-summarizer`)
