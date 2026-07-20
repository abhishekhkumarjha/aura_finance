import React, { useState } from "react";
import { 
  ShieldAlert, 
  RefreshCw, 
  CheckCircle, 
  AlertTriangle, 
  Users, 
  Clock, 
  HelpCircle,
  FileCheck2,
  Trash2,
  Sparkles
} from "lucide-react";
import { FraudAlert, UserRole } from "../types.js";

interface FraudViewProps {
  fraudAlerts: FraudAlert[];
  role: UserRole;
  onResolveAlert: (id: string) => void;
  onTriggerFraudScan: () => void;
  isScanningFraud: boolean;
}

export default function FraudView({
  fraudAlerts,
  role,
  onResolveAlert,
  onTriggerFraudScan,
  isScanningFraud
}: FraudViewProps) {
  const unresolved = fraudAlerts.filter(fa => !fa.resolved);
  const resolved = fraudAlerts.filter(fa => fa.resolved);

  const canEdit = role !== 'Auditor' && role !== 'Employee' && role !== 'Finance Manager';

  return (
    <div id="compliance-center" className="space-y-6">
      
      {/* Upper header */}
      <div className="bg-slate-900 text-white border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 text-[9px] font-bold bg-rose-500/20 text-rose-400 rounded-full border border-rose-500/30">Cybersecurity Guard</span>
            <span className="text-xs text-slate-400">Live Compliance Sweeper</span>
          </div>
          <h2 className="text-lg font-bold mt-1.5 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-rose-500" />
            AI Audit Ledger & Compliance Shield
          </h2>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed max-w-xl">
            Detect duplicate billing, suspect corporate policy leaks, out-of-bounds expense outliers, and credit overruns automatically.
          </p>
        </div>

        <button
          onClick={onTriggerFraudScan}
          disabled={isScanningFraud}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer shadow-lg transition"
        >
          <RefreshCw className={`w-4 h-4 text-emerald-400 ${isScanningFraud ? 'animate-spin' : ''}`} />
          {isScanningFraud ? "Sweeping ledger..." : "Audit Ledger"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Columns: Unresolved Alerts list */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-500 animate-pulse" />
                Active Risk Flags ({unresolved.length})
              </h3>
              <span className="text-xs text-slate-400 font-semibold font-mono">Status: Awaiting Action</span>
            </div>

            <div className="space-y-4">
              {unresolved.map((alert) => (
                <div key={alert.id} id={`fraud-alert-${alert.id}`} className="p-5 bg-rose-50/45 border border-rose-100 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-rose-200 transition">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-rose-100 border border-rose-200 text-rose-800 font-bold rounded text-[9px] uppercase">
                        {alert.type.replace("_", " ")}
                      </span>
                      <span className="text-slate-400 text-[10px] font-mono">{alert.timestamp.split("T")[0]}</span>
                    </div>

                    <p className="text-slate-800 text-xs font-semibold leading-relaxed">{alert.message}</p>
                    
                    {alert.transactionId && (
                      <span className="block text-[10px] font-mono text-slate-400 bg-white border border-slate-150 px-2 py-0.5 rounded w-max">
                        Related Transaction ID: {alert.transactionId}
                      </span>
                    )}
                  </div>

                  {/* Risk Badge and Settle Actions */}
                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-3 w-full sm:w-auto shrink-0 border-t sm:border-0 pt-3 sm:pt-0 border-rose-100">
                    <div className="text-right">
                      <span className="text-[10px] font-semibold text-slate-400 uppercase block">Risk Score</span>
                      <p className="text-rose-600 font-extrabold text-lg font-mono">{alert.riskScore}%</p>
                    </div>

                    {canEdit ? (
                      <button
                        onClick={() => onResolveAlert(alert.id)}
                        className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-[10px] rounded-lg transition cursor-pointer"
                      >
                        Dismiss / Mark Safe
                      </button>
                    ) : (
                      <span className="px-2 py-1 bg-slate-100 border border-slate-200 text-slate-400 text-[9px] rounded font-semibold flex items-center gap-1">
                        <ShieldAlert className="w-3 h-3" />
                        CFO Sign-off Required
                      </span>
                    )}
                  </div>

                </div>
              ))}

              {unresolved.length === 0 && (
                <div className="text-center py-10 text-slate-400 text-xs flex flex-col items-center justify-center gap-2">
                  <CheckCircle className="w-8 h-8 text-emerald-500" />
                  <span>Ledger fully verified. Compliance standards satisfied. No active alerts.</span>
                </div>
              )}
            </div>
          </div>

          {/* Resolved history checklist */}
          {resolved.length > 0 && (
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-3">
              <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wide text-slate-400">Compliance Audit Log</h3>
              <div className="space-y-2.5">
                {resolved.map((r) => (
                  <div key={r.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                      <div>
                        <p className="text-slate-800 font-medium">{r.message}</p>
                        <span className="text-[10px] text-slate-400 font-mono">Audited and cleared as safe</span>
                      </div>
                    </div>
                    <span className="text-slate-400 text-[10px] font-mono shrink-0 ml-4">{r.timestamp.split("T")[0]}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Policies and rules */}
        <div className="space-y-6 lg:col-span-1">
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4 text-xs text-slate-600">
            <h4 className="font-extrabold text-slate-800 flex items-center gap-1.5 uppercase tracking-wide text-[10px]">
              <FileCheck2 className="w-4 h-4 text-emerald-600" />
              Automated Sweep Logic
            </h4>
            <p className="leading-relaxed">
              Our backend sweeps utilize both deterministic matching rules (e.g., exact-vendor double ledger checks) and heuristic anomaly modeling via Gemini-3.5-flash to discover spend profile leaks.
            </p>

            <div className="space-y-2 pt-2 border-t border-slate-200 text-[11px]">
              <div className="flex justify-between font-medium">
                <span>Exact duplicate invoice check</span>
                <span className="text-emerald-600 font-bold">Active</span>
              </div>
              <div className="flex justify-between font-medium">
                <span>Non-standard vendor audit</span>
                <span className="text-emerald-600 font-bold">Active</span>
              </div>
              <div className="flex justify-between font-medium">
                <span>C-Suite credit thresholds</span>
                <span className="text-emerald-600 font-bold">Active</span>
              </div>
            </div>
          </div>

          <div className="bg-emerald-950/20 border border-emerald-500/25 rounded-2xl p-5 space-y-2">
            <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wide flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              Smart CFO Advisory
            </h4>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              "We recommend enforcing pre-approval purchase order rules for non-recurring expenses above ₹20,000. This will completely isolate utility and leisure variance anomalies before they are debited."
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
