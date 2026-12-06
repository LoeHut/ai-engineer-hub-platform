# AIEngineerHub — Project-Based AI Engineering Platform

Platform belajar AI Engineering berbasis proyek (*hands-on*) dengan desain **Neo-Brutalism / Tech Editorial**, **Splash Screen**, **Google Account Sign-In**, **Alur Belajar Terpandu**, **Interactive Python/AI Sandbox + Socratic AI Mentor**, **Capstone Hybrid Auto-Grader**, **Interactive Skill Tree**, **Verified Public Portfolio**, dan **Backend Express + MySQL Auto-Save**.

## Fitur Utama
- **Splash Screen & Google Sign-In:** Mendukung Google Identity Services (`VITE_GOOGLE_CLIENT_ID`) serta login akun Google untuk sinkronisasi progres otomatis.
- **4-Stage Adaptive Curriculum & Diagnostic Assessment:** Tes diagnostik lintas Tahap 1–4 (Python/Data, ML/PyTorch, LLM/RAG/Agents, AI Systems/Guardrails/MLOps).
- **Interactive Coding Sandbox & Socratic AI Mentor:** 5 lab hands-on dengan *unit test* deterministik, *Managed LLM Proxy* (dengan *semantic caching*), dan mentor AI mode Sokratik.
- **Capstone Auto-Grader & System Design Simulator:** Penilaian hibrida (*Unit Tests* + *LLM-as-a-Judge* + Pertahanan Arsitektur).
- **Skill Tree & Verified Public Portfolio:** Peta kompetensi interaktif, target mingguan fleksibel, dan ekspor ringkasan CV Markdown (`.md`).
- **Backend Express + MySQL (`server/`):** Auto-create schema `ai_engineer_hub` (`users`, `user_learning_progress`, `capstone_submissions`) dengan penyimpanan progres otomatis transaksional (serta *fallback* lokal otomatis saat dijalankan sebagai situs statis di Netlify).

## Menjalankan Lokal (Full-Stack + MySQL)
```bash
npm install
cp .env.example .env
# Pastikan MySQL aktif di 127.0.0.1:3306
npm run server   # Backend Express + MySQL di http://localhost:4000
npm run dev      # Frontend Vite di http://localhost:5173
```

## Build Produksi
```bash
npm run build
```
