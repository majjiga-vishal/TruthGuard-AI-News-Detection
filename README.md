# TruthGuard 🛡️
> **AI-Powered Fake News & Fraud Detection System**

TruthGuard is a fullstack web application designed to defend truth in the digital age. By combining state-of-the-art Large Language Models (LLMs) with real-time web search verification, TruthGuard cross-references claims, articles, and URLs against global news sources to instantly detect fraud and misinformation.

---

## 🚀 Key Features

*   **URL & Text Verification**: Accepts raw news text or a news article URL. If a URL is provided, the backend scrapes the article text automatically.
*   **Factual Claim Extraction**: Employs **Llama 3 (via Groq)** to analyze the input and isolate the core factual claim as a concise search query.
*   **Real-Time Source Verification**: Queries **DuckDuckGo Search** dynamically to find matching or contradicting news sources across the web.
*   **AI Verdict & Confidence Scoring**: Cross-checks scraped text with search results to output a final JSON verdict containing:
    *   **Prediction**: `Real` or `Fake`.
    *   **Reasoning**: A 2-3 sentence fact-checked explanation.
    *   **Confidence**: `High`, `Medium`, or `Low` based on corroboration depth.
*   **Source Citations**: Displays the verified titles, URLs, and snippets of articles used to cross-check the claims.
*   **Modern Web UI**: A beautifully crafted React interface built with TailwindCSS, smooth gradients, and interactive animations.

---

## 📸 Screenshots

### Homepage
![TruthGuard Homepage](screenshots/homepage.png)

### Verification Input
![TruthGuard Verification Input](screenshots/verify-input.png)

### Fake News Detection Verdict
![TruthGuard Fake News Verdict](screenshots/fake-detection.png)

---

## 🛠️ Architecture & Tech Stack

```mermaid
graph TD
    A[React Frontend] -->|POST /predict| B[FastAPI Backend]
    B -->|Scrapes Web Content| C[BeautifulSoup4]
    B -->|Extracts Claims| D[Groq: Llama 3]
    B -->|Fetches Sources| E[DuckDuckGo Search API]
    B -->|Synthesizes Verdict| D
    B -->|Returns Analysis| A
```

### Backend
*   **FastAPI**: High-performance Python web framework for API endpoints.
*   **Groq Cloud SDK**: Fast inference engine using `llama-3.3-70b-versatile` for factual claim extraction and verdict generation.
*   **DuckDuckGo Search (`duckduckgo-search`)**: Live web search querying for the latest articles.
*   **BeautifulSoup4**: HTML parser for resolving content from submitted article links.
*   **Pydantic**: Data validation and request schemas.

### Frontend
*   **React + TypeScript**: User interface development.
*   **Vite**: Rapid frontend tooling and build server.
*   **TailwindCSS**: Premium responsive styling.
*   **Lucide React**: Modern iconography.
*   **Framer Motion**: Smooth entry, exit, and hover animations.

---

## 📂 Project Structure

```text
TruthGuard/
├── app.py                  # FastAPI Backend Application
├── requirements.txt        # Python Dependencies
├── .env.example            # Sample Environment Variables
├── screenshots/            # Application UI Screenshots
├── project/                # React Frontend Directory
│   ├── src/                # Frontend Source Code
│   │   ├── components/     # UI Components (AnimatedBackground, SearchSection, etc.)
│   │   ├── App.tsx         # Main Frontend Application
│   │   ├── api.ts          # Typed Backend API Client
│   │   └── index.css       # Tailwind & Core Styles
│   ├── package.json        # Frontend Dependencies
│   └── vite.config.ts      # Vite Configuration
├── .gitignore              # Files to exclude from Git
└── README.md               # Project Documentation (This File)
```

---

## ⚙️ Setup and Installation

### Prerequisites
*   Python 3.10 or higher
*   Node.js 18.x or higher
*   A **Groq API Key** (Get yours from the [Groq Console](https://console.groq.com/))

### 1. Backend Setup
1. Clone this repository to your local machine.
2. In the root directory, copy `.env.example` to `.env` and add your Groq API Key:
   ```env
   GROQ_API_KEY=your_groq_api_key_here
   ```
3. Install the required Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Run the FastAPI development server:
   ```bash
   uvicorn app:app --reload
   ```
   The backend will be available at `http://localhost:8000`.

### 2. Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd project
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Run the Vite development server:
   ```bash
   npm run dev
   ```
   Open your browser to `http://localhost:5173` to interact with the interface.

---

## 🛡️ License

This project is open-source and available under the MIT License.
