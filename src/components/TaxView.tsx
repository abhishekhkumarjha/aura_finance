import React from "react";
import { 
  Calculator, 
  Calendar, 
  Clock, 
  FileCheck2, 
  ArrowUpRight, 
  Percent, 
  HelpCircle,
  AlertTriangle 
} from "lucide-react";
import { Transaction } from "../types.js";

interface TaxViewProps {
  transactions: Transaction[];
}

export default function TaxView({ transactions }: TaxViewProps) {
  // GST calculation (based on transactions ledger that has gstAmount property)
  const gstExpenses = transactions
    .filter(t => t.type === 'expense' && t.gstAmount)
    .reduce((sum, t) => sum + (t.gstAmount || 0), 0);

  // Simulated Corporate tax pool
  const totalInflow = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const taxReservePool = totalInflow * 0.25; // 25% flat corporate income tax provision (Indian standard)

  const calendarEvents = [
    { title: "Monthly GST GSTR-1 / GSTR-3B Filing", date: "2026-08-20", category: "GST Return", desc: "Submit outward supplies (GSTR-1) and monthly summary return (GSTR-3B) via the GST Portal." },
    { title: "Advance Income Tax Second Installment", date: "2026-09-15", category: "Income Tax", desc: "Mandatory payment of 45% of estimated Indian corporate income tax liability." },
    { title: "Quarterly TDS Return Filing (Form 26Q)", date: "2026-10-31", category: "TDS Filing", desc: "Quarterly statement of tax deducted at source on vendor/professional contracts." }
  ];

  return (
    <div id="tax-management" className="space-y-6">
      
      {/* Overview stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* GST Refund Owed */}
        <div id="tax-card-gst" className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex justify-between items-start">
          <div className="space-y-2">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">GST Inputs MTD</span>
            <h3 className="text-3xl font-extrabold text-slate-900 font-mono">₹{gstExpenses.toLocaleString('en-IN', {minimumFractionDigits: 2})}</h3>
            <p className="text-emerald-600 text-xs font-semibold bg-emerald-50 px-2.5 py-0.5 rounded-full w-max">
              18% GST IT Claim Standard
            </p>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <Percent className="w-5 h-5" />
          </div>
        </div>

        {/* Corporate Income Tax Reserve */}
        <div id="tax-card-reserve" className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex justify-between items-start">
          <div className="space-y-2">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Tax Reserve Allocation</span>
            <h3 className="text-3xl font-extrabold text-slate-900 font-mono">₹{taxReservePool.toLocaleString('en-IN', {minimumFractionDigits: 2})}</h3>
            <p className="text-slate-500 text-xs">
              25% Corporate Income Provision
            </p>
          </div>
          <div className="p-3 bg-slate-50 text-slate-600 rounded-xl border border-slate-200">
            <Calculator className="w-5 h-5" />
          </div>
        </div>

        {/* Audit Score status */}
        <div id="tax-card-audit" className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex justify-between items-center">
          <div className="space-y-1">
            <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Tax Audit Status</span>
            <h4 className="text-lg font-bold text-emerald-700">Audit Ready (Clean)</h4>
            <p className="text-slate-400 text-xs leading-relaxed">
              No anomalies found in GST GSTR-1/3B records.
            </p>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <FileCheck2 className="w-5 h-5" />
          </div>
        </div>

      </div>

      {/* Grid: Calendar & Assistance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Columns: Tax Calendar */}
        <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-600" />
              Corporate Tax Calendar & Compliance Milestones
            </h3>
          </div>

          <div className="divide-y divide-slate-100">
            {calendarEvents.map((event, idx) => (
              <div key={idx} className="py-4 flex flex-col sm:flex-row justify-between items-start gap-4 hover:bg-slate-50/50 transition px-2 rounded-xl">
                <div className="space-y-1">
                  <span className="px-2 py-0.5 bg-slate-100 text-slate-700 font-bold rounded text-[9px] uppercase">{event.category}</span>
                  <h4 className="font-bold text-slate-900 text-xs mt-1.5">{event.title}</h4>
                  <p className="text-slate-500 text-xs max-w-md mt-0.5">{event.desc}</p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <Clock className="w-4 h-4 text-amber-500" />
                  <span className="text-xs font-bold font-mono text-slate-800">{event.date}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Filing instructions help */}
        <div className="bg-slate-900 text-white border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="border-b border-slate-800 pb-3">
            <h3 className="font-bold text-xs uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <Calculator className="w-3.5 h-3.5" />
              Tax Filing Assistance
            </h3>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            Internal ledger registers GST inputs automatically. When filing monthly GSTR returns or quarterly income taxes, utilize the <strong>Corporate Transactions Ledger export</strong> (filtered by tax category code) to fill forms instantly.
          </p>

          <div className="p-3.5 bg-slate-850 rounded-xl border border-slate-800 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <p className="text-[10px] text-slate-400 leading-relaxed">
              <strong>Audit Checklist:</strong> Flagged anomalies in expense records must be fully resolved in the Security center before dispatching corporate income tax reports to prevent audit alarms.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
