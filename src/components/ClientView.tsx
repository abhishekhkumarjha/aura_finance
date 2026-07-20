import React from "react";
import { 
  Users, 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  Briefcase, 
  DollarSign, 
  Clock, 
  ShieldAlert 
} from "lucide-react";
import { ClientProfile, UserRole } from "../types.js";

interface ClientViewProps {
  clients: ClientProfile[];
  role: UserRole;
}

export default function ClientView({ clients, role }: ClientViewProps) {
  return (
    <div id="client-management" className="space-y-6">
      
      {/* Overview header */}
      <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm flex justify-between items-center">
        <div>
          <h2 className="text-lg font-bold text-slate-950 flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-600" />
            B2B Client Registry & Ledger Profiles
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Manage credit thresholds, contract status, and tracking profiles for active client relationships.</p>
        </div>
      </div>

      {/* Grid of Client cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {clients.map((c) => {
          const isOverdrawn = c.outstandingAmount > c.creditLimit;
          return (
            <div key={c.id} id={`client-card-${c.id}`} className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-4">
              
              {/* Card top */}
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-base font-bold text-slate-900">{c.name}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">{c.email}</p>
                </div>

                <span className={`px-2.5 py-1 text-[10px] font-bold uppercase rounded-full border ${
                  c.contractStatus === 'active' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                  c.contractStatus === 'pending' ? 'bg-amber-50 text-amber-700 border-amber-100' :
                  'bg-rose-50 text-rose-700 border-rose-100'
                }`}>
                  Contract: {c.contractStatus}
                </span>
              </div>

              {/* Outstanding vs Credit limits */}
              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl text-xs">
                <div className="space-y-1">
                  <span className="text-slate-400 font-semibold block text-[10px] uppercase">Corporate Credit Limit</span>
                  <p className="text-slate-800 font-bold text-sm">₹{c.creditLimit.toLocaleString('en-IN')}</p>
                </div>
                <div className="space-y-1 text-right">
                  <span className="text-slate-400 font-semibold block text-[10px] uppercase">Outstanding Ledger Balance</span>
                  <p className={`font-bold text-sm ${isOverdrawn ? 'text-rose-600' : 'text-slate-950'}`}>
                    ₹{c.outstandingAmount.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>

              {/* Credit warning alerts */}
              {isOverdrawn && (
                <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl flex items-center gap-2 text-rose-700 text-xs font-semibold">
                  <ShieldAlert className="w-4 h-4 text-rose-500 shrink-0" />
                  <span>Credit Alert: Outstanding balance exceeds approved corporate credit limit!</span>
                </div>
              )}

              {/* Settlement history */}
              <div className="space-y-2">
                <h4 className="text-[11px] font-bold uppercase text-slate-400 tracking-wider">Settlement History Tracker</h4>
                {c.paymentHistory && c.paymentHistory.length > 0 ? (
                  <div className="space-y-1.5">
                    {c.paymentHistory.map((h, index) => (
                      <div key={index} className="flex justify-between items-center text-xs p-1">
                        <div className="flex items-center gap-1.5 text-slate-600">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>Cleared: {h.date}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-850">₹{h.amount.toLocaleString('en-IN')}</span>
                          <span className={`px-1.5 py-0.5 text-[9px] rounded font-bold ${h.status === 'paid' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                            {h.status === 'paid' ? 'On-Time' : 'Settled Late'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-400 italic">No historical settlements logged for July 2026 period.</p>
                )}
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
}
