# AuraFinance - SME Financial Management & AI Analytics Platform

AuraFinance is an enterprise-grade, AI-powered financial management platform designed for SMEs, CFOs, accountants, and financial advisors.

## Features

- 📊 **Real-time Financial Dashboard**: Track net revenue, operating expenses, cash flow velocity, and overall financial health.
- ⚡ **AI Copilot & Assistant**: Context-aware AI assistant powered by Gemini 3.5 for real-time ledger querying, tax planning, and anomaly analysis.
- 🛡️ **Fraud & Anomaly Scan**: Automated risk-scoring to detect duplicate invoices, compliance issues, and unusual transactions.
- 💼 **Multi-Department Budgeting**: Department-wise budget allocation, variance tracking, and threshold alerts.
- 🧾 **Client Invoicing & Reconciliation**: Manage invoices, automated payment tracking, credit limits, and bank reconciliation.
- 🏛️ **GST & Tax Advisory**: GST input tax credit (ITC) calculations, quarterly tax estimation, and compliance insights.

## Quick Start

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended)
- `npm` or `bun`

### Setup Instructions

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment Variables**:
   Create a `.env` file in the root directory (refer to `.env.example`):
   ```env
   PORT=3000
   GEMINI_API_KEY="your-gemini-api-key"
   ```

3. **Development Mode**:
   ```bash
   npm run dev
   ```

4. **Production Build & Execution**:
   ```bash
   npm run build
   npm run start
   ```

## Production Architecture

- **Frontend**: React 19, TypeScript, Tailwind CSS, Recharts, Lucide Icons, Framer Motion
- **Backend**: Node.js, Express, Vite SSG/SPA Middleware, Esbuild
- **AI Integration**: `@google/genai` (Gemini 3.5 Flash)
