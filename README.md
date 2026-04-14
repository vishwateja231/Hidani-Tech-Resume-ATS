# Hidani-Tech-Resume-ATS

An enterprise-grade B2B Applicant Tracking System (ATS) dashboard designed for hiring teams to quickly parse resumes, compare them against job descriptions, and view deterministic matching scores.

<img width="1919" height="831" alt="image" src="https://github.com/user-attachments/assets/7c9b76f4-a47b-4a46-a2d0-d913fdac3922" />

<img width="1067" height="463" alt="image" src="https://github.com/user-attachments/assets/f0d36508-6734-4496-a80a-4136962f514e" />

## 🌟 Key Features

- **Enterprise Dashboard UI**: Professional, clean, and highly responsive recruiter interface.
- **Cinematic Dark/Light Theme**: Built with Tailwind CSS and the standard **Document View Transitions API** for seamless and animated mode switching.
- **Hybrid Input Methods**: Upload PDF resumes OR paste raw text for analysis.
- **Deterministic ATS Matching**: Uses strict Natural Language Processing (NLP), Regex, and String Similarity algorithms. No unpredictable AI/LLM hallucinations.
- **Candidate Database**: Saves analytical history to PostgreSQL, with detailed candidate views and a custom dialog for secure deletion.
- **JSON Data Viewer**: Built-in developer/recruiter tools to view the raw parsed JSON of any candidate.

---

## 🏗️ System Architecture

```text
                ┌──────────────────────────────┐
                │        FRONTEND (React)      │
                │------------------------------│
                │ - Resume Input (Upload/Paste)│
                │ - JD Input (Upload/Paste)    │
                │ - Results Dashboard          │
                │ - History Page               │
                └──────────────┬───────────────┘
                               │ HTTP (REST API)
                               ▼
                ┌──────────────────────────────┐
                │      BACKEND (Node.js)       │
                │        Express Server        │
                └──────────────┬───────────────┘
                               │
        ┌──────────────────────┼──────────────────────┐
        ▼                      ▼                      ▼
┌───────────────┐   ┌──────────────────┐   ┌──────────────────┐
│  Parser Layer │   │   NLP Engine     │   │ Matching Engine  │
│---------------│   │------------------│   │------------------│
│ - PDF Parsing │   │ - Text Cleaning  │   │ - Skill Matching │
│ - Resume Text │   │ - Normalization  │   │ - Similarity     │
│ - JD Parsing  │   │ - TF-IDF         │   │ - Score Calc     │
└───────┬───────┘   └────────┬─────────┘   └────────┬─────────┘
        │                    │                      │
        └──────────────┬─────┴──────────────┬───────┘
                       ▼                    ▼
              ┌────────────────────────────────────┐
              │        Business Logic Layer        │
              │------------------------------------│
              │ - Experience Extraction            │
              │ - Salary Extraction                │
              │ - Skill Segmentation               │
              │ - Insights Generation              │
              └──────────────┬─────────────────────┘
                             │
                             ▼
              ┌────────────────────────────────────┐
              │        DATABASE (PostgreSQL)       │
              │------------------------------------│
              │ - Resumes Table                    │
              │ - Job Descriptions Table           │
              │ - Matches Table                    │
              │ - JSONB Skills Storage             │
              └────────────────────────────────────┘
```

---

## 🛠️ Tech Stack

### Frontend (User Interface)
The frontend is structured as a modern **Single Page Application (SPA)** using:
- **React.js 18 & Vite**: Lightning-fast dev server and optimized production builds.
- **React Router DOM (v7)**: Client-side routing between `/` (New Candidate), `/candidates` (History List), and `/candidates/:id` (Detail View).
- **Tailwind CSS**: Utility-first CSS for styling, operating with a customized `darkMode: 'class'` selector strategy to prevent system OS overrides.
- **Lucide React UI Icons**: Clean and scalable SVG icons.
- **Vercel Routing**: Configured (`vercel.json`) specifically for seamless SPA deployments on Vercel's edge network, ensuring deep-links like `/candidates/1` resolve properly to `index.html`.

### Backend (Logic & Parsing)
The API runs on a robust environment designed to parse PDFs and process NLP locally:
- **Node.js & Express**: Core functional framework.
- **`pdf-parse`**: For extracting raw text strings from PDF buffers.
- **`natural`**: Integrates TF-IDF, Word Stemming, and string sanitization.
- **`string-similarity`**: Provides fuzzy matching to score skills dynamically (e.g., matching "ReactJS" to "React.js" accurately).

### Database
- **PostgreSQL**: Stores the structured extraction schemas natively. Integrates seamlessly using Supabase or any standard instance (schema available in `backend/db/schema.sql`).

---

## 🧠 Backend Parsing & Matching Logic

Unlike tools that rely on external LLMs (which are prone to hallucinations), this ATS uses deterministic Regex and traditional NLP mathematical formulas to ensure scoring consistency.

### Data Parsing Layer
All ingested strings (whether raw text or extracted from a PDF via `pdf-parse`) immediately undergo text sanitization.
- **Experience Extraction**: Utilizes Regex rules targeting chronological patterns (`YYYY - YYYY`, `X years`, `X+ years of experience`) to formulate total numeric experience bounds.
- **Salary Extraction**: Targets alphanumeric monetary signals (`$`, `₹`, `LPA`, `USD`, `per annum`).
- **Skill Tokenization**: The `natural` node library applies Lancaster Stemming and word segmentation to convert sentences into manageable verb/noun structures.

### NLP & The Scoring Formula
Skills found in the Job Description are compiled into an array `[A, B, C]`. The Candidate Resume is similarly tokenized into `[X, Y, Z]`.

The system utilizes Sørensen–Dice coefficient (`string-similarity`) between every Job Description skill against the Candidate's entire dictionary:
1. Compare JD Skill `A` against Candidate Resume string.
2. If mathematical similarity score is `>= 0.70`, the skill is logged as **Found (`true`)**.
3. If similarity score is `< 0.70`, the skill is logged as **Missing (`false`)**.

#### Final Calculation:
`Matching Score = (Total Found JD Skills / Total Required JD Skills) * 100`

The result is clamped between `0` and `100` and returned as the deterministic ATS compatibility percentage.

---

## 🔌 API Documentation

The backend exposes a clean RESTful API designed specifically for the frontend.

### `POST /api/analyze`
Submits a new candidate and job description for NLP comparison. 
Accepts `multipart/form-data` with hybrid inputs:
- `resume` (File) OR `resumeText` (String)
- `jdFile` (File) OR `jdText` (String)

**Returns (Exact Format):**
```json
{
  "name": "Jane Doe",
  "salary": "15 LPA",
  "yearOfExperience": 5.5,
  "resumeSkills": ["React", "Node.js", "Docker"],
  "matchingJobs": [
    {
      "jobId": "...",
      "role": "Full Stack Engineer",
      "aboutRole": "Extracted summary of JD...",
      "matchingScore": 85,
      "skillsAnalysis": [
        { "skill": "React", "presentInResume": true },
        { "skill": "Kubernetes", "presentInResume": false }
      ]
    }
  ]
}
```

### `GET /api/history`
Fetches a list of all historically processed candidates from the PostgreSQL database. Used to populate the Data Grid in `/candidates`.

### `GET /api/history/:id`
Fetches all matching details and JSON metadata for a specific candidate `id`. Validates and populates the `/candidates/:id` detailed view in the frontend.

### `DELETE /api/history/:id`
Deletes a specific candidate record permanently from the database.

---

## 🚀 Setup & Local Execution

### Prerequisites
- Node.js 20+
- PostgreSQL 14+

### 1. Backend Setup
```bash
cd backend
cp .env.example .env
# Edit .env with your PostgreSQL DATABASE_URL
npm install
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
# Ensure VITE_API_URL points to the backend (Defaults to http://localhost:5000/api)
npm install
npm run dev
```
Navigate to `http://localhost:5173` to view the Dashboard.

---

## ✨ Deployment

### Vercel (Frontend)
The frontend is entirely optimized for deployment to **Vercel**. 
The repository includes the `vercel.json` rewrite directives which maps any `/candidates/*` path back to `index.html` preventing 404 errors during client-side hydration. No extra configuration is required.

### Render / Railway (Backend)
The backend service can be securely deployed via Docker using the provided `docker-compose.yml`, or via a raw `npm start` command on standard PaaS products. Ensure that `DATABASE_URL` is passed dynamically as a deployment environment variable.
