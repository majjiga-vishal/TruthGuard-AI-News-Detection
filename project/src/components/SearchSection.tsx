import { useState } from "react";
import {
  Search, Shield, AlertTriangle, CheckCircle, XCircle,
  Loader2, BrainCircuit, ExternalLink, Globe
} from "lucide-react";
import { checkNews, Source, VerifyResult } from "../api";

export default function SearchSection() {
  const [searchInput, setSearchInput] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [prediction, setPrediction] = useState<VerifyResult["prediction"] | null>(null);
  const [error, setError] = useState("");
  const [scrapedText, setScrapedText] = useState("");
  const [reasoning, setReasoning] = useState("");
  const [sources, setSources] = useState<Source[]>([]);
  const [confidence, setConfidence] = useState<VerifyResult["confidence"] | "">("");
  const [searchQuery, setSearchQuery] = useState("");

  const sampleClaims = [
    {
      label: "Real News Sample",
      text: "NASA's James Webb Space Telescope launched on December 25, 2021, and has captured deep infrared images of galaxy cluster SMACS 0723 from Lagrange Point 2.",
    },
    {
      label: "Misinformation Sample",
      text: "Scientists have confirmed that drinking hot water with lemon every morning completely cures cancer within 30 days, and a secret WHO study was suppressed.",
    },
  ];

  const handleAnalyze = async () => {
    if (!searchInput.trim() || isAnalyzing) return;

    setIsAnalyzing(true);
    setPrediction(null);
    setError("");
    setScrapedText("");
    setReasoning("");
    setSources([]);
    setConfidence("");
    setSearchQuery("");

    try {
      const data = await checkNews(searchInput);

      if (data.prediction === "Error") {
        setError(data.reasoning || "Unable to classify this article.");
        return;
      }

      setPrediction(data.prediction);
      if (data.scraped_text) setScrapedText(data.scraped_text);
      if (data.reasoning) setReasoning(data.reasoning);
      if (data.sources) setSources(data.sources);
      if (data.confidence) setConfidence(data.confidence);
      if (data.search_query) setSearchQuery(data.search_query);

    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to connect to the verification service.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const RiskIcon = prediction === "Real" ? CheckCircle : XCircle;
  const riskText = prediction === "Real" ? "LOW RISK DETECTED" : "HIGH RISK DETECTED";
  const riskColor = prediction === "Real" ? "text-green-400" : "text-red-400";
  const badgeBg = prediction === "Real"
    ? "bg-green-600/20 border-green-500/30"
    : "bg-red-600/20 border-red-500/30";
  const iconBg = prediction === "Real" ? "bg-green-600" : "bg-red-600";

  const confidenceColor =
    confidence === "High" ? "text-green-400 bg-green-600/20 border-green-500/30" :
    confidence === "Low"  ? "text-red-400 bg-red-600/20 border-red-500/30" :
                            "text-yellow-400 bg-yellow-600/20 border-yellow-500/30";

  return (
    <div className="max-w-4xl mx-auto">
      {/* Input Card */}
      <div className="bg-black/40 backdrop-blur-md rounded-2xl border border-red-500/30 p-8 mb-8">
        <div className="text-center mb-6">
          <h2 className="text-3xl font-bold text-white mb-3">Verify News Authenticity</h2>
          <p className="text-red-100">Paste a news article URL or text to analyze its credibility</p>
        </div>
        <div className="relative">
          <textarea
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                handleAnalyze();
              }
            }}
            placeholder="Enter news article URL or paste the article text here... (Ctrl+Enter to verify)"
            rows={4}
            className="w-full px-6 py-4 bg-black/60 border border-red-500/40 rounded-xl text-white placeholder-red-200/60 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none text-lg"
          />
          <button
            onClick={handleAnalyze}
            disabled={!searchInput.trim() || isAnalyzing}
            aria-label="Analyze news authenticity"
            className="absolute bottom-4 right-4 bg-gradient-to-r from-red-600 to-red-700 text-white p-3 rounded-lg hover:from-red-700 hover:to-red-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
          >
            {isAnalyzing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-2 mt-4">
          <span className="text-xs text-red-200/70">Try an example:</span>
          {sampleClaims.map((sample) => (
            <button
              key={sample.label}
              type="button"
              onClick={() => setSearchInput(sample.text)}
              className="text-xs px-3 py-1.5 rounded-full bg-red-950/60 hover:bg-red-900/70 border border-red-500/30 text-red-100 transition-colors"
            >
              {sample.label}
            </button>
          ))}
          {searchInput && (
            <button
              type="button"
              onClick={() => {
                setSearchInput("");
                setPrediction(null);
                setError("");
              }}
              className="text-xs px-3 py-1.5 rounded-full bg-black/50 hover:bg-black/70 border border-white/10 text-red-200/80 ml-auto transition-colors"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Loading State */}
      {isAnalyzing && (
        <div className="bg-black/40 backdrop-blur-md rounded-2xl border border-red-500/30 p-8 mb-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-red-600 to-red-700 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Analyzing Content...</h3>
            <p className="text-red-100">Searching the web and cross-verifying sources</p>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && !isAnalyzing && (
        <div className="bg-yellow-900/30 backdrop-blur-md rounded-2xl border border-yellow-500/30 p-8 mb-8">
          <div className="flex items-center gap-3 text-yellow-300">
            <AlertTriangle className="w-6 h-6" />
            <p className="text-lg font-semibold">{error}</p>
          </div>
        </div>
      )}

      {/* Result State */}
      {prediction && !isAnalyzing && (
        <div className={`backdrop-blur-md rounded-2xl p-8 border ${badgeBg} space-y-6`}>

          {/* Verdict Header */}
          <div className="text-center">
            <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 ${iconBg}`}>
              <RiskIcon className="w-10 h-10 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">
              {prediction === "Real" ? "Likely Authentic" : "Potentially Misleading"}
            </h3>
            <p className={`text-lg font-semibold ${riskColor}`}>{riskText}</p>

            {/* Confidence Badge */}
            {confidence && (
              <span className={`inline-block mt-3 px-4 py-1 rounded-full text-sm font-semibold border ${confidenceColor}`}>
                {confidence} Confidence
              </span>
            )}
          </div>

          {/* AI Reasoning */}
          {reasoning && (
            <div className="pt-6 border-t border-white/10">
              <div className="flex items-center space-x-2 mb-3">
                <BrainCircuit className="w-5 h-5 text-white" />
                <h4 className="font-semibold text-white">AI Reasoning:</h4>
              </div>
              <p className="text-sm text-red-200/80 bg-black/30 p-4 rounded-lg leading-relaxed">
                {reasoning}
              </p>
            </div>
          )}

          {/* Web Sources */}
          <div className="pt-6 border-t border-white/10">
            <div className="flex items-center space-x-2 mb-4">
              <Globe className="w-5 h-5 text-white" />
              <h4 className="font-semibold text-white">Sources Found on the Web:</h4>
              {searchQuery && (
                <span className="text-xs text-red-300/60 ml-auto">
                  Searched: "{searchQuery}"
                </span>
              )}
            </div>
            {sources.length > 0 ? (
              <div className="space-y-3">
                {sources.map((source, index) => (
                  <a
                    key={index}
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-3 bg-black/30 hover:bg-black/50 transition-colors p-4 rounded-lg group"
                  >
                    <span className="text-red-400 font-bold text-sm mt-0.5 shrink-0">
                      {index + 1}.
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-white text-sm font-medium group-hover:text-red-300 transition-colors truncate">
                          {source.title}
                        </p>
                        <ExternalLink className="w-3 h-3 text-red-400 shrink-0" />
                      </div>
                      <p className="text-xs text-red-200/60 mt-1 line-clamp-2">
                        {source.snippet}
                      </p>
                    </div>
                  </a>
                ))}
              </div>
            ) : (
              <p className="text-xs text-red-200/70 bg-black/30 p-3 rounded-lg">
                No external web sources were returned for this query; verdict relies on AI claim evaluation.
              </p>
            )}
          </div>

          {/* Analyzed Text Snippet */}
          {scrapedText && (
            <div className="pt-6 border-t border-white/10">
              <h4 className="font-semibold text-white mb-3">Analyzed Text Snippet:</h4>
              <p className="text-sm text-red-200/80 italic bg-black/30 p-4 rounded-lg">
                "{scrapedText}"
              </p>
            </div>
          )}

        </div>
      )}
    </div>
  );
}