import React, { useState } from "react";
import { 
  Building2, 
  ArrowRight, 
  CheckCircle, 
  AlertTriangle, 
  RefreshCw, 
  Sparkles, 
  Upload, 
  HelpCircle,
  FileCheck2
} from "lucide-react";
import { Transaction } from "../types.js";

interface BankReconciliationProps {
  transactions: Transaction[];
  onReconcileAuto: () => void;
}

export default function BankReconciliationView({ transactions, onReconcileAuto }: BankReconciliationProps) {
  const [isReconciling, setIsReconciling] = useState(false);
  const [matches, setMatches] = useState<any[]>([
    { id: "recon-1", bankDate: "2026-07-18", bankDesc: "NEFT INWARD FROM TCS LTD", bankAmount: 154500.00, matchedTx: "tx-1", confidence: "high", status: "unmatched" },
    { id: "recon-2", bankDate: "2026-07-15", bankDesc: "RTGS CREDITED WIPRO CONSULTING", bankAmount: 82000.00, matchedTx: "tx-2", confidence: "high", status: "unmatched" },
    { id: "recon-3", bankDate: "2026-07-10", bankDesc: "IMPS DEBIT AWS CLOUD INDIA", bankAmount: -12450.00, matchedTx: "tx-4", confidence: "high", status: "unmatched" },
    { id: "recon-4", bankDate: "2026-07-19", bankDesc: "BESCOM BLR POWER CLEARANCE", bankAmount: -4250.00, matchedTx: "tx-9", confidence: "medium", status: "unmatched" }
  ]);

  const handleAutoMatch = () => {
    setIsReconciling(true);
    setTimeout(() => {
      setMatches(prev => prev.map(m => ({ ...m, status: "matched" })));
      setIsReconciling(false);
      onReconcileAuto();
    }, 1200);
  };

  const handleResolveSingle = (id: string) => {
    setMatches(prev => prev.map(m => m.id === id ? { ...m, status: "settled" } : m));
  };

  return (
    <div id="banking-reconciliation" className="space-y-6">
      
      {/* Title */}
      <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-950 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-emerald-600" />
            Automatic Banking Reconciliation
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 font-sans">Settle corporate bank statement records directly with internal ledgers.</p>
        </div>

        <button
          onClick={handleAutoMatch}
          disabled={isReconciling}
          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-emerald-400 border border-slate-700 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer shadow-lg transition"
        >
          <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" />
          {isReconciling ? "Automatching Ledger..." : "AI Smart Reconcile"}
        </button>
      </div>

      {/* Grid: Upload & Match ledger columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Bank statement feeds */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">Statement Importer</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Drag-and-drop your bank statement export files (.CSV, .QIF, .OFX) directly from ICICI Bank, HDFC Bank, SBI, or Axis Bank to import.
            </p>

            <label className="border-2 border-dashed border-slate-200 hover:border-emerald-500 rounded-xl p-6 flex flex-col items-center justify-center gap-2 text-center transition cursor-pointer bg-slate-50/50">
              <input type="file" accept=".csv" className="hidden" />
              <Upload className="w-6 h-6 text-slate-400" />
              <span className="text-xs font-semibold text-slate-700">Import Statement File</span>
              <span className="text-[10px] text-slate-400">Supports QuickBooks, Xero mappings</span>
            </label>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 text-xs text-slate-600 space-y-2">
            <h4 className="font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wide text-[10px]">
              <FileCheck2 className="w-4 h-4 text-emerald-600" />
              Reconciliation Policy
            </h4>
            <p className="leading-relaxed">
              Matches with confidence indices over 90% are mapped automatically. Manual matching overrides can be enforced for split-payments or multi-invoice clearances.
            </p>
          </div>
        </div>

        {/* Right Columns: Auto Reconciler table */}
        <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <h3 className="font-bold text-slate-900 text-sm">Pending Reconciliation Queue</h3>
            <button 
              onClick={handleAutoMatch}
              className="text-xs text-emerald-600 font-bold hover:underline flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              Refresh Feeds
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {matches.map((item) => {
              const matchedTxObj = transactions.find(t => t.id === item.matchedTx);
              return (
                <div key={item.id} className="p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-slate-50/50 transition">
                  
                  {/* Bank feed record */}
                  <div className="space-y-1 sm:max-w-xs">
                    <span className="text-[10px] font-mono text-slate-400">{item.bankDate} • BANK DEBIT/CREDIT</span>
                    <h4 className="font-semibold text-slate-900 text-xs truncate max-w-[200px]">{item.bankDesc}</h4>
                    <p className={`font-mono font-bold text-xs ${item.bankAmount > 0 ? 'text-emerald-600' : 'text-slate-800'}`}>
                      {item.bankAmount > 0 ? '+' : ''}₹{Math.abs(item.bankAmount).toLocaleString('en-IN', {minimumFractionDigits: 2})}
                    </p>
                  </div>

                  {/* Matching Divider */}
                  <div className="hidden sm:flex items-center justify-center text-slate-300">
                    <ArrowRight className="w-5 h-5" />
                  </div>

                  {/* Internal Ledger Match */}
                  <div className="space-y-1">
                    {item.status === "unmatched" ? (
                      <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-250 text-slate-500 text-[10px] font-bold">Unresolved feed</span>
                    ) : (
                      <>
                        <span className="text-[10px] font-mono text-emerald-600 font-bold flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-emerald-500 animate-pulse" />
                          Matched ({item.confidence === 'high' ? '98%' : '76%'} confidence)
                        </span>
                        {matchedTxObj ? (
                          <div>
                            <h5 className="font-bold text-slate-900 text-xs">{matchedTxObj.vendor || matchedTxObj.description}</h5>
                            <p className="text-[10px] text-slate-400">Ledger ID: {matchedTxObj.id}</p>
                          </div>
                        ) : (
                          <p className="text-slate-400 text-xs">Simulated Matching...</p>
                        )}
                      </>
                    )}
                  </div>

                  {/* Settle Action */}
                  <div>
                    {item.status === "unmatched" ? (
                      <button 
                        onClick={() => handleResolveSingle(item.id)}
                        className="px-3 py-1.5 bg-slate-50 hover:bg-emerald-50 hover:text-emerald-700 text-slate-600 border border-slate-200 hover:border-emerald-200 rounded-lg text-xs font-semibold cursor-pointer"
                      >
                        Match Record
                      </button>
                    ) : item.status === "matched" ? (
                      <button 
                        onClick={() => handleResolveSingle(item.id)}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold cursor-pointer"
                      >
                        Approve Match
                      </button>
                    ) : (
                      <div className="flex items-center gap-1 text-emerald-600 text-xs font-bold">
                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                        <span>Reconciled</span>
                      </div>
                    )}
                  </div>

                </div>
              );
            })}
          </div>

        </div>
      </div>

    </div>
  );
}
