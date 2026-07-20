import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { 
  Transaction, 
  Budget, 
  SavingsGoal, 
  Invoice, 
  ClientProfile, 
  AuditLog, 
  SystemNotification, 
  UserRole,
  FraudAlert
} from "./src/types.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.use(express.json({ limit: '20mb' }));

// Production security headers middleware
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Normalize req.url for Vercel / serverless rewrites where /api prefix may be stripped
app.use((req, res, next) => {
  if (req.url !== '/' && !req.url.startsWith('/api')) {
    req.url = '/api' + (req.url.startsWith('/') ? '' : '/') + req.url;
  }
  next();
});

// Lazy initializer for Gemini client to prevent crashes if key is initially absent
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is required to use AI features.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Check if Gemini API is configured
function hasGeminiKey(): boolean {
  return !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY";
}

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "AuraFinance",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    hasGeminiKey: hasGeminiKey(),
    environment: process.env.NODE_ENV || "development"
  });
});

// -----------------------------------------------------------------------------
// In-Memory Database (Seeded with realistic, high-fidelity SME data for July 2026)
// -----------------------------------------------------------------------------
let transactions: Transaction[] = [
  {
    id: "tx-1",
    type: "income",
    amount: 1250000.00,
    category: "SaaS Enterprise License",
    date: "2026-07-18",
    description: "TCS Q3 Enterprise License SLA Contract",
    recurring: true,
    recurringInterval: "monthly",
    taxCategory: "Sales Revenue",
    currency: "INR",
    vendor: "Tata Consultancy Services (TCS)",
    department: "Sales"
  },
  {
    id: "tx-2",
    type: "income",
    amount: 650000.00,
    category: "Professional Services",
    date: "2026-07-15",
    description: "Mahindra Tech Integration & Corporate Training",
    recurring: false,
    taxCategory: "Service Revenue",
    currency: "INR",
    vendor: "Mahindra Digital",
    department: "Services"
  },
  {
    id: "tx-3",
    type: "income",
    amount: 350000.00,
    category: "SaaS Starter Subscriptions",
    date: "2026-07-02",
    description: "Razorpay Recurring Payout - Self-Service SLA",
    recurring: true,
    recurringInterval: "monthly",
    taxCategory: "Sales Revenue",
    currency: "INR",
    vendor: "Razorpay Customers",
    department: "Sales"
  },
  {
    id: "tx-4",
    type: "expense",
    amount: 980000.00,
    category: "Cloud Infrastructure",
    date: "2026-07-10",
    description: "Amazon Web Services Hosting - Mumbai Region Clusters",
    recurring: true,
    recurringInterval: "monthly",
    taxCategory: "Software & Technology Services",
    currency: "INR",
    vendor: "AWS India",
    gstRate: 18,
    gstAmount: 176400.00,
    department: "Engineering"
  },
  {
    id: "tx-5",
    type: "expense",
    amount: 250000.00,
    category: "Digital Advertising",
    date: "2026-07-12",
    description: "Google Ads India Q3 Campaign Launch",
    recurring: false,
    taxCategory: "Advertising & Marketing",
    currency: "INR",
    vendor: "Google Cloud India",
    gstRate: 18,
    gstAmount: 45000.00,
    department: "Marketing"
  },
  {
    id: "tx-6",
    type: "expense",
    amount: 400000.00,
    category: "Office Leases",
    date: "2026-07-01",
    description: "Prestige Tech Park Office Rent - Bangalore HQ",
    recurring: true,
    recurringInterval: "monthly",
    taxCategory: "Rent & Facilities",
    currency: "INR",
    vendor: "WeWork India",
    gstRate: 18,
    gstAmount: 72000.00,
    department: "Operations"
  },
  {
    id: "tx-7",
    type: "expense",
    amount: 120000.00,
    category: "SaaS Tools",
    date: "2026-07-05",
    description: "Salesforce India CRM Monthly License Charge",
    recurring: true,
    recurringInterval: "monthly",
    taxCategory: "Software & Technology Services",
    currency: "INR",
    vendor: "Salesforce India",
    gstRate: 18,
    gstAmount: 21600.00,
    department: "Sales"
  },
  {
    id: "tx-8",
    type: "expense",
    amount: 35000.00,
    category: "Team Meals",
    date: "2026-07-14",
    description: "Swiggy Corporate Catering - All-Hands Strategy Session",
    recurring: false,
    taxCategory: "Meals & Entertainment",
    currency: "INR",
    vendor: "Zomato Enterprise Meals",
    gstRate: 5,
    gstAmount: 1750.00,
    department: "Engineering"
  },
  {
    id: "tx-9",
    type: "expense",
    amount: 340000.00,
    category: "Office Utilities",
    date: "2026-07-19",
    description: "BESCOM Electricity Board - Standard Utility Billing",
    recurring: false,
    taxCategory: "Rent & Facilities",
    currency: "INR",
    vendor: "BESCOM Bangalore",
    department: "Operations",
    isFlagged: false,
    riskScore: 5
  },
  {
    id: "tx-10",
    type: "expense",
    amount: 340000.00,
    category: "Office Utilities",
    date: "2026-07-19",
    description: "BESCOM Electricity Board - Monthly Utility charge",
    recurring: false,
    taxCategory: "Rent & Facilities",
    currency: "INR",
    vendor: "BESCOM Bangalore",
    department: "Operations",
    isFlagged: true,
    riskScore: 88,
    flagReason: "Duplicate transaction pattern detected: Identical amount (₹3,40,000.00) and vendor on the same day. Potential duplicate invoice fraud."
  },
  {
    id: "tx-11",
    type: "expense",
    amount: 1200000.00,
    category: "Executive Retreat",
    date: "2026-07-16",
    description: "Taj Hotels Goa Luxury Strategic C-Suite Offsite Retreat",
    recurring: false,
    taxCategory: "Meals & Entertainment",
    currency: "INR",
    vendor: "Taj Hotels Goa",
    department: "Management",
    isFlagged: true,
    riskScore: 74,
    flagReason: "Anomalous non-standard luxury spending. Out-of-bounds expense for the management department budget threshold."
  }
];

let budgets: Budget[] = [
  { id: "b-1", month: "2026-07", department: "Engineering", allocated: 1050000, actual: 1015000, alertsEnabled: true },
  { id: "b-2", month: "2026-07", department: "Marketing", allocated: 500000, actual: 250000, alertsEnabled: true },
  { id: "b-3", month: "2026-07", department: "Operations", allocated: 800000, actual: 1080000, alertsEnabled: true }, // Alert: Overspent!
  { id: "b-4", month: "2026-07", department: "Sales", allocated: 250000, actual: 120000, alertsEnabled: true },
  { id: "b-5", month: "2026-07", department: "Services", allocated: 400000, actual: 0, alertsEnabled: false }
];

let savingsGoals: SavingsGoal[] = [
  { id: "sg-1", name: "Q3 Runway Reserve (FD)", target: 5000000, current: 3800000, deadline: "2026-09-30" },
  { id: "sg-2", name: "GST & Tax Reserve Fund 2026", target: 3000000, current: 1850000, deadline: "2026-12-15" },
  { id: "sg-3", name: "Bangalore Office Expansion", target: 1000000, current: 950000, deadline: "2026-08-01" }
];

let invoices: Invoice[] = [
  {
    id: "inv-1",
    invoiceNumber: "INV-2026-001",
    clientName: "TCS",
    clientEmail: "billing@tcs.com",
    amount: 1250000.00,
    date: "2026-07-01",
    dueDate: "2026-07-31",
    status: "unpaid",
    recurring: true,
    recurringInterval: "monthly",
    items: [
      { id: "i-1", description: "Q3 Enterprise SaaS Subscription License", qty: 1, rate: 1000000 },
      { id: "i-2", description: "Enterprise Priority Support SLA", qty: 1, rate: 250000 }
    ],
    qrCodeData: "AuraFinance|INV-2026-001|TCS|1250000"
  },
  {
    id: "inv-2",
    invoiceNumber: "INV-2026-002",
    clientName: "Mahindra Digital",
    clientEmail: "accounts@mahindra.com",
    amount: 650000.00,
    date: "2026-07-05",
    dueDate: "2026-07-20",
    status: "paid",
    recurring: false,
    items: [
      { id: "i-3", description: "Custom REST Integration Implementation Consulting", qty: 1, rate: 650000 }
    ],
    qrCodeData: "AuraFinance|INV-2026-002|Mahindra Digital|650000"
  },
  {
    id: "inv-3",
    invoiceNumber: "INV-2026-003",
    clientName: "ICICI Securities",
    clientEmail: "ap@icicisecurities.com",
    amount: 500000.00,
    date: "2026-06-10",
    dueDate: "2026-07-10",
    status: "overdue",
    recurring: false,
    items: [
      { id: "i-4", description: "Predictive Analytics Engine Setup Fee", qty: 1, rate: 350000 },
      { id: "i-5", description: "CFO Advisory Dashboard Implementation", qty: 1, rate: 150000 }
    ],
    qrCodeData: "AuraFinance|INV-2026-003|ICICI Securities|500000"
  },
  {
    id: "inv-4",
    invoiceNumber: "INV-2026-004",
    clientName: "L&T Corporate",
    clientEmail: "finance@ltindia.com",
    amount: 960000.00,
    date: "2026-07-15",
    dueDate: "2026-08-15",
    status: "unpaid",
    recurring: true,
    recurringInterval: "monthly",
    items: [
      { id: "i-6", description: "Platform API Usage & Microservices Licensing", qty: 1, rate: 960000 }
    ],
    qrCodeData: "AuraFinance|INV-2026-004|L&T Corporate|960000"
  }
];

let clients: ClientProfile[] = [
  {
    id: "cl-1",
    name: "TCS",
    email: "billing@tcs.com",
    companyName: "Tata Consultancy Services Ltd.",
    creditLimit: 5000000,
    outstandingAmount: 1250000,
    contractStatus: "active",
    paymentHistory: [
      { invoiceId: "inv-prev-1", amount: 1250000, date: "2026-06-01", status: "paid" },
      { invoiceId: "inv-prev-2", amount: 1250000, date: "2026-05-01", status: "paid" }
    ]
  },
  {
    id: "cl-2",
    name: "Mahindra Digital",
    email: "accounts@mahindra.com",
    companyName: "Mahindra Digital Solutions Ltd.",
    creditLimit: 2500000,
    outstandingAmount: 0,
    contractStatus: "active",
    paymentHistory: [
      { invoiceId: "inv-2", amount: 650000, date: "2026-07-15", status: "paid" }
    ]
  },
  {
    id: "cl-3",
    name: "ICICI Securities",
    email: "ap@icicisecurities.com",
    companyName: "ICICI Securities Ltd.",
    creditLimit: 1500000,
    outstandingAmount: 500000,
    contractStatus: "pending",
    paymentHistory: [
      { invoiceId: "inv-prev-3", amount: 410000, date: "2026-04-12", status: "late" }
    ]
  },
  {
    id: "cl-4",
    name: "L&T Corporate",
    email: "finance@ltindia.com",
    companyName: "Larsen & Toubro Ltd.",
    creditLimit: 10000000,
    outstandingAmount: 960000,
    contractStatus: "active",
    paymentHistory: []
  }
];

let auditLogs: AuditLog[] = [
  {
    id: "log-1",
    timestamp: "2026-07-20T06:12:00Z",
    action: "User Login",
    user: "Avishekh Jha",
    role: "CFO",
    details: "Authenticated successfully from IP 192.168.1.104",
    severity: "low"
  },
  {
    id: "log-2",
    timestamp: "2026-07-20T06:15:30Z",
    action: "Fraud Warning Dismissed",
    user: "Avishekh Jha",
    role: "CFO",
    details: "Audited BESCOM electricity bill, marked as safe duplicate",
    severity: "medium"
  },
  {
    id: "log-3",
    timestamp: "2026-07-19T21:44:12Z",
    action: "Anomaly Flagged",
    user: "AuraFinance System",
    role: "Auditor",
    details: "Automated transaction compliance sweep flagged Tx #tx-10 (BESCOM Bangalore)",
    severity: "high"
  },
  {
    id: "log-4",
    timestamp: "2026-07-18T10:00:00Z",
    action: "Invoice Created",
    user: "Finance Bot",
    role: "Accountant",
    details: "Generated automatic recurring invoice INV-2026-004 for L&T Corporate",
    severity: "low"
  }
];

let notifications: SystemNotification[] = [
  {
    id: "notif-1",
    timestamp: "2026-07-20T07:15:00-07:00",
    type: "fraud_alert",
    message: "High risk fraud alarm: Potential duplicate bill detected for BESCOM Bangalore (₹3,40,000.00). Check details.",
    read: false,
    severity: "critical"
  },
  {
    id: "notif-2",
    timestamp: "2026-07-19T14:30:00-07:00",
    type: "budget_exceeded",
    message: "Operations budget exceeded for July 2026. Allocated ₹8,00,000, spent ₹10,80,000 (+35.0%).",
    read: false,
    severity: "warning"
  },
  {
    id: "notif-3",
    timestamp: "2026-07-18T09:00:00-07:00",
    type: "payment_received",
    message: "Payment received: Mahindra Digital has paid Invoice INV-2026-002 (₹6,50,000.00).",
    read: true,
    severity: "info"
  },
  {
    id: "notif-4",
    timestamp: "2026-07-17T08:00:00-07:00",
    type: "invoice_due",
    message: "Invoice overdue notice: ICICI Securities has not settled INV-2026-003 (₹5,00,000.00). Due was 2026-07-10.",
    read: false,
    severity: "warning"
  },
  {
    id: "notif-5",
    timestamp: "2026-07-20T07:43:00-07:00",
    type: "ai_recommendation",
    message: "AI CFO Insight: Standardizing cloud resources or scheduling down AWS dev clusters could reduce Engineering overhead by up to ₹1,50,000 next month.",
    read: false,
    severity: "info"
  }
];

let fraudAlerts: FraudAlert[] = [
  {
    id: "fa-1",
    transactionId: "tx-10",
    type: "duplicate_invoice",
    message: "Identical billing entries from BESCOM Bangalore of ₹3,40,000.00 submitted on July 19. Highly probable invoice double-entry.",
    riskScore: 88,
    timestamp: "2026-07-19T21:44:12Z",
    resolved: false
  },
  {
    id: "fa-2",
    transactionId: "tx-11",
    type: "suspicious_transaction",
    message: "Luxury strategic offsite Goa retreat (₹12,00,000.00) deviates from normal SME operational expenditure profiles.",
    riskScore: 74,
    timestamp: "2026-07-16T18:30:00Z",
    resolved: false
  }
];

// Helper to recalculate actual budget spending
function recalculateBudgets() {
  budgets.forEach(b => {
    b.actual = transactions
      .filter(t => t.type === 'expense' && t.department === b.department && t.date.startsWith(b.month))
      .reduce((sum, t) => sum + t.amount, 0);
  });
}

// Recalculate outstanding invoice amounts for client outstanding limits
function recalculateClientsOutstanding() {
  clients.forEach(c => {
    c.outstandingAmount = invoices
      .filter(i => i.clientName.toLowerCase() === c.name.toLowerCase() && i.status !== 'paid')
      .reduce((sum, i) => sum + i.amount, 0);
  });
}

// Recalculate everything initially
recalculateBudgets();
recalculateClientsOutstanding();

// -----------------------------------------------------------------------------
// REST API Endpoints
// -----------------------------------------------------------------------------

// Comprehensive context retrieval
app.get("/api/db", (req, res) => {
  recalculateBudgets();
  recalculateClientsOutstanding();
  
  // Financial Summary stats
  const totalRevenue = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const cashFlow = totalRevenue - totalExpenses;
  const netProfit = totalRevenue - totalExpenses;
  
  const outstandingInvoices = invoices.filter(i => i.status !== 'paid').reduce((sum, i) => sum + i.amount, 0);
  const upcomingPayments = transactions
    .filter(t => t.type === 'expense' && t.recurring)
    .reduce((sum, t) => sum + t.amount, 0);
    
  // Dynamic business health score out of 100
  let healthScore = 82;
  if (totalExpenses > totalRevenue) healthScore -= 20;
  if (invoices.some(i => i.status === 'overdue')) healthScore -= 8;
  if (fraudAlerts.some(f => !f.resolved && f.riskScore > 75)) healthScore -= 5;
  healthScore = Math.max(10, Math.min(100, healthScore));

  res.json({
    transactions,
    budgets,
    savingsGoals,
    invoices,
    clients,
    auditLogs,
    notifications,
    fraudAlerts,
    summary: {
      totalRevenue,
      totalExpenses,
      cashFlow,
      netProfit,
      outstandingInvoices,
      upcomingPayments,
      healthScore
    },
    hasAiApiKey: hasGeminiKey()
  });
});

// Transaction Create/Update/Delete
app.post("/api/transactions", (req, res) => {
  const txData = req.body;
  const newTx: Transaction = {
    id: `tx-${Date.now()}`,
    type: txData.type || 'expense',
    amount: Number(txData.amount) || 0,
    category: txData.category || 'General',
    date: txData.date || new Date().toISOString().split('T')[0],
    description: txData.description || 'No description',
    recurring: !!txData.recurring,
    recurringInterval: txData.recurringInterval,
    taxCategory: txData.taxCategory || 'General Expenses',
    currency: txData.currency || 'INR',
    vendor: txData.vendor,
    gstRate: txData.gstRate ? Number(txData.gstRate) : undefined,
    gstAmount: txData.gstRate && txData.amount ? Number((txData.amount * Number(txData.gstRate) / 100).toFixed(2)) : undefined,
    department: txData.department || 'Operations'
  };

  // Auto Risk Scoring (Simple rules base)
  let isFlagged = false;
  let flagReason = "";
  let riskScore = 5;

  // 1. Check for duplicate invoices/transactions
  const matchingDuplicate = transactions.find(t => 
    t.vendor === newTx.vendor && 
    t.amount === newTx.amount && 
    t.type === newTx.type &&
    t.date === newTx.date &&
    t.id !== newTx.id
  );

  if (matchingDuplicate) {
    isFlagged = true;
    riskScore = 90;
    flagReason = `Identical duplicate warning: transaction found with exact vendor (${newTx.vendor}) and value (₹${newTx.amount.toLocaleString('en-IN')}) on the same date.`;
  }

  // 2. Check for suspicious luxury vendors or enormous out-of-budget spikes
  if (newTx.type === 'expense') {
    if (newTx.amount > 150000) {
      isFlagged = true;
      riskScore = Math.max(riskScore, 65);
      flagReason = flagReason ? flagReason + " Also flagged for high-value expenditure limit trigger." : "Flagged for high-value expenditure limit (₹1,50,000+). Needs manual approval.";
    }
    
    // Check if budget exceeded
    const matchedBudget = budgets.find(b => b.department === newTx.department);
    if (matchedBudget) {
      const projectedActual = matchedBudget.actual + newTx.amount;
      if (projectedActual > matchedBudget.allocated) {
        // Exceeded alert
        const excess = projectedActual - matchedBudget.allocated;
        const newNotif: SystemNotification = {
          id: `notif-${Date.now()}`,
          timestamp: new Date().toISOString(),
          type: "budget_exceeded",
          message: `Department Alert: adding this transaction will exceed the ${newTx.department} budget by ₹${excess.toLocaleString('en-IN')}.`,
          read: false,
          severity: "warning"
        };
        notifications.unshift(newNotif);
      }
    }
  }

  newTx.isFlagged = isFlagged;
  newTx.riskScore = riskScore;
  if (isFlagged) {
    newTx.flagReason = flagReason;
    
    // Create notification
    notifications.unshift({
      id: `notif-${Date.now()}-fraud`,
      timestamp: new Date().toISOString(),
      type: "fraud_alert",
      message: `Compliance Alert: ${flagReason}`,
      read: false,
      severity: "critical"
    });

    // Create fraud alert
    fraudAlerts.unshift({
      id: `fa-${Date.now()}`,
      transactionId: newTx.id,
      type: matchingDuplicate ? 'duplicate_invoice' : 'suspicious_transaction',
      message: flagReason,
      riskScore,
      timestamp: new Date().toISOString(),
      resolved: false
    });
  }

  transactions.unshift(newTx);
  recalculateBudgets();

  // Audit log
  auditLogs.unshift({
    id: `log-${Date.now()}`,
    timestamp: new Date().toISOString(),
    action: "Transaction Created",
    user: txData.actorName || "Staff Member",
    role: txData.actorRole || "Employee",
    details: `Added ${newTx.type} of ₹${newTx.amount.toLocaleString('en-IN')} for ${newTx.category}`,
    severity: isFlagged ? "high" : "low"
  });

  res.json(newTx);
});

// Update transaction
app.put("/api/transactions/:id", (req, res) => {
  const { id } = req.params;
  const index = transactions.findIndex(t => t.id === id);
  if (index === -1) return res.status(404).json({ error: "Transaction not found" });

  transactions[index] = { ...transactions[index], ...req.body };
  recalculateBudgets();
  res.json(transactions[index]);
});

// Delete transaction
app.delete("/api/transactions/:id", (req, res) => {
  const { id } = req.params;
  const index = transactions.findIndex(t => t.id === id);
  if (index === -1) return res.status(404).json({ error: "Transaction not found" });

  const deleted = transactions.splice(index, 1)[0];
  recalculateBudgets();

  auditLogs.unshift({
    id: `log-${Date.now()}`,
    timestamp: new Date().toISOString(),
    action: "Transaction Deleted",
    user: req.headers["x-user"] as string || "Staff Member",
    role: req.headers["x-role"] as UserRole || "Employee",
    details: `Removed transaction ${deleted.id} - ₹${deleted.amount.toLocaleString('en-IN')}`,
    severity: "medium"
  });

  res.json({ success: true, deleted });
});

// Budgets API
app.post("/api/budgets", (req, res) => {
  const newBudget: Budget = {
    id: `b-${Date.now()}`,
    month: req.body.month || "2026-07",
    department: req.body.department,
    allocated: Number(req.body.allocated) || 0,
    actual: 0,
    category: req.body.category,
    alertsEnabled: req.body.alertsEnabled !== false
  };
  budgets.push(newBudget);
  recalculateBudgets();
  res.json(newBudget);
});

app.put("/api/budgets/:id", (req, res) => {
  const { id } = req.params;
  const bIndex = budgets.findIndex(b => b.id === id);
  if (bIndex === -1) return res.status(404).json({ error: "Budget not found" });

  budgets[bIndex] = { ...budgets[bIndex], ...req.body };
  recalculateBudgets();
  res.json(budgets[bIndex]);
});

// Invoices API
app.post("/api/invoices", (req, res) => {
  const invData = req.body;
  const items = invData.items || [];
  const subTotal = items.reduce((sum: number, it: any) => sum + (Number(it.qty) * Number(it.rate)), 0);
  
  const newInvoice: Invoice = {
    id: `inv-${Date.now()}`,
    invoiceNumber: invData.invoiceNumber || `INV-2026-${Math.floor(100 + Math.random() * 900)}`,
    clientName: invData.clientName,
    clientEmail: invData.clientEmail || `${invData.clientName.toLowerCase().replace(/\s+/g, '')}@example.com`,
    amount: subTotal || Number(invData.amount) || 0,
    date: invData.date || new Date().toISOString().split('T')[0],
    dueDate: invData.dueDate || new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0],
    items: items,
    status: invData.status || 'unpaid',
    recurring: !!invData.recurring,
    recurringInterval: invData.recurringInterval,
    qrCodeData: `AuraFinance|${invData.invoiceNumber}|${invData.clientName}|${subTotal}`
  };

  invoices.unshift(newInvoice);
  recalculateClientsOutstanding();

  // Audit log
  auditLogs.unshift({
    id: `log-${Date.now()}`,
    timestamp: new Date().toISOString(),
    action: "Invoice Created",
    user: invData.actorName || "Staff Member",
    role: invData.actorRole || "Employee",
    details: `Created invoice ${newInvoice.invoiceNumber} for ${newInvoice.clientName} (₹${newInvoice.amount.toLocaleString('en-IN')})`,
    severity: "low"
  });

  // Create notification if invoice is created as unpaid
  if (newInvoice.status === 'unpaid') {
    notifications.unshift({
      id: `notif-${Date.now()}`,
      timestamp: new Date().toISOString(),
      type: "invoice_due",
      message: `Invoice created: ${newInvoice.invoiceNumber} sent to ${newInvoice.clientName}. Total: ₹${newInvoice.amount.toLocaleString('en-IN')}. Due date: ${newInvoice.dueDate}`,
      read: false,
      severity: "info"
    });
  }

  res.json(newInvoice);
});

app.put("/api/invoices/:id", (req, res) => {
  const { id } = req.params;
  const index = invoices.findIndex(i => i.id === id);
  if (index === -1) return res.status(404).json({ error: "Invoice not found" });

  const oldInvoice = invoices[index];
  invoices[index] = { ...oldInvoice, ...req.body };
  
  // If payment status flipped to paid, log it, create transaction!
  if (req.body.status === 'paid' && oldInvoice.status !== 'paid') {
    // Generate an automatic corresponding income transaction
    const newTx: Transaction = {
      id: `tx-auto-${Date.now()}`,
      type: 'income',
      amount: invoices[index].amount,
      category: "Invoice Payment",
      date: new Date().toISOString().split('T')[0],
      description: `Settle Invoice payment for ${invoices[index].invoiceNumber}`,
      recurring: false,
      taxCategory: "Sales Revenue",
      currency: "INR",
      vendor: invoices[index].clientName,
      department: "Sales"
    };
    transactions.unshift(newTx);
    recalculateBudgets();

    notifications.unshift({
      id: `notif-${Date.now()}-payment`,
      timestamp: new Date().toISOString(),
      type: "payment_received",
      message: `Payment Received: Invoice ${invoices[index].invoiceNumber} (₹${invoices[index].amount.toLocaleString('en-IN')}) settled by ${invoices[index].clientName}.`,
      read: false,
      severity: "info"
    });
  }

  recalculateClientsOutstanding();
  res.json(invoices[index]);
});

// Notifications Read
app.post("/api/notifications/read-all", (req, res) => {
  notifications.forEach(n => n.read = true);
  res.json({ success: true });
});

// Fraud Alerts Resolve
app.post("/api/fraud-alerts/:id/resolve", (req, res) => {
  const { id } = req.params;
  const alert = fraudAlerts.find(fa => fa.id === id);
  if (alert) {
    alert.resolved = true;
    
    // Also remove warning flags from transaction if related
    if (alert.transactionId) {
      const tx = transactions.find(t => t.id === alert.transactionId);
      if (tx) {
        tx.isFlagged = false;
        tx.riskScore = 5;
      }
    }

    auditLogs.unshift({
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      action: "Fraud Warning Resolved",
      user: req.body.user || "CFO User",
      role: req.body.role || "CFO",
      details: `Resolved fraud alarm: ${alert.message}`,
      severity: "medium"
    });
    
    res.json(alert);
  } else {
    res.status(404).json({ error: "Alert not found" });
  }
});

// Reset seed state endpoint for safety and demo ease
app.post("/api/reset", (req, res) => {
  transactions = [
    // (same list as above)
    { id: "tx-1", type: "income", amount: 15450, category: "SaaS Enterprise License", date: "2026-07-18", description: "Acme Corp Q3 Enterprise License Fee", recurring: true, recurringInterval: "monthly", taxCategory: "Sales Revenue", currency: "USD", vendor: "Acme Corp", department: "Sales" },
    { id: "tx-2", type: "income", amount: 8200, category: "Professional Services", date: "2026-07-15", description: "Initech Integration & Training Consulting", recurring: false, taxCategory: "Service Revenue", currency: "USD", vendor: "Initech", department: "Services" },
    { id: "tx-3", type: "income", amount: 4500, category: "SaaS Starter Subscriptions", date: "2026-07-02", description: "Stripe Recurring Payout - Self-Service Tier", recurring: true, recurringInterval: "monthly", taxCategory: "Sales Revenue", currency: "USD", vendor: "Stripe Customers", department: "Sales" },
    { id: "tx-4", type: "expense", amount: 12450, category: "Cloud Infrastructure", date: "2026-07-10", description: "Amazon Web Services Hosting & DB Clusters", recurring: true, recurringInterval: "monthly", taxCategory: "Software & Technology Services", currency: "USD", vendor: "AWS", gstRate: 15, gstAmount: 1867.5, department: "Engineering" },
    { id: "tx-5", type: "expense", amount: 3200, category: "Digital Advertising", date: "2026-07-12", description: "Google Ads Q3 Campaign Launch", recurring: false, taxCategory: "Advertising & Marketing", currency: "USD", vendor: "Google LLC", gstRate: 15, gstAmount: 480, department: "Marketing" },
    { id: "tx-6", type: "expense", amount: 5000, category: "Office Leases", date: "2026-07-01", description: "Downtown Tech Hub Rent - Headquarters", recurring: true, recurringInterval: "monthly", taxCategory: "Rent & Facilities", currency: "USD", vendor: "WeWork", gstRate: 15, gstAmount: 750, department: "Operations" },
    { id: "tx-7", type: "expense", amount: 1450, category: "SaaS Tools", date: "2026-07-05", description: "Salesforce CRM Licenses Monthly Seat Charge", recurring: true, recurringInterval: "monthly", taxCategory: "Software & Technology Services", currency: "USD", vendor: "Salesforce Inc", gstRate: 15, gstAmount: 217.5, department: "Sales" },
    { id: "tx-8", type: "expense", amount: 450, category: "Team Meals", date: "2026-07-14", description: "Catering for All-Hands Product Strategy Session", recurring: false, taxCategory: "Meals & Entertainment", currency: "USD", vendor: "Panera Bread", gstRate: 8, gstAmount: 36, department: "Engineering" },
    { id: "tx-9", type: "expense", amount: 4250, category: "Office Utilities", date: "2026-07-19", description: "Delta Water & Power - Standard Utility Billing", recurring: false, taxCategory: "Rent & Facilities", currency: "USD", vendor: "Delta Utilities", department: "Operations", isFlagged: false, riskScore: 5 },
    { id: "tx-10", type: "expense", amount: 4250, category: "Office Utilities", date: "2026-07-19", description: "Delta Water & Power - Monthly Water Utility charge", recurring: false, taxCategory: "Rent & Facilities", currency: "USD", vendor: "Delta Utilities", department: "Operations", isFlagged: true, riskScore: 88, flagReason: "Duplicate transaction pattern detected: Identical amount ($4,250.00) and vendor on the same day. Potential duplicate invoice fraud." },
    { id: "tx-11", type: "expense", amount: 15000, category: "Executive Retreat", date: "2026-07-16", description: "C-Suite Strategic Offsite Luxury Yacht Rental", recurring: false, taxCategory: "Meals & Entertainment", currency: "USD", vendor: "Elite Yacht Charters", department: "Management", isFlagged: true, riskScore: 74, flagReason: "Anomalous non-standard luxury spending. Out-of-bounds expense for the management department budget threshold." }
  ];

  budgets = [
    { id: "b-1", month: "2026-07", department: "Engineering", allocated: 25000, actual: 24900, alertsEnabled: true },
    { id: "b-2", month: "2026-07", department: "Marketing", allocated: 8000, actual: 3200, alertsEnabled: true },
    { id: "b-3", month: "2026-07", department: "Operations", allocated: 12000, actual: 13500, alertsEnabled: true },
    { id: "b-4", month: "2026-07", department: "Sales", allocated: 6000, actual: 2900, alertsEnabled: true },
    { id: "b-5", month: "2026-07", department: "Services", allocated: 4000, actual: 0, alertsEnabled: false }
  ];

  invoices = [
    { id: "inv-1", invoiceNumber: "INV-2026-001", clientName: "Acme Corp", clientEmail: "billing@acme.com", amount: 15450, date: "2026-07-01", dueDate: "2026-07-31", status: "unpaid", recurring: true, recurringInterval: "monthly", items: [{ id: "i-1", description: "Q3 Enterprise SaaS Subscription License", qty: 1, rate: 12000 }, { id: "i-2", description: "Enterprise Priority Support SLA", qty: 1, rate: 3450 }], qrCodeData: "AuraFinance|INV-2026-001|Acme Corp|15450" },
    { id: "inv-2", invoiceNumber: "INV-2026-002", clientName: "Initech", clientEmail: "accounts@initech.com", amount: 8200, date: "2026-07-05", dueDate: "2026-07-20", status: "paid", recurring: false, items: [{ id: "i-3", description: "Custom REST Integration Implementation Consulting", qty: 41, rate: 200 }], qrCodeData: "AuraFinance|INV-2026-002|Initech|8200" },
    { id: "inv-3", invoiceNumber: "INV-2026-003", clientName: "Cyberdyne Systems", clientEmail: "ap@cyberdyne.com", amount: 6300, date: "2026-06-10", dueDate: "2026-07-10", status: "overdue", recurring: false, items: [{ id: "i-4", description: "Predictive Analytics Engine Setup Fee", qty: 1, rate: 5000 }, { id: "i-5", description: "CFO Advisory Dashboard Implementation", qty: 1, rate: 1300 }], qrCodeData: "AuraFinance|INV-2026-003|Cyberdyne Systems|6300" },
    { id: "inv-4", invoiceNumber: "INV-2026-004", clientName: "Global Corp", clientEmail: "finance@global.com", amount: 12000, date: "2026-07-15", dueDate: "2026-08-15", status: "unpaid", recurring: true, recurringInterval: "monthly", items: [{ id: "i-6", description: "Platform API Usage & Microservices Licensing", qty: 1, rate: 12000 }], qrCodeData: "AuraFinance|INV-2026-004|Global Corp|12000" }
  ];

  fraudAlerts = [
    { id: "fa-1", transactionId: "tx-10", type: "duplicate_invoice" as const, message: "Identical billing entries from Delta Utilities of $4,250.00 submitted on July 19. Highly probable invoice double-entry.", riskScore: 88, timestamp: "2026-07-19T21:44:12Z", resolved: false },
    { id: "fa-2", transactionId: "tx-11", type: "suspicious_transaction" as const, message: "Luxury strategic offsite rental ($15,000.00) deviates from normal SME operational expenditure profiles.", riskScore: 74, timestamp: "2026-07-16T18:30:00Z", resolved: false }
  ];

  notifications = [
    { id: "notif-1", timestamp: new Date().toISOString(), type: "fraud_alert" as const, message: "High risk fraud alarm: Potential duplicate bill detected for Delta Utilities ($4,250.00). Check details.", read: false, severity: "critical" as const },
    { id: "notif-2", timestamp: new Date().toISOString(), type: "budget_exceeded" as const, message: "Operations budget exceeded for July 2026. Allocated $12,000, spent $13,500 (+12.5%).", read: false, severity: "warning" as const },
    { id: "notif-3", timestamp: new Date().toISOString(), type: "payment_received" as const, message: "Payment received: Initech has paid Invoice INV-2026-002 ($8,200.00).", read: true, severity: "info" as const }
  ];

  recalculateBudgets();
  recalculateClientsOutstanding();
  res.json({ success: true });
});

// -----------------------------------------------------------------------------
// AI-Powered Features via Gemini-3.5-flash
// -----------------------------------------------------------------------------

// 1. AI Financial Copilot Chat
app.post("/api/ai/copilot", async (req, res) => {
  try {
    const { message, history } = req.body;
    if (!message) return res.status(400).json({ error: "Message is required" });

    // Ensure actual calculations are up to date
    recalculateBudgets();
    recalculateClientsOutstanding();

    // Prepare dense financial context to ground the Gemini model in real stats!
    const summaryRevenue = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const summaryExpenses = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    const summaryProfit = summaryRevenue - summaryExpenses;
    const unpaidInvoices = invoices.filter(i => i.status !== 'paid');
    const unpaidSum = unpaidInvoices.reduce((sum, i) => sum + i.amount, 0);
    
    const activeBudgets = budgets.map(b => `${b.department}: Allocated ₹${b.allocated.toLocaleString('en-IN')}, Spent ₹${b.actual.toLocaleString('en-IN')} (${((b.actual/b.allocated)*100).toFixed(1)}%)`).join("\n");
    const unresolvedAlerts = fraudAlerts.filter(fa => !fa.resolved).map(fa => `- Risk ${fa.riskScore}%: ${fa.message}`).join("\n");
    const activeGoals = savingsGoals.map(sg => `${sg.name}: Target ₹${sg.target.toLocaleString('en-IN')}, Current ₹${sg.current.toLocaleString('en-IN')}`).join("\n");

    const recentTxList = transactions.slice(0, 10).map(t => `- [${t.date}] [${t.type.toUpperCase()}] ${t.vendor || t.description}: ₹${t.amount.toLocaleString('en-IN')} (Cat: ${t.category}, Dept: ${t.department})`).join("\n");

    const systemInstruction = `
You are AuraFinance AI Copilot, an elite Indian CFO Assistant, certified Financial Auditor, and veteran Business Advisor specializing in Indian corporate taxation, GST, and MCA compliance.
You have access to the business's live financial data for the current period (July 2026).
Be highly analytical, concise, and structured. Use Markdown tables, bold text, or lists to format your answers cleanly.

Here is the current live financial context (formatted in Indian Rupees INR / ₹):
- TOTAL REVENUE: ₹${summaryRevenue.toLocaleString('en-IN')}
- TOTAL EXPENSES: ₹${summaryExpenses.toLocaleString('en-IN')}
- NET PROFIT: ₹${summaryProfit.toLocaleString('en-IN')}
- OUTSTANDING INVOICES (UNPAID/OVERDUE): ₹${unpaidSum.toLocaleString('en-IN')} (${unpaidInvoices.length} invoices)

DEPARTMENT BUDGET STATUS:
${activeBudgets}

SAVINGS GOALS STATUS:
${activeGoals}

UNRESOLVED FRAUD/COMPLIANCE ALERTS:
${unresolvedAlerts || "None - All clear"}

RECENT TRANSACTIONS:
${recentTxList}

When answering, act on this specific data.
- If asked to predict, perform simple linear projection based on outstanding invoices (₹${unpaidSum.toLocaleString('en-IN')} yet to clear) and recurring overhead (₹${transactions.filter(t => t.type === 'expense' && t.recurring).reduce((s,t) => s + t.amount,0).toLocaleString('en-IN')}/month).
- If asked about department spend, point out that Operations is currently over budget (₹10,80,000 spent vs ₹8,00,000 allocated).
- If asked about cost reductions, highlight the AWS India cloud hosting spend (₹9,80,000) and point out that duplicate billing was flagged on BESCOM Bangalore which could save ₹3,40,000 if audited.
- Always provide highly practical, professional CFO guidance aligned with Indian accounting standards (Ind AS) and GST tracking. Avoid generic fluff. Keep response under 350 words for fast reading.
`;

    if (!hasGeminiKey()) {
      // Fallback: Smart heuristic-based response if API key is not configured yet
      let fallbackText = "### 💡 AuraFinance CFO Insights (Sandbox Mode)\n\n" +
        "To get fully customized live AI answers, please connect your **Gemini API Key** in **Settings > Secrets**. " +
        "Here is an automated advisory assessment based on your current ledger data:\n\n";

      const query = message.toLowerCase();
      if (query.includes("expense") || query.includes("spend") || query.includes("cost") || query.includes("overspent")) {
        fallbackText += `1. **Department Overspend Warning:** The **Operations** department has exceeded its July budget by **₹2,80,000** (Spent ₹10,80,000 vs ₹8,00,000 allocated).\n` +
          `2. **Flagged Utilities Duplicate:** We detected a high-risk duplicate billing event from *BESCOM Bangalore* for **₹3,40,000**. Refusing or filing a dispute for this charge will immediately save operational capital.\n` +
          `3. **Major Cloud Sinks:** AWS India Cloud Infrastructure represents **₹9,80,000** (nearly 27% of all expenses). We suggest migrating inactive staging nodes or setting automated schedule down policies for dev servers in the Mumbai region.`;
      } else if (query.includes("predict") || query.includes("forecast") || query.includes("revenue") || query.includes("next month")) {
        fallbackText += `* **Revenue Forecast (August 2026):** Based on active monthly recurring contracts (₹17,20,000 MRR) and standard service conversions, we project August revenue at **₹18,50,000 - ₹22,000,000**.\n` +
          `* **Outstanding Influx:** Settle outstanding invoices of **₹22,10,000** from *TCS* and *L&T Corporate* to secure a strong cash reserve buffer.\n` +
          `* **Liquidity Outlook:** Ensure follow-up with *ICICI Securities* for overdue ₹5,00,000 invoices to shore up the working capital ratio.`;
      } else if (query.includes("fraud") || query.includes("risk") || query.includes("suspicious") || query.includes("duplicate")) {
        fallbackText += `### 🔒 Compliance & Audit Summary\n` +
          `* **Alert #1 (Duplicate):** Identical charges of **₹3,40,000** on 2026-07-19 from *BESCOM Bangalore*. This is flagged with **88% Risk Score** (Duplicate entry / Vendor double-invoice).\n` +
          `* **Alert #2 (Budget Deviation):** Expense of **₹12,00,000** for *Taj Hotels Goa Luxury C-Suite Offsite* flagged as **74% Risk Score** due to out-of-policy corporate spending thresholds. Action: Recorded in audit log. Needs CFO sign-off.`;
      } else {
        fallbackText += `* **Liquidity Check:** Working capital needs active collection of **₹22,10,000** in outstanding invoices.\n` +
          `* **Pending Invoices:** You have **₹22,10,000** in unpaid invoices. We suggest setting automated reminder emails for *ICICI Securities* (overdue INV-2026-003, ₹5,00,000).\n` +
          `* **Budget Alignment:** Marketing is highly optimized (spent ₹2,50,000 of ₹5,00,000), freeing up flexible cash for operational offsets.`;
      }
      return res.json({ text: fallbackText });
    }

    const ai = getGeminiClient();
    
    // Format chat contents
    const contents: any[] = [];
    if (history && Array.isArray(history)) {
      history.forEach((h: any) => {
        contents.push({
          role: h.role === 'user' ? 'user' : 'model',
          parts: [{ text: h.text }]
        });
      });
    }
    contents.push({
      role: 'user',
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.2
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("AI Copilot Error:", error);
    res.status(500).json({ error: error.message || "Failed to call AI model" });
  }
});

// 2. Auto Categorizer
app.post("/api/ai/categorize", async (req, res) => {
  try {
    const { description, amount, type } = req.body;
    if (!description) return res.status(400).json({ error: "Description is required" });

    const prompt = `Analyze this business financial item:
Description: "${description}"
Amount: $${amount || "N/A"}
Type: "${type || "expense"}"

Assign the most appropriate standard department (e.g. "Engineering", "Marketing", "Operations", "Sales", "Services", "Management"), standard Expense/Income Category (e.g. "Cloud Infrastructure", "Digital Advertising", "Office Leases", "SaaS Tools", "Team Meals", "Consulting", "Sales Revenue"), and standard Tax Category.

Return response strictly as a JSON object matching this schema:
{
  "category": "string",
  "taxCategory": "string",
  "department": "string"
}`;

    if (!hasGeminiKey()) {
      // Clean baseline categorizer if no key
      const desc = description.toLowerCase();
      let category = "SaaS Tools";
      let taxCategory = "Software & Technology Services";
      let department = "Engineering";

      if (desc.includes("meal") || desc.includes("food") || desc.includes("lunch") || desc.includes("catering") || desc.includes("pizza")) {
        category = "Team Meals";
        taxCategory = "Meals & Entertainment";
        department = "Operations";
      } else if (desc.includes("rent") || desc.includes("office") || desc.includes("wework") || desc.includes("lease")) {
        category = "Office Leases";
        taxCategory = "Rent & Facilities";
        department = "Operations";
      } else if (desc.includes("aws") || desc.includes("google cloud") || desc.includes("server") || desc.includes("hosting") || desc.includes("database")) {
        category = "Cloud Infrastructure";
        taxCategory = "Software & Technology Services";
        department = "Engineering";
      } else if (desc.includes("ad") || desc.includes("ads") || desc.includes("google ads") || desc.includes("facebook") || desc.includes("marketing")) {
        category = "Digital Advertising";
        taxCategory = "Advertising & Marketing";
        department = "Marketing";
      } else if (desc.includes("consulting") || desc.includes("training") || desc.includes("advisor") || desc.includes("professional")) {
        category = "Professional Services";
        taxCategory = "Service Revenue";
        department = "Services";
      } else if (desc.includes("license") || desc.includes("contract") || desc.includes("saas") || desc.includes("enterprise")) {
        category = "SaaS Enterprise License";
        taxCategory = "Sales Revenue";
        department = "Sales";
      }
      return res.json({ category, taxCategory, department });
    }

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING },
            taxCategory: { type: Type.STRING },
            department: { type: Type.STRING }
          },
          required: ["category", "taxCategory", "department"]
        }
      }
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error: any) {
    console.error("AI Categorizer Error:", error);
    res.status(500).json({ error: error.message || "Failed to auto-categorize" });
  }
});

// 3. AI OCR Receipt Scanner (Takes a base64 receipt/invoice image or text simulation, extracts details)
app.post("/api/ai/ocr", async (req, res) => {
  try {
    const { imageBase64, sampleId } = req.body;
    
    // Fallback Mock Data if no base64 provided or standard template chosen
    const mockReceipts: Record<string, any> = {
      "uber": {
        vendor: "Uber Technologies Inc",
        amount: 32.40,
        date: "2026-07-19",
        category: "Travel",
        taxCategory: "Travel Expenses",
        department: "Sales",
        description: "Rideshare trip to enterprise sales meeting at Acme Corp",
        gstRate: 15,
        gstAmount: 4.23
      },
      "github": {
        vendor: "GitHub Inc",
        amount: 240.00,
        date: "2026-07-20",
        category: "SaaS Tools",
        taxCategory: "Software & Technology Services",
        department: "Engineering",
        description: "GitHub Enterprise seat licenses - 12 users monthly renewal",
        gstRate: 15,
        gstAmount: 31.30
      },
      "starbucks": {
        vendor: "Starbucks Coffee #499",
        amount: 14.85,
        date: "2026-07-20",
        category: "Team Meals",
        taxCategory: "Meals & Entertainment",
        department: "Engineering",
        description: "Client coffee discussion and requirements gathering",
        gstRate: 8,
        gstAmount: 1.10
      }
    };

    if (sampleId && mockReceipts[sampleId]) {
      return res.json(mockReceipts[sampleId]);
    }

    if (!imageBase64) {
      // Default fallback
      return res.json(mockReceipts["github"]);
    }

    if (!hasGeminiKey()) {
      // No key, return uber fallback as default scan simulation
      return res.json(mockReceipts["uber"]);
    }

    const ai = getGeminiClient();
    
    // Extract mime type and base64 string
    const match = imageBase64.match(/^data:(image\/\w+);base64,(.+)$/);
    if (!match) {
      return res.status(400).json({ error: "Invalid base64 image data" });
    }
    const mimeType = match[1];
    const data = match[2];

    const imagePart = {
      inlineData: {
        mimeType: mimeType,
        data: data
      }
    };

    const textPart = {
      text: "Analyze this business receipt image. Extract: Vendor Name, Total Amount, Transaction Date, GST/VAT amount (if present, otherwise compute standard 15% rate), a highly descriptive description, a standard business department (Engineering, Sales, Marketing, Operations, Services, Management) and a standard category. Respond ONLY in JSON matching this schema: { \"vendor\": \"string\", \"amount\": number, \"date\": \"YYYY-MM-DD\", \"gstRate\": number, \"gstAmount\": number, \"description\": \"string\", \"department\": \"string\", \"category\": \"string\", \"taxCategory\": \"string\" }"
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: { parts: [imagePart, textPart] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            vendor: { type: Type.STRING },
            amount: { type: Type.NUMBER },
            date: { type: Type.STRING },
            gstRate: { type: Type.NUMBER },
            gstAmount: { type: Type.NUMBER },
            description: { type: Type.STRING },
            department: { type: Type.STRING },
            category: { type: Type.STRING },
            taxCategory: { type: Type.STRING }
          },
          required: ["vendor", "amount", "date", "description", "department", "category", "taxCategory"]
        }
      }
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error: any) {
    console.error("AI OCR Error:", error);
    res.status(500).json({ error: error.message || "Failed to scan receipt with AI" });
  }
});

// 4. Fraud and Compliance Audit Scanning
app.post("/api/ai/fraud-scan", async (req, res) => {
  try {
    recalculateBudgets();

    // Dense text description of recent transactions to run a cognitive check
    const dataString = transactions.map(t => `TxID: ${t.id} | Vendor: ${t.vendor || "N/A"} | Date: ${t.date} | Amount: ₹${t.amount} | Type: ${t.type} | Cat: ${t.category} | Dept: ${t.department} | Desc: ${t.description}`).join("\n");

    const prompt = `Review this listing of recent business transactions. Detect duplicates, suspicious transaction sizes, out-of-policy spending spikes, or non-standard luxury vendors.

TRANSACTIONS LEDGER:
${dataString}

For each issue found, formulate a clear fraud alert object. Return a JSON array matching this schema:
[
  {
    "transactionId": "string (the matching tx id)",
    "type": "duplicate_invoice" | "suspicious_transaction" | "anomaly_detection" | "risk_scoring",
    "message": "string (clear specific explanation of why it is flagged)",
    "riskScore": number (integer between 0 and 100)
  }
]
If all transactions look perfectly compliant, return an empty array [].`;

    if (!hasGeminiKey()) {
      // Heuristic scan fallback
      const found: any[] = [];
      // BESCOM Bangalore duplicate check
      const dups = transactions.filter(t => t.vendor === "BESCOM Bangalore" && t.amount === 340000);
      if (dups.length >= 2) {
        found.push({
          transactionId: "tx-10",
          type: "duplicate_invoice",
          message: "Identical billing entries from BESCOM Bangalore of ₹3,40,000.00 submitted on July 19. Highly probable invoice double-entry.",
          riskScore: 88
        });
      }
      const luxury = transactions.find(t => t.vendor?.includes("Taj Hotels Goa") || t.vendor?.includes("Goa"));
      if (luxury) {
        found.push({
          transactionId: "tx-11",
          type: "suspicious_transaction",
          message: "Luxury strategic offsite Goa retreat (₹12,00,000.00) deviates from normal SME operational expenditure profiles.",
          riskScore: 74
        });
      }
      return res.json(found);
    }

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              transactionId: { type: Type.STRING },
              type: { type: Type.STRING },
              message: { type: Type.STRING },
              riskScore: { type: Type.INTEGER }
            },
            required: ["transactionId", "type", "message", "riskScore"]
          }
        }
      }
    });

    const results = JSON.parse(response.text || "[]");
    
    // Sync flagged status back to transactions
    results.forEach((alert: any) => {
      const tx = transactions.find(t => t.id === alert.transactionId);
      if (tx) {
        tx.isFlagged = true;
        tx.riskScore = alert.riskScore;
        tx.flagReason = alert.message;

        // Ensure alert exists in active fraudAlerts
        const exists = fraudAlerts.some(fa => fa.transactionId === alert.transactionId && !fa.resolved);
        if (!exists) {
          fraudAlerts.unshift({
            id: `fa-auto-${Date.now()}-${Math.floor(Math.random() * 100)}`,
            transactionId: tx.id,
            type: alert.type,
            message: alert.message,
            riskScore: alert.riskScore,
            timestamp: new Date().toISOString(),
            resolved: false
          });

          // Add system notification
          notifications.unshift({
            id: `notif-fraud-${Date.now()}`,
            timestamp: new Date().toISOString(),
            type: "fraud_alert",
            message: `Compliance Alert: ${alert.message}`,
            read: false,
            severity: "critical"
          });
        }
      }
    });

    res.json(results);
  } catch (error: any) {
    console.error("AI Fraud Scan Error:", error);
    res.status(500).json({ error: error.message || "Failed to audit ledger with AI" });
  }
});


// -----------------------------------------------------------------------------
// Vite Dev & Production Static Middleware
// -----------------------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Global Error Handler Middleware
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error("Unhandled Server Error:", err);
    res.status(500).json({ error: "Internal Server Error", message: err.message || "An error occurred." });
  });

  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`AuraFinance Server booted on http://localhost:${PORT}`);
  });

  const gracefulShutdown = (signal: string) => {
    console.log(`Received ${signal}. Shutting down server gracefully...`);
    server.close(() => {
      console.log("AuraFinance Server closed cleanly.");
      process.exit(0);
    });
  };

  process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
  process.on("SIGINT", () => gracefulShutdown("SIGINT"));
}

export default app;

if (!process.env.VERCEL) {
  startServer();
}
