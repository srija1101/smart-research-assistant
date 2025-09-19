import React, { useState, useEffect } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { FiUpload, FiFileText } from "react-icons/fi";
import "./App.css";

const API = "http://localhost:5000"; // backend URL

export default function App() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [history, setHistory] = useState([]);
  const [files, setFiles] = useState(null);
  const [usage, setUsage] = useState({ reportsGenerated: 0, creditsUsed: 0 });
  const [sources, setSources] = useState({ docs: [], news: [] });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchUsage();
    fetchSources();
  }, []);

  async function fetchUsage() {
    try {
      const res = await axios.get(`${API}/api/usage`);
      setUsage(res.data.usage || { reportsGenerated: 0, creditsUsed: 0 });
    } catch (err) {
      console.warn("usage fetch failed", err);
    }
  }

  async function fetchSources() {
    try {
      const res = await axios.get(`${API}/api/sources`);
      setSources(res.data || { docs: [], news: [] });
    } catch (err) {
      console.warn("sources fetch failed", err);
    }
  }

  async function handleUpload(e) {
    e.preventDefault();
    if (!files || files.length === 0) return alert("Pick files first");

    const fd = new FormData();
    for (const f of files) fd.append("files", f);

    setLoading(true);
    try {
      await axios.post(`${API}/api/upload`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setFiles(null);
      fetchSources();
      alert("✅ Files uploaded!");
    } catch (err) {
      console.error(err);
      alert("❌ Upload failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleAsk() {
    if (!question.trim()) return;
    setLoading(true);
    try {
      const res = await axios.post(`${API}/api/research/ask`, { question });
      const r = res.data.report;
      setAnswer(r.answer);
      setHistory((h) => [
        { q: question, a: (r.answer || "").slice(0, 300) },
        ...h,
      ]);
      setUsage(res.data.usage || usage);
    } catch (err) {
      console.error(err);
      setAnswer("❌ Error: Could not fetch response from backend.");
    } finally {
      setLoading(false);
    }
  }

  async function mockIngestNews() {
    const sample = {
      title: `Mock News (${new Date().toLocaleTimeString()})`,
      url: "https://example.com/news",
      content:
        "This is a short mock news item. Latest updates about AI and research. Used for live refreshing of answers.",
    };
    await axios.post(`${API}/api/news/ingest`, sample);
    fetchSources();
    alert("📰 Mock news ingested (Pathway simulation).");
  }

  return (
    <div className="min-h-screen bg-gradient-to-tr from-pink-400 via-purple-500 to-indigo-600 text-gray-900">
      {/* Header */}
      <header className="max-w-7xl mx-auto p-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="bg-white rounded-full p-3 shadow-lg">
            <FiFileText className="text-3xl text-indigo-600" />
          </div>
          <div>
            <h1 className="text-4xl font-extrabold text-white">
              Smart Research Assistant
            </h1>
            <p className="text-sm text-white/80">
              Evidence-based reports • File + live data • Pay-per-report
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="bg-white/80 px-4 py-2 rounded-lg shadow">
            <strong>{usage.reportsGenerated}</strong> reports
          </div>
          <div className="bg-white/80 px-4 py-2 rounded-lg shadow">
            <strong>{usage.creditsUsed}</strong> credits used
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Sidebar */}
        <aside className="col-span-1 bg-white/20 backdrop-blur rounded-xl p-4 border border-white/30">
          <h3 className="text-white text-xl font-semibold mb-3">📁 Upload PDFs</h3>
          <form onSubmit={handleUpload} className="space-y-2">
            <input
              type="file"
              accept="application/pdf"
              multiple
              onChange={(e) => setFiles(e.target.files)}
            />
            <button
              className="w-full mt-2 bg-gradient-to-r from-yellow-400 to-orange-500 text-white py-2 rounded-lg shadow-lg"
              disabled={loading}
            >
              <FiUpload className="inline mr-2" />
              {loading ? "Uploading..." : "Upload & Ingest"}
            </button>
          </form>

          <div className="mt-6 text-white">
            <h4 className="font-semibold">Sources</h4>
            <div className="mt-3 space-y-2 max-h-64 overflow-y-auto">
              <div className="text-sm">
                <div className="font-semibold">Documents</div>
                {sources.docs.length === 0 && (
                  <div className="italic text-white/70">No docs yet</div>
                )}
                {sources.docs.map((d) => (
                  <div
                    key={d._id}
                    className="bg-white/80 text-indigo-800 p-2 rounded mt-2 text-sm"
                  >
                    {d.filename}
                  </div>
                ))}
              </div>

              <div className="text-sm mt-4">
                <div className="font-semibold">News / Live</div>
                {sources.news.length === 0 && (
                  <div className="italic text-white/70">No live sources</div>
                )}
                {sources.news.map((n) => (
                  <div
                    key={n._id}
                    className="bg-white/80 text-indigo-800 p-2 rounded mt-2 text-sm"
                  >
                    {n.title}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6">
            <button
              onClick={mockIngestNews}
              className="w-full bg-indigo-700 text-white py-2 rounded-lg"
            >
              ➕ Simulate Pathway (news)
            </button>
          </div>
        </aside>

        {/* Main section */}
        <section className="col-span-2 bg-white/30 backdrop-blur-xl rounded-2xl p-6 border border-white/40">
          <h2 className="text-2xl font-bold text-white mb-4">
            🔍 Ask a research question
          </h2>

          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="E.g., Summarize the latest breakthroughs on federated learning and cite sources."
            rows={4}
            className="w-full rounded-lg p-4 mb-4"
          />

          <div className="flex gap-3">
            <button
              onClick={handleAsk}
              className="bg-gradient-to-r from-green-400 to-blue-500 text-white px-6 py-2 rounded-lg shadow"
            >
              {loading ? "Thinking..." : "Generate Report (1 credit)"}
            </button>

            <button
              onClick={() => {
                setQuestion("");
                setAnswer("");
              }}
              className="bg-white text-indigo-700 px-4 py-2 rounded-lg shadow"
            >
              Clear
            </button>
          </div>

          <div className="mt-6">
            <h3 className="text-white text-xl font-semibold">Answer:</h3>
            <div className="mt-2 answer-box min-h-[120px]">
              {answer ? (
                <div
                  dangerouslySetInnerHTML={{
                    __html: answer.replace(/\n/g, "<br/>"),
                  }}
                />
              ) : (
                <div className="text-gray-600">
                  No answer yet — ask a question to generate a report.
                </div>
              )}
            </div>
          </div>

          <div className="mt-6">
            <h3 className="text-white text-xl font-semibold">Recent Queries</h3>
            <ul className="mt-3 space-y-3">
              {history.length === 0 && (
                <div className="text-white/80 italic">No queries yet</div>
              )}
              {history.map((h, idx) => (
                <li key={idx} className="bg-white/90 p-3 rounded-lg shadow">
                  <div className="font-semibold text-indigo-700">Q: {h.q}</div>
                  <div className="text-gray-800">A: {h.a}</div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
    </div>
  );
}