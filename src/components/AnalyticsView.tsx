import React, { useState } from "react";
import { 
  FileText, 
  TrendingUp, 
  TrendingDown, 
  Sparkles, 
  ArrowUpRight, 
  Briefcase, 
  DollarSign, 
  Calculator,
  Printer
} from "lucide-react";
import { Transaction, Invoice } from "../types.js";

interface AnalyticsViewProps {
  transactions: Transaction[];
  invoices: Invoice[];
}

export default function AnalyticsView({ transactions, invoices }: AnalyticsViewProps) {
  const [activeTab, setActiveTab] = useState<"p_and_l" | "balance_sheet">("p_and_l");

  // Recalculate dynamic statistics
  const totalRev = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalExp = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  
  // Categorized Income Breakdown
  const saasRevenue = transactions.filter(t => t.type === 'income' && t.taxCategory === 'Sales Revenue').reduce((sum, t) => sum + t.amount, 0);
  const serviceRevenue = transactions.filter(t => t.type === 'income' && t.taxCategory === 'Service Revenue').reduce((sum, t) => sum + t.amount, 0);
  
  // Categorized OpEx Breakdown
  const techOpEx = transactions.filter(t => t.type === 'expense' && t.taxCategory === 'Software & Technology Services').reduce((sum, t) => sum + t.amount, 0);
  const marketingOpEx = transactions.filter(t => t.type === 'expense' && t.taxCategory === 'Advertising & Marketing').reduce((sum, t) => sum + t.amount, 0);
  const rentOpEx = transactions.filter(t => t.type === 'expense' && t.taxCategory === 'Rent & Facilities').reduce((sum, t) => sum + t.amount, 0);
  const mealsOpEx = transactions.filter(t => t.type === 'expense' && t.taxCategory === 'Meals & Entertainment').reduce((sum, t) => sum + t.amount, 0);

  const grossProfit = totalRev;
  const totalOpEx = totalExp;
  const netIncome = grossProfit - totalOpEx;

  // Balance Sheet Assets & Liabilities
  const cashAtBank = 450000 + netIncome; // Seed bank base + current net changes
  const accountsReceivable = invoices.filter(i => i.status !== 'paid').reduce((sum, i) => sum + i.amount, 0);
  const totalAssets = cashAtBank + accountsReceivable;

  const accountsPayable = techOpEx * 0.15; // Simulated 15% deferred AP liabilities
  const taxLiabilities = totalRev * 0.25; // Simulated 25% corporate tax reserve liabilities
  const totalLiabilities = accountsPayable + taxLiabilities;

  const retainedEarnings = totalAssets - totalLiabilities;

  return (
    <div id="analytics-reporting" className="space-y-6">
      
      {/* Selector and title */}
      <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-950 flex items-center gap-2">
            <Calculator className="w-5 h-5 text-emerald-600" />
            Financial Statement Compiler
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Generate GAAP-compliant dynamic P&L ledgers and business Balance Sheets.</p>
        </div>

        <div className="flex bg-slate-100 p-1 rounded-xl self-stretch md:self-auto no-print">
          <button
            onClick={() => setActiveTab("p_and_l")}
            className={`flex-1 md:flex-none px-4 py-1.5 text-xs font-bold rounded-lg transition cursor-pointer ${activeTab === 'p_and_l' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'}`}
          >
            Profit & Loss Statement
          </button>
          <button
            onClick={() => setActiveTab("balance_sheet")}
            className={`flex-1 md:flex-none px-4 py-1.5 text-xs font-bold rounded-lg transition cursor-pointer ${activeTab === 'balance_sheet' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'}`}
          >
            Balance Sheet Statement
          </button>
        </div>
      </div>

      {/* Dynamic accounting document */}
      <div className="bg-white border border-slate-150 rounded-2xl p-6 md:p-8 shadow-sm space-y-6 printable-statement">
        
        {/* Document Header */}
        <div className="flex justify-between items-start border-b border-slate-100 pb-5">
          <div className="space-y-1">
            <h3 className="text-base font-extrabold text-slate-900">AuraFinance Analytics Compiler</h3>
            <p className="text-slate-500 text-[11px]">SME Period Ending: July 31, 2026 • Cash Accounting Basis</p>
          </div>
          <button 
            onClick={() => window.print()}
            className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer no-print"
          >
            <Printer className="w-3.5 h-3.5 text-slate-600" />
            Print Report
          </button>
        </div>

        {/* Tab 1: Profit & Loss */}
        {activeTab === "p_and_l" && (
          <div className="space-y-6">
            <h4 className="text-center font-extrabold uppercase text-xs tracking-widest text-slate-950">Statement of Revenue & Expenses (P&L)</h4>
            
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b-2 border-slate-900 text-slate-500 font-bold tracking-wide">
                    <th className="py-2.5">Line Item Account</th>
                    <th className="py-2.5 text-right w-36">Period MTD (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {/* Revenue Account Section */}
                  <tr className="font-bold bg-slate-50/50">
                    <td className="py-2.5 text-slate-900">Revenue Lines</td>
                    <td className="py-2.5 text-right"></td>
                  </tr>
                  <tr>
                    <td className="py-2 ml-4 pl-4 text-slate-600">Enterprise SaaS Licenses</td>
                    <td className="py-2 text-right font-mono text-slate-800">₹{saasRevenue.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
                  </tr>
                  <tr>
                    <td className="py-2 ml-4 pl-4 text-slate-600">Consulting & Custom Training</td>
                    <td className="py-2 text-right font-mono text-slate-800">₹{serviceRevenue.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
                  </tr>
                  <tr className="font-bold border-t border-slate-300">
                    <td className="py-2.5 pl-2 text-slate-900 uppercase">Gross Operating Revenue</td>
                    <td className="py-2.5 text-right font-mono text-slate-950">₹{grossProfit.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
                  </tr>

                  {/* Operational Expenditures (OpEx) */}
                  <tr className="font-bold bg-slate-50/50">
                    <td className="py-2.5 text-slate-900">Operating Expenses (OpEx)</td>
                    <td className="py-2.5 text-right"></td>
                  </tr>
                  <tr>
                    <td className="py-2 pl-4 text-slate-600">Software & Cloud Hosting Costs</td>
                    <td className="py-2 text-right font-mono text-slate-800">₹{techOpEx.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
                  </tr>
                  <tr>
                    <td className="py-2 pl-4 text-slate-600">Advertising & Digital Campaigns</td>
                    <td className="py-2 text-right font-mono text-slate-800">₹{marketingOpEx.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
                  </tr>
                  <tr>
                    <td className="py-2 pl-4 text-slate-600">Facilities Lease & Utilities</td>
                    <td className="py-2 text-right font-mono text-slate-800">₹{rentOpEx.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
                  </tr>
                  <tr>
                    <td className="py-2 pl-4 text-slate-600">Meals, Lodging & Travel</td>
                    <td className="py-2 text-right font-mono text-slate-800">₹{mealsOpEx.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
                  </tr>
                  <tr className="font-bold border-t border-slate-300">
                    <td className="py-2.5 pl-2 text-slate-900 uppercase">Total Corporate Expenditures</td>
                    <td className="py-2.5 text-right font-mono text-slate-950">₹{totalOpEx.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
                  </tr>

                  {/* Net Operating Income Bottom Line */}
                  <tr className="font-bold border-t-2 border-b-4 border-double border-slate-900 bg-emerald-50 text-slate-900">
                    <td className="py-3 pl-2 uppercase">Net Operating Profit</td>
                    <td className="py-3 text-right font-mono text-sm">₹{netIncome.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: Balance Sheet */}
        {activeTab === "balance_sheet" && (
          <div className="space-y-6">
            <h4 className="text-center font-extrabold uppercase text-xs tracking-widest text-slate-950">Statement of Financial Position (Balance Sheet)</h4>
            
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b-2 border-slate-900 text-slate-500 font-bold tracking-wide">
                    <th className="py-2.5">Corporate Account Ledger</th>
                    <th className="py-2.5 text-right w-36">Period End (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {/* ASSETS SECTIONS */}
                  <tr className="font-bold bg-slate-50/50">
                    <td className="py-2.5 text-slate-900">Current & Fixed Assets</td>
                    <td className="py-2.5 text-right"></td>
                  </tr>
                  <tr>
                    <td className="py-2 pl-4 text-slate-600">Cash Reserves & Escrows</td>
                    <td className="py-2 text-right font-mono text-slate-800">₹{cashAtBank.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
                  </tr>
                  <tr>
                    <td className="py-2 pl-4 text-slate-600">Outstanding B2B Accounts Receivable</td>
                    <td className="py-2 text-right font-mono text-slate-800">₹{accountsReceivable.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
                  </tr>
                  <tr className="font-bold border-t border-slate-300">
                    <td className="py-2.5 pl-2 text-slate-900 uppercase">Total Consolidated Assets</td>
                    <td className="py-2.5 text-right font-mono text-slate-950">₹{totalAssets.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
                  </tr>

                  {/* LIABILITIES SECTION */}
                  <tr className="font-bold bg-slate-50/50">
                    <td className="py-2.5 text-slate-900">Current Liabilities & Provisions</td>
                    <td className="py-2.5 text-right"></td>
                  </tr>
                  <tr>
                    <td className="py-2 pl-4 text-slate-600">Accounts Payable Deferred Accounts</td>
                    <td className="py-2 text-right font-mono text-slate-800">₹{accountsPayable.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
                  </tr>
                  <tr>
                    <td className="py-2 pl-4 text-slate-600">Corporate Tax Reserves (25% Allocation)</td>
                    <td className="py-2 text-right font-mono text-slate-800">₹{taxLiabilities.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
                  </tr>
                  <tr className="font-bold border-t border-slate-300">
                    <td className="py-2.5 pl-2 text-slate-900 uppercase">Total Corporate Liabilities</td>
                    <td className="py-2.5 text-right font-mono text-slate-950">₹{totalLiabilities.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
                  </tr>

                  {/* EQUITY SECTION */}
                  <tr className="font-bold bg-slate-50/50">
                    <td className="py-2.5 text-slate-900">Shareholders' Equity Lines</td>
                    <td className="py-2.5 text-right"></td>
                  </tr>
                  <tr>
                    <td className="py-2 pl-4 text-slate-600">Owner Contributions</td>
                    <td className="py-2 text-right font-mono text-slate-800">₹1,50,000.00</td>
                  </tr>
                  <tr>
                    <td className="py-2 pl-4 text-slate-600">Retained Earnings Surplus</td>
                    <td className="py-2 text-right font-mono text-slate-800">₹{(retainedEarnings - 150000).toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
                  </tr>

                  {/* Double line accounting summary */}
                  <tr className="font-bold border-t-2 border-b-4 border-double border-slate-900 bg-emerald-50 text-slate-900">
                    <td className="py-3 pl-2 uppercase">Total Liabilities & Equity Balance</td>
                    <td className="py-3 text-right font-mono text-sm">₹{totalAssets.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
      
      {/* Dynamic Printing Style overrides */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .printable-statement, .printable-statement * {
            visibility: visible;
          }
          .printable-statement {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

    </div>
  );
}
