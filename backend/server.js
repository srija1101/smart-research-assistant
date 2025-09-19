import 'dotenv/config';
import OpenAI from "openai";

import express from "express";
import cors from "cors";
import multer from "multer";
import path from "path";
import fs from "fs";

const app = express();
const PORT = 5000;

// Middlewares
app.use(cors());
app.use(express.json());

// Storage for uploaded PDFs
const upload = multer({ dest: "uploads/" });

// In-memory DB (for demo) — replace with MongoDB/Postgres if needed
let usage = { reportsGenerated: 0, creditsUsed: 0 };
let docs = [];
let news = [];

/* ---------------- ROUTES ---------------- */

// Get usage stats
app.get("/api/usage", (req, res) => {
  res.json({ usage });
});

// Get all sources (docs + news)
app.get("/api/sources", (req, res) => {
  res.json({ docs, news });
});

// Upload PDF documents
app.post("/api/upload", upload.array("files"), (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ error: "No files uploaded" });
  }

  req.files.forEach((file) => {
    docs.push({
      _id: Date.now() + "_" + file.originalname,
      filename: file.originalname,
      path: file.path,
    });
  });

  res.json({ message: "Files uploaded successfully", docs });
});

// Handle research question
app.post("/api/research/ask", (req, res) => {
  const { question } = req.body;

  if (!question) {
    return res.status(400).json({ error: "Question required" });
  }

 // Mock answer (you can integrate OpenAI, HuggingFace, etc.)
  const mockAnswer = `This is a mock answer for: "${question}". 
  Future enhancement: integrate LLMs or retrieval from PDFs/news.`;
  usage.reportsGenerated += 1;
  usage.creditsUsed += 1;

  res.json({
    report: { answer: mockAnswer },
    usage,
  });
});





   

// Ingest mock news/live data
app.post("/api/news/ingest", (req, res) => {
  const { title, url, content } = req.body;

  if (!title || !url) {
    return res.status(400).json({ error: "Invalid news item" });
  }

  const newsItem = {
    _id: Date.now().toString(),
    title,
    url,
    content,
  };

  news.unshift(newsItem);

  res.json({ message: "News ingested", news });
});

/* ---------------- SERVER ---------------- */
app.listen(PORT, () => {
  console.log(`✅ Backend running at http://localhost:${PORT}`);
});
