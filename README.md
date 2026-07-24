# 🛡️ KAVACH AI
### AI-Powered Crime Intelligence, Investigation & Decision Support Platform for Karnataka State Police

<p align="center">
  <img src="https://img.shields.io/badge/AI-Gemini-blue?style=for-the-badge">
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react">
  <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript">
  <img src="https://img.shields.io/badge/Zoho-Catalyst-E42527?style=for-the-badge">
  <img src="https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge">
</p>

---

# 📌 Overview

KAVACH AI is an enterprise-grade AI-powered Crime Intelligence & Investigation Support Platform developed for the Karnataka State Police as part of **Hack2Skill Datathon 2026**.

The platform transforms fragmented police records into actionable intelligence using Generative AI, Graph Intelligence, Predictive Analytics, Geospatial Visualization, and Natural Language Processing.

Instead of functioning as a chatbot, KAVACH AI behaves like an AI Intelligence Officer capable of generating investigation reports, identifying criminal networks, predicting crime risks, and assisting officers in real-time decision-making.

---

# 🚔 Problem Statement

Modern police departments handle millions of crime records across FIRs, arrests, suspects, vehicles, criminal histories, and geographical locations.

Traditional dashboards suffer from:

- Static reporting
- Manual SQL queries
- Fragmented databases
- Slow investigations
- Lack of predictive intelligence
- Poor visualization of criminal relationships

KAVACH AI solves these challenges through an AI-native intelligence platform.

---

# ✨ Key Features

## 🧠 AI Investigation Assistant

- Natural Language Crime Queries
- Context-aware conversations
- Multi-turn investigation
- AI-generated investigation strategy
- Bilingual Support (English & Kannada)

---

## 📊 Operational Intelligence Dashboard

- Daily Intelligence Brief
- Crime Summary
- Active FIR Statistics
- High Risk Alerts
- Investigation Queue
- District Monitoring

---

## 🌍 Geospatial Intelligence

- Interactive Karnataka GIS Map
- Crime Heatmaps
- District-wise Analytics
- Crime Hotspot Detection
- Geo-based Investigation

---

## 🕸 Criminal Network Analysis

- Relationship Graphs
- Gang Detection
- Suspect Connections
- Timeline Analysis
- Social Network Intelligence

---

## 📈 Predictive Analytics

- Crime Trend Prediction
- Repeat Offender Detection
- Risk Scoring
- Pattern Recognition
- Early Warning Alerts

---

## 📑 AI Intelligence Report Generator

Generates official police intelligence reports including:

- Executive Summary
- Crime Pattern Analysis
- Risk Assessment
- Investigation Timeline
- Recommended Actions
- Confidence Score
- Evidence Summary

Reports can be exported as:

- PDF
- Print Format

---

## 🔍 AI SQL Engine

Converts Natural Language into SQL queries.

Example:

> Show all cyber crimes in Bengaluru during last 30 days.

↓

Automatically generates SQL and retrieves matching records.

---

## 📚 Knowledge Graph Engine

- Suspect Connections
- Vehicle Links
- Criminal Associations
- FIR Relationships
- Officer Intelligence Network

---

## 🎙 Voice Investigation

- Voice Input
- Voice Output
- AI Investigation Narration

---

## 🔒 Enterprise Security

- Role Based Access Control
- JWT Authentication Ready
- Audit Trail
- Investigation Logs
- Secure API Layer

---

# 🧩 Modules

- Command Dashboard
- AI Investigation Assistant
- Investigation Workspace
- Criminal Network Graph
- Geospatial Intelligence
- Predictive AI
- Daily Intelligence Brief
- FIR Database Explorer
- AI Report Generator
- Admin & Audit Trail

---

# 🏗 System Architecture

```
Police Records
        │
        ▼
Node.js + Express Backend
        │
        ▼
AI Processing Layer
 ├── Gemini AI
 ├── SQL Agent
 ├── Knowledge Graph
 ├── RAG Engine
 ├── Recommendation Engine
 └── Report Generator
        │
        ▼
React Dashboard
        │
        ▼
Police Officer
```

---

# 🛠 Tech Stack

## Frontend

- React 19
- TypeScript
- Vite
- Tailwind CSS
- Recharts
- Leaflet Maps
- Lucide Icons

---

## Backend

- Node.js
- Express
- TypeScript
- ESBuild

---

## AI

- Google Gemini API
- Prompt Engineering
- Retrieval-Augmented Generation (RAG)
- Knowledge Graph Intelligence
- AI Report Generation

---

## Visualization

- Leaflet GIS
- Recharts
- Crime Heatmaps
- Timeline Analysis

---

## Deployment

- Zoho Catalyst AppSail
- GitHub
- Node.js Runtime

---

# 📂 Project Structure

```
src
│
├── components
├── context
├── data
├── ml
│
├── server
│   ├── ai
│   │   ├── sqlAgent.ts
│   │   ├── ragEngine.ts
│   │   ├── reportGenerator.ts
│   │   ├── recommendationEngine.ts
│   │   ├── knowledgeGraphAgent.ts
│   │   └── langGraphOrchestrator.ts
│
├── App.tsx
├── main.tsx
└── index.css

server.ts

package.json
```

---

# ⚙ Installation

Clone the repository

```bash
git clone https://github.com/<username>/kavach-ai.git
```

Install dependencies

```bash
npm install
```

Create environment file

```
.env
```

Add

```env
GEMINI_API_KEY=YOUR_API_KEY
```

Run

```bash
npm run dev
```

Build

```bash
npm run build
```

---

# 🚀 Deployment (Zoho Catalyst)

Configure AppSail

Runtime

```
Node.js 22
```

Build Command

```bash
npm install
npm run build
```

Start Command

```bash
node dist/server.cjs
```

Environment Variables

```
GEMINI_API_KEY
```

Deploy using

- Catalyst CLI
- GitHub Integration
- AppSail

---

# 🎯 Future Enhancements

- Live CCTNS Integration
- ANPR Camera Integration
- Face Recognition
- CCTV Video Intelligence
- Mobile Police Application
- Drone Surveillance Integration
- Multi-State Intelligence Sharing
- Real-Time Emergency Response
- Crime Forecasting using ML
- Automated FIR Classification

---

# 📊 Impact

KAVACH AI helps law enforcement by:

- Reducing investigation time
- Improving decision accuracy
- Detecting organized crime faster
- Identifying crime hotspots
- Enhancing officer productivity
- Supporting proactive policing
- Generating explainable AI intelligence

---

# 👥 Target Users

- Police Constables
- Sub Inspectors
- Circle Inspectors
- ACP/DCP
- SP
- Commissioner of Police
- Crime Branch
- State Intelligence Bureau

---

# 🏆 Hackathon

**Hack2Skill Datathon 2026**

Challenge:

**AI-Driven Crime Analytics & Visualization Platform**

---

# 👨‍💻 Developed By

**Team NullPointer**

Project Lead:
**Tushar**

Built using:

- Google Gemini
- React
- TypeScript
- Express
- Zoho Catalyst

---

# 📄 License

This project is developed solely for educational, research, and hackathon purposes.

The crime data used within the application is demonstration data and does not represent real-world police records.

© 2026 Team NullPointer
