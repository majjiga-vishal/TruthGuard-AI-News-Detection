export interface Source {
  url: string;
  title: string;
  snippet: string;
}

export interface VerifyResult {
  status: string;
  prediction: "Real" | "Fake" | "Error";
  confidence: "High" | "Medium" | "Low";
  scraped_text?: string;
  reasoning?: string;
  sources?: Source[];
  search_query?: string;
}

const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/$/, "") || "http://127.0.0.1:8000";

export async function checkNews(text: string): Promise<VerifyResult> {
  const response = await fetch(`${API_BASE_URL}/predict`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ text }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.detail || `API error: ${response.status}`);
  }

  return response.json();
}
