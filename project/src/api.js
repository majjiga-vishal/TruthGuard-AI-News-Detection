export async function checkNews(text) {
  const response = await fetch("http://127.0.0.1:8000/predict", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ text }),
  });

  if (!response.ok) {
    throw new Error("API request failed");
  }

  const data = await response.json();
  
  // ======================================================================
  // THE ONLY CHANGE IS THIS LINE:
  return data; // "Fake" or "True"  <- This now returns the full object
  // ======================================================================
}