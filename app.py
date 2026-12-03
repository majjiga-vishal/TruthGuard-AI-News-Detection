# app.py - Enhanced with DuckDuckGo web search for source verification

import json
import os
import re
import requests
from bs4 import BeautifulSoup
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from groq import AuthenticationError, Groq
from pydantic import BaseModel

try:
    from ddgs import DDGS
except ImportError:
    from duckduckgo_search import DDGS

# --- CONFIGURATION ---
load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "").strip()
client = Groq(api_key=GROQ_API_KEY) if GROQ_API_KEY else None

# --- INITIALIZE APP & CORS ---
app = FastAPI(title="TruthGuard API", version="1.1.0")

default_origins = "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000"
origins = [
    o.strip()
    for o in os.getenv("ALLOWED_ORIGINS", default_origins).split(",")
    if o.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --- WEB SCRAPING FUNCTION (for URLs) ---
def get_text_from_url(url: str) -> str | None:
    try:
        headers = {
            "User-Agent": (
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                "AppleWebKit/537.36 (KHTML, like Gecko) "
                "Chrome/124.0.0.0 Safari/537.36"
            )
        }
        response = requests.get(url, headers=headers, timeout=10)
        response.raise_for_status()
        soup = BeautifulSoup(response.content, "html.parser")

        container = soup.find("article") or soup.find("main") or soup
        paragraphs = container.find_all("p")
        if not paragraphs and container is not soup:
            paragraphs = soup.find_all("p")

        body_text = " ".join(p.get_text(" ", strip=True) for p in paragraphs).strip()
        heading = soup.find("h1")
        heading_text = heading.get_text(" ", strip=True) if heading else ""

        combined = f"{heading_text}. {body_text}".strip(". ").strip()
        return combined if combined else None
    except Exception as e:
        print(f"Scraping error: {e}")
        return None


# --- STEP 1: Extract a concise search query from the article ---
def extract_search_query(article_text: str) -> str:
    fallback_query = " ".join(article_text.split()[:10])
    if not client:
        return fallback_query

    try:
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are a helpful assistant. Extract the primary named entities "
                        "(organizations, people, places, events) and core factual claim from "
                        "the given news text and return a focused search engine query (5-10 words). "
                        "Always keep the key subject nouns together so the query is unambiguous. "
                        "Return ONLY the query string, nothing else."
                    ),
                },
                {"role": "user", "content": article_text[:2000]},
            ],
            temperature=0.1,
            max_tokens=50,
        )
        query = (response.choices[0].message.content or "").strip().strip('"')
        return query or fallback_query
    except Exception as e:
        print(f"Query extraction error: {e}")
        return fallback_query


# --- STEP 2: Search DuckDuckGo for sources ---
def search_web(query: str, max_results: int = 5) -> list[dict]:
    try:
        with DDGS() as ddgs:
            results = list(ddgs.text(query, max_results=max_results))
        return [
            {
                "title": r.get("title", ""),
                "url": r.get("href", ""),
                "snippet": r.get("body", ""),
            }
            for r in results
        ]
    except Exception as e:
        print(f"DuckDuckGo search error: {e}")
        return []


# --- HELPER: Extract JSON safely from AI response ---
def extract_json(raw_text: str) -> dict:
    cleaned = re.sub(r"```(?:json)?", "", raw_text).replace("```", "").strip()
    match = re.search(r"\{.*\}", cleaned, re.DOTALL)
    if not match:
        raise ValueError("No JSON object found in AI response.")
    return json.loads(match.group())


# --- Pydantic Model for Input ---
class NewsItem(BaseModel):
    text: str


# --- API Endpoints ---
@app.get("/")
def home():
    return {"message": "Fake News Detection API is running!", "provider": "Groq + DuckDuckGo"}


@app.get("/health")
def health():
    return {
        "status": "healthy" if client else "degraded",
        "groq_configured": bool(client),
    }


@app.post("/predict")
def predict(news: NewsItem):
    if not client:
        raise HTTPException(
            status_code=503,
            detail="GROQ_API_KEY is not configured on the server.",
        )

    input_content = news.text.strip()
    if not input_content:
        raise HTTPException(status_code=400, detail="Input text is empty.")

    # Resolve URL to text if needed
    if input_content.startswith("http://") or input_content.startswith("https://"):
        scraped_text = get_text_from_url(input_content)
        if not scraped_text:
            raise HTTPException(
                status_code=400,
                detail="Could not retrieve content from the provided URL.",
            )
        article_text_to_analyze = scraped_text
    else:
        article_text_to_analyze = input_content

    # --- STEP 1: Extract search query ---
    search_query = extract_search_query(article_text_to_analyze)

    # --- STEP 2: Search DuckDuckGo (with fallback broader query if empty) ---
    sources = search_web(search_query, max_results=5)
    if not sources:
        fallback_query = " ".join(article_text_to_analyze.split()[:10])
        if fallback_query and fallback_query != search_query:
            sources = search_web(fallback_query, max_results=5)
            if sources:
                search_query = fallback_query

    if sources:
        sources_context = "\n\nWeb search results for cross-verification:\n"
        for i, s in enumerate(sources, 1):
            sources_context += f"{i}. [{s['title']}]({s['url']})\n   {s['snippet']}\n"
    else:
        sources_context = "\n\nNo web sources could be retrieved for cross-verification."

    try:
        # --- STEP 3: Final verdict with sources context ---
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are a professional fact-checker with access to web search results. "
                        "Analyze the news article and cross-check it against the provided web sources. "
                        "If the web search results are empty or clearly off-topic (unrelated to the article's subject), "
                        "do NOT treat missing or off-topic search results as evidence that the article is fake; "
                        "evaluate the factual accuracy of the claims carefully and set confidence to Low if unverified. "
                        "Respond ONLY with a valid JSON object — no markdown, no code fences, no extra text. "
                        'The JSON must have exactly three keys: '
                        '"prediction" (either "Real" or "Fake"), '
                        '"reasoning" (2-3 sentences explaining your verdict and how the sources support or fail to cover it), '
                        '"confidence" (either "High", "Medium", or "Low").'
                    ),
                },
                {
                    "role": "user",
                    "content": f"""Analyze this news article for authenticity:

Article:
---
{article_text_to_analyze[:3000]}
---
{sources_context}

Cross-check the article's claims against the web sources above.
- Does the article match established facts and reputable reporting?
- Are the sources corroborating, contradicting, or unrelated/missing?
- Is the tone and language consistent with legitimate journalism or misinformation?
""",
                },
            ],
            temperature=0.2,
            max_tokens=400,
        )

        raw_text = response.choices[0].message.content
        if not raw_text:
            raise HTTPException(status_code=500, detail="AI returned an empty response.")

        ai_response = extract_json(raw_text)

        prediction = ai_response.get("prediction", "Error")
        reasoning = ai_response.get("reasoning", "No reasoning provided.")
        confidence = ai_response.get("confidence", "Medium")

        if prediction not in ("Real", "Fake"):
            prediction = "Error"
        if confidence not in ("High", "Medium", "Low"):
            confidence = "Medium"

        text_snippet = (
            article_text_to_analyze[:400] + "..."
            if len(article_text_to_analyze) > 400
            else article_text_to_analyze
        )

        return {
            "status": "success",
            "prediction": prediction,
            "confidence": confidence,
            "scraped_text": text_snippet,
            "reasoning": reasoning,
            "sources": sources,
            "search_query": search_query,
        }

    except AuthenticationError:
        raise HTTPException(
            status_code=401,
            detail="Invalid GROQ_API_KEY. Please update your .env configuration.",
        )
    except HTTPException:
        raise
    except json.JSONDecodeError as e:
        raise HTTPException(
            status_code=500,
            detail=f"AI response could not be parsed as JSON: {e}. Raw: {raw_text[:300]}",
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"An unexpected error occurred: {e}")
