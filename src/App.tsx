import React, { useState, useEffect } from "react";
import { 
  Building2, 
  ShieldAlert, 
  Sparkles, 
  RefreshCw, 
  UserCheck, 
  BellRing, 
  LayoutDashboard, 
  Tag, 
  Calculator, 
  Layers, 
  Briefcase, 
  Users, 
  Coins, 
  Percent, 
  Bot, 
  Check, 
  AlertTriangle,
  FileCheck2,
  Lock,
  ArrowUpRight
} from "lucide-react";
import { 
  Transaction, 
  Budget, 
  SavingsGoal, 
  Invoice, 
  ClientProfile, 
  FraudAlert, 
  SystemNotification, 
  UserRole, 
  TransactionType 
} from "./types.js";

// Import custom views
import DashboardView from "./components/DashboardView";
import LedgerView from "./components/LedgerView";
import BudgetView from "./components/BudgetView";
import CashFlowView from "./components/CashFlowView";
import InvoiceView from "./components/InvoiceView";
import ClientView from "./components/ClientView";
import AnalyticsView from "./components/AnalyticsView";
import BankReconciliationView from "./components/BankReconciliationView";
import TaxView from "./components/TaxView";
import FraudView from "./components/FraudView";
import CopilotView from "./components/CopilotView";

export default function App() {
  // Shared financial states
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [clients, setClients] = useState<ClientProfile[]>([]);
  const [fraudAlerts, setFraudAlerts] = useState<FraudAlert[]>([]);
  const [notifications, setNotifications] = useState<SystemNotification[]>([]);
  
  // App UI states
  const [role, setRole] = useState<UserRole>("Super Admin");
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [isScanningFraud, setIsScanningFraud] = useState(false);

  // Quick navigation query for AI Copilot
  const [copilotInitialQuery, setCopilotInitialQuery] = useState<string | undefined>(undefined);

  // Toast alert system state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'warn' | 'error' } | null>(null);

  const triggerToast = (message: string, type: 'success' | 'info' | 'warn' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4500);
  };

  // Fetch initial in-memory dataset from server
  const fetchDatabase = async () => {
    setSyncing(true);
    try {
      const response = await fetch("/api/db");
      if (response.ok) {
        const data = await response.json();
        setTransactions(data.transactions || []);
        setBudgets(data.budgets || []);
        setSavingsGoals(data.savingsGoals || []);
        setInvoices(data.invoices || []);
        setClients(data.clients || []);
        setFraudAlerts(data.fraudAlerts || []);
        setNotifications(data.notifications || []);
      } else {
        triggerToast("Failed to fetch financial data feed.", "error");
      }
    } catch (e) {
      console.error(e);
      triggerToast("Network timeout fetching state.", "error");
    } finally {
      setSyncing(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDatabase();
  }, []);

  // Post new transaction manual entry
  const handleAddTransaction = async (tx: Partial<Transaction>) => {
    setSyncing(true);
    try {
      const response = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(tx)
      });
      if (response.ok) {
        const updated = await response.json();
        // Server recalculates budgets, risk factors, and updates db state
        setTransactions(updated.transactions);
        setBudgets(updated.budgets);
        setFraudAlerts(updated.fraudAlerts);
        setNotifications(updated.notifications);
        triggerToast("Ledger entry committed and verified.", "success");
      } else {
        triggerToast("CFO validation failed on transaction payload.", "warn");
      }
    } catch (err) {
      triggerToast("Error committing ledger transaction.", "error");
    } finally {
      setSyncing(false);
    }
  };

  // Delete transaction manual entry
  const handleDeleteTransaction = async (id: string) => {
    setSyncing(true);
    try {
      const response = await fetch(`/api/transactions/${id}`, {
        method: "DELETE"
      });
      if (response.ok) {
        const updated = await response.json();
        setTransactions(updated.transactions);
        setBudgets(updated.budgets);
        setFraudAlerts(updated.fraudAlerts);
        setNotifications(updated.notifications);
        triggerToast("Ledger transaction deleted.", "info");
      }
    } catch (err) {
      triggerToast("Error deleting ledger entry.", "error");
    } finally {
      setSyncing(false);
    }
  };

  // Create new department budget limit
  const handleAddBudget = async (budget: Partial<Budget>) => {
    setSyncing(true);
    try {
      const response = await fetch("/api/budgets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(budget)
      });
      if (response.ok) {
        const updated = await response.json();
        setBudgets(updated.budgets);
        setNotifications(updated.notifications);
        triggerToast("Department spending limit allocated.", "success");
      }
    } catch (err) {
      triggerToast("Error adding budget.", "error");
    } finally {
      setSyncing(false);
    }
  };

  // Update budget settings (e.g. toggle alerts)
  const handleUpdateBudget = async (id: string, update: Partial<Budget>) => {
    setSyncing(true);
    try {
      const response = await fetch(`/api/budgets/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(update)
      });
      if (response.ok) {
        const updated = await response.json();
        setBudgets(updated.budgets);
        triggerToast("Budget alerts settings updated.", "info");
      }
    } catch (err) {
      triggerToast("Error updating budget caps.", "error");
    } finally {
      setSyncing(false);
    }
  };

  // Create new savings goals
  const handleAddSavingsGoal = async (goal: Partial<SavingsGoal>) => {
    setSyncing(true);
    try {
      const response = await fetch("/api/savings-goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(goal)
      });
      if (response.ok) {
        const updated = await response.json();
        setSavingsGoals(updated.savingsGoals);
        triggerToast("Corporate savings objective created.", "success");
      }
    } catch (err) {
      triggerToast("Error creating savings goal.", "error");
    } finally {
      setSyncing(false);
    }
  };

  // Fund savings goals
  const handleFundGoal = async (id: string, amount: number) => {
    setSyncing(true);
    try {
      const response = await fetch(`/api/savings-goals/${id}/fund`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount })
      });
      if (response.ok) {
        const updated = await response.json();
        setSavingsGoals(updated.savingsGoals);
        triggerToast("Capital reserve allocated to savings objective.", "success");
      }
    } catch (err) {
      triggerToast("Error funding savings objective.", "error");
    } finally {
      setSyncing(false);
    }
  };

  // Create new client B2B invoice
  const handleAddInvoice = async (inv: Partial<Invoice>) => {
    setSyncing(true);
    try {
      const response = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(inv)
      });
      if (response.ok) {
        const updated = await response.json();
        setInvoices(updated.invoices);
        setClients(updated.clients);
        setNotifications(updated.notifications);
        triggerToast("Invoice created and dispatched to customer.", "success");
      }
    } catch (err) {
      triggerToast("Error creating invoice.", "error");
    } finally {
      setSyncing(false);
    }
  };

  // Update invoice status (e.g. Settle payments)
  const handleUpdateInvoice = async (id: string, update: Partial<Invoice>) => {
    setSyncing(true);
    try {
      const response = await fetch(`/api/invoices/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(update)
      });
      if (response.ok) {
        const updated = await response.json();
        setInvoices(updated.invoices);
        setClients(updated.clients);
        setTransactions(updated.transactions); // Settlement automatically logs Credit transaction!
        triggerToast("Invoice cleared and settled successfully.", "success");
      }
    } catch (err) {
      triggerToast("Error settling invoice.", "error");
    } finally {
      setSyncing(false);
    }
  };

  // Resolve / Dismiss fraud compliance alerts
  const handleResolveAlert = async (id: string) => {
    setSyncing(true);
    try {
      const response = await fetch(`/api/fraud-alerts/${id}/resolve`, {
        method: "POST"
      });
      if (response.ok) {
        const updated = await response.json();
        setFraudAlerts(updated.fraudAlerts);
        triggerToast("Compliance alarm resolved.", "info");
      }
    } catch (err) {
      triggerToast("Error settling fraud warning.", "error");
    } finally {
      setSyncing(false);
    }
  };

  // Trigger manual cyber compliance sweep
  const handleTriggerFraudScan = async () => {
    setIsScanningFraud(true);
    triggerToast("Initiating live cognitive ledger cyber audit sweep...", "info");
    try {
      const response = await fetch("/api/ai/fraud-scan", {
        method: "POST"
      });
      if (response.ok) {
        const data = await response.json();
        setFraudAlerts(data.fraudAlerts);
        setNotifications(data.notifications);
        triggerToast("Compliance scan complete. Review risk flags.", "success");
      }
    } catch (err) {
      triggerToast("Compliance check timeout.", "error");
    } finally {
      setIsScanningFraud(false);
    }
  };

  // AI OCR Scan backend trigger
  const handleTriggerOCR = async (imageBase64?: string, sampleId?: string) => {
    triggerToast("Extracting structured billing node vectors...", "info");
    try {
      const res = await fetch("/api/ai/ocr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64, sampleId })
      });
      if (res.ok) {
        const scanResult = await res.json();
        triggerToast("Document processed. Details extracted.", "success");
        return scanResult;
      }
    } catch (e) {
      triggerToast("OCR scan timeout.", "error");
    }
    return null;
  };

  // AI Auto categorization backend trigger
  const handleAutoCategorize = async (description: string, amount: number, type: TransactionType) => {
    triggerToast("Analyzing spending categories using Gemini...", "info");
    try {
      const res = await fetch("/api/ai/auto-categorize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description, amount, type })
      });
      if (res.ok) {
        const data = await res.json();
        triggerToast("Categorization matching complete.", "success");
        return data;
      }
    } catch (e) {
      triggerToast("Unable to reach categorization services.", "warn");
    }
    return null;
  };

  // Send AI Copilot Message
  const handleSendCopilotMessage = async (msg: string, history: any[]) => {
    try {
      const res = await fetch("/api/ai/copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: msg, history })
      });
      if (res.ok) {
        const data = await res.json();
        return data.response;
      }
    } catch (err) {
      console.error(err);
    }
    return "⚠️ AI Copilot is currently offline. Please ensure your GEMINI_API_KEY is configured correctly.";
  };

  // Mock bank statements auto reconcile settlement
  const handleReconcileAuto = () => {
    triggerToast("Automatic bank statement reconciliation processed.", "success");
  };

  // Clear single notification from dashboard drawer
  const handleClearNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  // Quick prompt router from Dashboard
  const handleAskCopilotFromDashboard = (query: string) => {
    setCopilotInitialQuery(query);
    setActiveTab("copilot");
  };

  // Main UI Tabs mapping
  const tabs = [
    { id: "dashboard", label: "Executive Desk", icon: LayoutDashboard },
    { id: "ledger", label: "Bookkeeper Ledger", icon: Tag },
    { id: "budgets", label: "Department Caps", icon: Coins },
    { id: "cashflow", label: "Cash Flow", icon: Layers },
    { id: "invoices", label: "Client Invoicing", icon: Briefcase },
    { id: "clients", label: "Client Registry", icon: Users },
    { id: "reports", label: "Financial Reports", icon: Calculator },
    { id: "banking", label: "Bank Matching", icon: Building2 },
    { id: "tax", label: "Tax Office", icon: Percent },
    { id: "fraud", label: "AI Cyber Guard", icon: ShieldAlert },
    { id: "copilot", label: "AI Copilot Desk", icon: Bot }
  ];

  // Dynamic Financial Summary Calculations
  const totalRevenue = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const cashFlow = totalRevenue - totalExpenses;
  const netProfit = cashFlow;
  const outstandingInvoices = invoices.filter(i => i.status !== 'paid').reduce((sum, i) => sum + i.amount, 0);
  const upcomingPayments = transactions.filter(t => t.type === 'expense' && t.recurring).reduce((sum, t) => sum + t.amount, 0);

  let healthScore = 85;
  if (cashFlow < 1000) healthScore -= 15;
  if (outstandingInvoices > 20000) healthScore -= 10;
  if (fraudAlerts.filter(f => !f.resolved).length > 0) healthScore -= 15;
  healthScore = Math.max(25, Math.min(100, healthScore));

  const summary = {
    totalRevenue,
    totalExpenses,
    cashFlow,
    netProfit,
    outstandingInvoices,
    upcomingPayments,
    healthScore
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-4">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs font-semibold text-slate-500 font-mono">Initializing AuraFinance Secure Desk...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col">
      
      {/* GLOBAL NOTIFICATION DRAWER / CORNER TOAST */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 p-4 rounded-2xl shadow-xl flex items-center gap-3 border transition max-w-sm animate-bounce bg-slate-900 border-slate-800 text-white">
          <div className="shrink-0 p-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg">
            <Sparkles className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-200">{toast.message}</p>
          </div>
        </div>
      )}

      {/* HEADER BAR */}
      <header className="bg-slate-900 text-white sticky top-0 z-40 border-b border-slate-800 no-print">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center font-extrabold text-slate-950 text-base">
              AF
            </div>
            <div>
              <h1 className="text-base font-black tracking-tight leading-none text-white">AuraFinance</h1>
              <span className="text-[9px] font-bold text-emerald-400 font-mono tracking-wider uppercase">Enterprise Suite</span>
            </div>
          </div>

          {/* Quick Controls */}
          <div className="flex items-center gap-3">
            
            {/* Live syncing indicator */}
            {syncing && (
              <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1.5">
                <RefreshCw className="w-3 h-3 animate-spin text-emerald-400" />
                Updating ledger feeds...
              </span>
            )}

            {/* Role Switcher */}
            <div className="flex items-center gap-1.5 bg-slate-800 border border-slate-750 p-1 rounded-xl">
              <UserCheck className="w-3.5 h-3.5 text-slate-400 ml-1.5" />
              <select
                value={role}
                onChange={(e) => {
                  setRole(e.target.value as UserRole);
                  triggerToast(`Secured session switched to ${e.target.value} permissions.`, "info");
                }}
                className="bg-transparent text-slate-200 text-[11px] font-bold py-0.5 px-1 focus:outline-none cursor-pointer"
              >
                <option value="Super Admin" className="text-slate-800">Super Admin (CFO)</option>
                <option value="Finance Manager" className="text-slate-800">Finance Manager</option>
                <option value="Employee" className="text-slate-800">Employee</option>
                <option value="Auditor" className="text-slate-800">Auditor</option>
              </select>
            </div>

            {/* Alarm notifications */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 bg-slate-800 hover:bg-slate-750 rounded-xl transition cursor-pointer relative border border-slate-750"
              >
                <BellRing className="w-4 h-4 text-slate-200" />
                {notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 rounded-full text-[9px] font-black flex items-center justify-center text-white border border-slate-900 animate-pulse">
                    {notifications.length}
                  </span>
                )}
              </button>

              {/* Notification dropdown drawer */}
              {showNotifications && (
                <div className="absolute right-0 mt-2.5 w-80 bg-white border border-slate-150 rounded-2xl shadow-2xl z-50 py-3 space-y-2 text-slate-800 overflow-hidden">
                  <div className="px-4 pb-2 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <span className="text-xs font-bold">Compliance Alerts Queue</span>
                    <button onClick={() => setNotifications([])} className="text-[10px] text-slate-400 font-semibold hover:text-slate-600">Clear All</button>
                  </div>

                  <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto px-2">
                    {notifications.map((notif) => (
                      <div key={notif.id} className="p-2.5 flex justify-between items-start gap-2 text-xs hover:bg-slate-50 rounded-lg">
                        <div className="space-y-1">
                          <p className="font-medium text-slate-800 leading-snug">{notif.message}</p>
                          <span className="text-[9px] text-slate-400 font-mono block">{notif.timestamp.split("T")[0]}</span>
                        </div>
                        <button 
                          onClick={() => handleClearNotification(notif.id)}
                          className="text-[10px] text-slate-400 hover:text-rose-500 font-semibold"
                        >
                          Clear
                        </button>
                      </div>
                    ))}

                    {notifications.length === 0 && (
                      <p className="text-center py-6 text-[11px] text-slate-400 font-mono">No active compliance alerts.</p>
                    )}
                  </div>
                </div>
              )}
            </div>

          </div>

        </div>
      </header>

      {/* TABS NAVIGATION PANEL */}
      <nav className="bg-white border-b border-slate-100 sticky top-16 z-30 shadow-xs no-print">
        <div className="max-w-7xl mx-auto px-4 md:px-6 overflow-x-auto flex gap-1 h-12 items-center scrollbar-none">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`nav-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold tracking-tight shrink-0 transition-all duration-150 cursor-pointer ${
                  isSelected 
                    ? "bg-emerald-50 text-emerald-800 shadow-xs border border-emerald-100" 
                    : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                }`}
              >
                <Icon className={`w-4 h-4 ${isSelected ? 'text-emerald-700' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* CORE DESK MAIN AREA */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 no-scrollbar">
        {activeTab === "dashboard" && (
          <DashboardView 
            summary={summary}
            role={role}
            notifications={notifications}
            hasAiApiKey={true}
            onNavigate={setActiveTab}
            onTriggerFraudScan={handleTriggerFraudScan}
            onAskCopilot={handleAskCopilotFromDashboard}
            isScanningFraud={isScanningFraud}
          />
        )}

        {activeTab === "ledger" && (
          <LedgerView 
            transactions={transactions}
            role={role}
            onAddTransaction={handleAddTransaction}
            onDeleteTransaction={handleDeleteTransaction}
            onAutoCategorize={handleAutoCategorize}
            onTriggerOCR={handleTriggerOCR}
          />
        )}

        {activeTab === "budgets" && (
          <BudgetView 
            budgets={budgets}
            savingsGoals={savingsGoals}
            role={role}
            onAddBudget={handleAddBudget}
            onUpdateBudget={handleUpdateBudget}
            onAddSavingsGoal={handleAddSavingsGoal}
            onFundGoal={handleFundGoal}
          />
        )}

        {activeTab === "cashflow" && (
          <CashFlowView transactions={transactions} />
        )}

        {activeTab === "invoices" && (
          <InvoiceView 
            invoices={invoices}
            role={role}
            onAddInvoice={handleAddInvoice}
            onUpdateInvoice={handleUpdateInvoice}
          />
        )}

        {activeTab === "clients" && (
          <ClientView 
            clients={clients}
            role={role}
          />
        )}

        {activeTab === "reports" && (
          <AnalyticsView 
            transactions={transactions}
            invoices={invoices}
          />
        )}

        {activeTab === "banking" && (
          <BankReconciliationView 
            transactions={transactions}
            onReconcileAuto={handleReconcileAuto}
          />
        )}

        {activeTab === "tax" && (
          <TaxView transactions={transactions} />
        )}

        {activeTab === "fraud" && (
          <FraudView 
            fraudAlerts={fraudAlerts}
            role={role}
            onResolveAlert={handleResolveAlert}
            onTriggerFraudScan={handleTriggerFraudScan}
            isScanningFraud={isScanningFraud}
          />
        )}

        {activeTab === "copilot" && (
          <CopilotView 
            role={role}
            onSendCopilotMessage={handleSendCopilotMessage}
            initialQuery={copilotInitialQuery}
            onClearQuery={() => setCopilotInitialQuery(undefined)}
          />
        )}
      </main>

      {/* FOOTER */}
      <footer className="bg-slate-900 border-t border-slate-800 text-slate-500 py-4 text-center text-[10px] font-semibold tracking-wider font-mono uppercase no-print">
        AuraFinance Enterprise Desk • Fully Grounded Cognitive Framework • All Rights Reserved © 2026
      </footer>

    </div>
  );
}
