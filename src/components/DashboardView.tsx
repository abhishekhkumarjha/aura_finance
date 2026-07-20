import React from "react";
import { 
  TrendingUp, 
  TrendingDown, 
  IndianRupee, 
  FileText, 
  ShieldAlert, 
  Percent, 
  Sparkles, 
  AlertTriangle,
  ArrowRight,
  Clock
} from "lucide-react";
import { FinancialSummary, UserRole, SystemNotification } from "../types.js";

interface DashboardViewProps {
  summary: FinancialSummary;
  role: UserRole;
  notifications: SystemNotification[];
  hasAiApiKey: boolean;
  onNavigate: (tab: string) => void;
  onTriggerFraudScan: () => void;
  onAskCopilot: (question: string) => void;
  isScanningFraud: boolean;
}

export default function DashboardView({
  summary,
  role,
  notifications,
  hasAiApiKey,
  onNavigate,
  onTriggerFraudScan,
  onAskCopilot,
  isScanningFraud
}: DashboardViewProps) {
  const activeUnresolvedFraud = notifications.filter(n => n.type === 'fraud_alert' && !n.read).length;
  const activeBudgetAlerts = notifications.filter(n => n.type === 'budget_exceeded' && !n.read).length;

  const quickQuestions = [
    { text: "Why did expenses increase this month?", query: "Analyze my expense trends and explain the major drivers for expense increases." },
    { text: "Predict next month's revenue", query: "Predict next month's revenue margins based on outstanding invoices and MRR contract status." },
    { text: "How can I reduce operational costs?", query: "Review my department budgets and suggest 3 high-impact cost reduction opportunities." }
  ];

  return (
    <div id="executive-dashboard" className="space-y-6">
      {/* Dynamic Role Greeting Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-white flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 text-xs font-semibold bg-emerald-500/20 text-emerald-400 rounded-full border border-emerald-500/30">
              Role: {role}
            </span>
            <span className="text-xs text-slate-400">Live Workspace • July 2026</span>
          </div>
          <h1 className="text-2xl font-bold mt-2 font-sans tracking-tight">Financial Executive Command Room</h1>
          <p className="text-slate-400 text-sm mt-1">
            Real-time analytics, AI advisory intelligence, and automated compliance risk audit.
          </p>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <button 
            id="nav-to-copilot"
            onClick={() => onNavigate("copilot")}
            className="flex-1 md:flex-initial px-4 py-2 text-xs font-semibold bg-emerald-500 hover:bg-emerald-600 text-slate-950 rounded-xl transition duration-150 flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            AI Copilot Chat
          </button>
          <button 
            id="dashboard-fraud-sweep"
            onClick={onTriggerFraudScan}
            disabled={isScanningFraud}
            className={`flex-1 md:flex-initial px-4 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl transition duration-150 flex items-center justify-center gap-2 cursor-pointer ${isScanningFraud ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
            {isScanningFraud ? 'Auditing...' : 'Security Scan'}
          </button>
        </div>
      </div>

      {/* AI CFO Advisory Flash Insights */}
      <div className="bg-emerald-950/20 border border-emerald-500/25 rounded-2xl p-5 flex gap-4 items-start shadow-md">
        <div className="p-2.5 bg-emerald-500/20 text-emerald-400 rounded-xl border border-emerald-500/30 shrink-0">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-semibold text-emerald-400 text-sm">CFO Advisory Flash Insights</h3>
          <p className="text-slate-300 text-xs mt-1 leading-relaxed">
            Operations department has exceeded allocation limits by <span className="font-semibold text-rose-400">₹2,80,000 (+35.0%)</span> due to utility spikes. Cloud server expenses stand at <span className="font-semibold text-emerald-400">₹9,80,000</span> (Engineering ledger), indicating high idle node overhead. Standardizing automated accounts receivable reminders is highly recommended to expedite <span className="font-semibold text-yellow-400">₹22,10,000</span> in pending client liquidity.
          </p>
          <div className="flex flex-wrap gap-2 mt-3">
            {quickQuestions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => onAskCopilot(q.query)}
                className="px-3 py-1.5 text-[11px] font-medium bg-slate-900 hover:bg-slate-850 text-slate-300 border border-slate-800 rounded-lg transition cursor-pointer flex items-center gap-1.5"
              >
                <span>{q.text}</span>
                <ArrowRight className="w-3 h-3 text-emerald-400" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Primary Financial KPIs Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* Total Revenue */}
        <div id="kpi-revenue" className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex justify-between items-start">
          <div className="space-y-2">
            <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Total Revenue</p>
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">₹{summary.totalRevenue.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</h2>
            <div className="flex items-center gap-1 text-xs text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full w-max">
              <TrendingUp className="w-3 h-3" />
              <span>+14.8% vs last month</span>
            </div>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100">
            <IndianRupee className="w-5 h-5" />
          </div>
        </div>

        {/* Total Expenses */}
        <div id="kpi-expenses" className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex justify-between items-start">
          <div className="space-y-2">
            <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Total Expenses</p>
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">₹{summary.totalExpenses.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</h2>
            <div className="flex items-center gap-1 text-xs text-rose-600 font-semibold bg-rose-50 px-2 py-0.5 rounded-full w-max">
              <TrendingDown className="w-3 h-3" />
              <span>+8.2% vs last month</span>
            </div>
          </div>
          <div className="p-3 bg-rose-50 text-rose-600 rounded-xl border border-rose-100">
            <TrendingDown className="w-5 h-5" />
          </div>
        </div>

        {/* Net Profit Margin */}
        <div id="kpi-net-profit" className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex justify-between items-start">
          <div className="space-y-2">
            <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Net Cash Flow</p>
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">₹{summary.cashFlow.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</h2>
            <div className="flex items-center gap-1 text-xs text-slate-600 font-semibold bg-slate-100 px-2 py-0.5 rounded-full w-max">
              <span>Margin: {((summary.cashFlow / summary.totalRevenue) * 100).toFixed(1)}%</span>
            </div>
          </div>
          <div className="p-3 bg-slate-50 text-slate-600 rounded-xl border border-slate-200">
            <IndianRupee className="w-5 h-5" />
          </div>
        </div>

        {/* Outstanding Invoices */}
        <div id="kpi-outstanding-invoices" className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex justify-between items-start cursor-pointer hover:border-slate-300 transition" onClick={() => onNavigate("invoices")}>
          <div className="space-y-2">
            <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Unpaid Invoices</p>
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">₹{summary.outstandingInvoices.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</h2>
            <div className="text-xs text-slate-500 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-amber-500" />
              <span>Awaiting client settlement</span>
            </div>
          </div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl border border-amber-100">
            <FileText className="w-5 h-5" />
          </div>
        </div>

        {/* Upcoming Payments / Fixed Costs */}
        <div id="kpi-upcoming-payments" className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex justify-between items-start">
          <div className="space-y-2">
            <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Monthly Recurring Costs</p>
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">₹{summary.upcomingPayments.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</h2>
            <div className="text-xs text-slate-500 flex items-center gap-1">
              <span>Automatic contractual billing</span>
            </div>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl border border-blue-100">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        {/* Financial Health Score (Dynamic Visualizer) */}
        <div id="kpi-health-score" className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex justify-between items-center">
          <div className="space-y-1">
            <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Business Health Score</p>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-extrabold text-slate-900">{summary.healthScore}</span>
              <span className="text-slate-400 text-sm">/100</span>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              {summary.healthScore >= 80 ? "🏆 Excellent Standing" : summary.healthScore >= 60 ? "⚡ Moderate Risk" : "⚠️ Structural Threat"}
            </p>
          </div>
          
          {/* Circular SVG Gauge */}
          <div className="relative w-16 h-16 shrink-0">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-slate-100"
                strokeWidth="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className={`${
                  summary.healthScore >= 80 ? 'text-emerald-500' : summary.healthScore >= 60 ? 'text-amber-500' : 'text-rose-500'
                } transition-all duration-1000`}
                strokeDasharray={`${summary.healthScore}, 100`}
                strokeWidth="3.5"
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-slate-700">
              <Percent className="w-3.5 h-3.5 text-slate-400" />
            </div>
          </div>
        </div>
      </div>
        {/* Compliance / Security Flags and Warnings Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Alerts and Actionable Notifications (Middle Section) */}
        <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500 animate-pulse" />
              Critical Action Items
            </h3>
            <button 
              onClick={() => onNavigate("compliance")}
              className="text-xs text-emerald-600 font-semibold hover:underline cursor-pointer"
            >
              Auditing Center →
            </button>
          </div>

          <div className="space-y-3">
            {activeUnresolvedFraud > 0 && (
              <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-bold text-rose-900 text-xs">Duplicate Invoice / Spend Anomaly Flagged</h4>
                  <p className="text-rose-700 text-xs mt-0.5 leading-relaxed">
                    AI compliance parser flagged potential duplicate billing with a risk score of 88%. Outstanding Taj Hotels Goa luxury retreat exceeds operational limits.
                  </p>
                  <button 
                    onClick={() => onNavigate("compliance")}
                    className="text-xs font-bold text-rose-950 underline mt-2 block hover:text-rose-800 cursor-pointer"
                  >
                    View & Resolve Anomaly
                  </button>
                </div>
              </div>
            )}

            {activeBudgetAlerts > 0 && (
              <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-bold text-amber-900 text-xs">Department Budget Exhausted</h4>
                  <p className="text-amber-700 text-xs mt-0.5 leading-relaxed">
                    Operations department budget is over limits by 35.0%. Further expense logging for Operations is temporarily flagged.
                  </p>
                  <button 
                    onClick={() => onNavigate("budgets")}
                    className="text-xs font-bold text-amber-950 underline mt-2 block hover:text-amber-800 cursor-pointer"
                  >
                    Adjust Budget Limits
                  </button>
                </div>
              </div>
            )}

            {notifications.filter(n => !n.read && n.type === 'invoice_due').slice(0, 2).map((notif) => (
              <div key={notif.id} className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-start gap-3">
                <Clock className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-bold text-slate-800 text-xs">Invoice Due Alert</h4>
                  <p className="text-slate-600 text-xs mt-0.5">{notif.message}</p>
                  <button 
                    onClick={() => onNavigate("invoices")}
                    className="text-xs font-bold text-slate-900 underline mt-1.5 block hover:text-slate-700 cursor-pointer"
                  >
                    Invoicing System
                  </button>
                </div>
              </div>
            ))}

            {activeUnresolvedFraud === 0 && activeBudgetAlerts === 0 && (
              <div className="text-center py-6 text-slate-400 text-xs">
                ✅ Ledger is verified as healthy. No pending compliance alarms found.
              </div>
            )}
          </div>
        </div>

        {/* Mini Budget Utilization Progress Gauge */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="font-bold text-slate-900 text-sm">Department Spend Caps</h3>
          </div>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                <span>Engineering</span>
                <span>₹11,35,000 / ₹15,00,000 (75.7%)</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full rounded-full transition-all duration-500" style={{ width: "75.7%" }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                <span>Operations</span>
                <span className="text-rose-600 font-bold">₹10,80,000 / ₹8,00,000 (135.0%)</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div className="bg-rose-500 h-full rounded-full transition-all duration-500" style={{ width: "100%" }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                <span>Marketing</span>
                <span>₹2,50,000 / ₹5,00,000 (50.0%)</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div className="bg-amber-500 h-full rounded-full transition-all duration-500" style={{ width: "50%" }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                <span>Sales</span>
                <span>₹1,20,000 / ₹4,00,000 (30.0%)</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div className="bg-blue-500 h-full rounded-full transition-all duration-500" style={{ width: "30%" }}></div>
              </div>
            </div>
          </div>
          <button 
            onClick={() => onNavigate("budgets")}
            className="w-full py-2 bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold mt-2 transition cursor-pointer text-center block"
          >
            Adjust Allocations
          </button>
        </div>
      </div>
    </div>
  );
}
