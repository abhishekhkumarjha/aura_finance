import React, { useState } from "react";
import { 
  Plus, 
  TrendingUp, 
  Sparkles, 
  BellRing, 
  Coins, 
  Calendar, 
  ChevronRight, 
  Percent, 
  HelpCircle,
  AlertTriangle,
  Lock,
  Wallet
} from "lucide-react";
import { Budget, SavingsGoal, UserRole } from "../types.js";

interface BudgetViewProps {
  budgets: Budget[];
  savingsGoals: SavingsGoal[];
  role: UserRole;
  onAddBudget: (budget: Partial<Budget>) => void;
  onUpdateBudget: (id: string, budget: Partial<Budget>) => void;
  onAddSavingsGoal: (goal: Partial<SavingsGoal>) => void;
  onFundGoal: (id: string, amount: number) => void;
}

export default function BudgetView({
  budgets,
  savingsGoals,
  role,
  onAddBudget,
  onUpdateBudget,
  onAddSavingsGoal,
  onFundGoal
}: BudgetViewProps) {
  const [showAddBudgetForm, setShowAddBudgetForm] = useState(false);
  const [showAddGoalForm, setShowAddGoalForm] = useState(false);

  // New Budget Form State
  const [department, setDepartment] = useState("Marketing");
  const [allocated, setAllocated] = useState("");
  const [alertsEnabled, setAlertsEnabled] = useState(true);

  // New Goal Form State
  const [goalName, setGoalName] = useState("");
  const [goalTarget, setGoalTarget] = useState("");
  const [goalDeadline, setGoalDeadline] = useState("2026-12-31");

  // Funding helper state
  const [fundAmounts, setFundAmounts] = useState<Record<string, string>>({});

  const isAuditor = role === 'Auditor';
  const canEdit = role !== 'Auditor' && role !== 'Employee';

  const handleBudgetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!allocated || isNaN(Number(allocated)) || Number(allocated) <= 0) {
      alert("Please provide a valid allocation size.");
      return;
    }

    onAddBudget({
      department,
      allocated: Number(allocated),
      alertsEnabled,
      month: "2026-07"
    });

    setAllocated("");
    setShowAddBudgetForm(false);
  };

  const handleGoalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalName || !goalTarget || isNaN(Number(goalTarget)) || Number(goalTarget) <= 0) {
      alert("Please provide valid goal details.");
      return;
    }

    onAddSavingsGoal({
      name: goalName,
      target: Number(goalTarget),
      current: 0,
      deadline: goalDeadline
    });

    setGoalName("");
    setGoalTarget("");
    setShowAddGoalForm(false);
  };

  const handleFundAction = (goalId: string) => {
    const amt = fundAmounts[goalId];
    if (!amt || isNaN(Number(amt)) || Number(amt) <= 0) {
      alert("Please provide a positive amount to allocate.");
      return;
    }
    onFundGoal(goalId, Number(amt));
    setFundAmounts(prev => ({ ...prev, [goalId]: "" }));
  };

  return (
    <div id="budget-planner" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* LEFT COLUMN: Budgets Tracker */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">Department Operational Caps</h2>
              <p className="text-xs text-slate-500">Compare allocated spending thresholds vs active ledger debits.</p>
            </div>
            {canEdit && (
              <button
                id="btn-add-budget"
                onClick={() => setShowAddBudgetForm(!showAddBudgetForm)}
                className="px-3 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition border border-emerald-150"
              >
                <Plus className="w-3.5 h-3.5" />
                New Cap
              </button>
            )}
          </div>

          {showAddBudgetForm && (
            <form onSubmit={handleBudgetSubmit} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
              <h3 className="text-xs font-bold text-slate-700">Setup Operational Allocation Limit</h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Department</label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:border-emerald-500 focus:outline-none"
                  >
                    <option value="Engineering">Engineering</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Operations">Operations</option>
                    <option value="Sales">Sales</option>
                    <option value="Services">Services</option>
                    <option value="Management">Management</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Limit Allocation (₹)</label>
                  <input
                    type="number"
                    placeholder="e.g. 15000"
                    required
                    value={allocated}
                    onChange={(e) => setAllocated(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="budget-notif-enable"
                  checked={alertsEnabled}
                  onChange={(e) => setAlertsEnabled(e.target.checked)}
                  className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 h-4 w-4"
                />
                <label htmlFor="budget-notif-enable" className="text-xs font-semibold text-slate-700">Trigger system-critical notifications if limit is breached</label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddBudgetForm(false)}
                  className="px-3 py-1.5 text-xs text-slate-500 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 text-xs bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-700 cursor-pointer"
                >
                  Confirm
                </button>
              </div>
            </form>
          )}

          {/* Budgets List with live progress indicators */}
          <div className="space-y-5">
            {budgets.map((b) => {
              const isOver = b.actual > b.allocated;
              const ratio = Math.min(100, Math.round((b.actual / b.allocated) * 100)) || 0;
              return (
                <div key={b.id} id={`budget-card-${b.id}`} className="space-y-2">
                  <div className="flex justify-between items-start text-xs">
                    <div>
                      <h4 className="font-bold text-slate-900">{b.department} Department</h4>
                      <div className="flex items-center gap-1.5 text-slate-500 text-[10px] mt-0.5">
                        <span className="font-semibold text-slate-700">₹{b.actual.toLocaleString('en-IN')} spent</span>
                        <span>of</span>
                        <span className="font-semibold text-slate-700">₹{b.allocated.toLocaleString('en-IN')} cap</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {isOver ? (
                        <span className="px-2 py-0.5 bg-rose-50 border border-rose-100 text-rose-700 rounded text-[10px] font-bold flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3 text-rose-500" />
                          Overspent (+₹{(b.actual - b.allocated).toLocaleString('en-IN')})
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-slate-500">
                          {Math.round((b.actual / b.allocated) * 100)}% Used
                        </span>
                      )}

                      {canEdit && (
                        <button
                          onClick={() => onUpdateBudget(b.id, { alertsEnabled: !b.alertsEnabled })}
                          className={`p-1 rounded hover:bg-slate-50 transition cursor-pointer ${b.alertsEnabled ? 'text-emerald-600' : 'text-slate-400'}`}
                          title={b.alertsEnabled ? "Alerts Active" : "Alerts Silenced"}
                        >
                          <BellRing className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-1000 ${isOver ? 'bg-rose-500' : ratio > 85 ? 'bg-amber-500' : 'bg-emerald-500'}`} 
                      style={{ width: `${ratio}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Start-Up Corporate Savings Goals */}
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-slate-900 text-white border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-bold flex items-center gap-2">
                <Coins className="w-4 h-4 text-emerald-400" />
                Capital Reserves Goals
              </h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Secure runway, reserve tax funds, and finance expansion.</p>
            </div>
            {canEdit && (
              <button
                onClick={() => setShowAddGoalForm(!showAddGoalForm)}
                className="p-1 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 border border-slate-700 transition cursor-pointer"
                title="Create goal"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {showAddGoalForm && (
            <form onSubmit={handleGoalSubmit} className="p-3.5 bg-slate-850 rounded-xl space-y-3 text-xs border border-slate-800">
              <h4 className="font-bold text-slate-300">New Savings Objective</h4>
              <div>
                <label className="block text-[9px] uppercase font-bold text-slate-400 mb-0.5">Objective Title</label>
                <input
                  type="text"
                  placeholder="e.g. Q4 Runway Shield"
                  required
                  value={goalName}
                  onChange={(e) => setGoalName(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[9px] uppercase font-bold text-slate-400 mb-0.5">Target (₹)</label>
                  <input
                    type="number"
                    placeholder="30000"
                    required
                    value={goalTarget}
                    onChange={(e) => setGoalTarget(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[9px] uppercase font-bold text-slate-400 mb-0.5">Deadline</label>
                  <input
                    type="date"
                    required
                    value={goalDeadline}
                    onChange={(e) => setGoalDeadline(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-[10px] text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => setShowAddGoalForm(false)}
                  className="px-2 py-1 text-[11px] text-slate-400 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1 text-[11px] bg-emerald-500 text-slate-950 font-bold rounded-md hover:bg-emerald-400 cursor-pointer"
                >
                  Create
                </button>
              </div>
            </form>
          )}

          {/* Goals Checklist */}
          <div className="space-y-4">
            {savingsGoals.map((sg) => {
              const ratio = Math.min(100, Math.round((sg.current / sg.target) * 100)) || 0;
              return (
                <div key={sg.id} id={`goal-card-${sg.id}`} className="p-3 bg-slate-850/50 rounded-xl space-y-2 border border-slate-800/40">
                  <div className="flex justify-between items-start text-xs">
                    <div>
                      <h4 className="font-bold text-slate-200">{sg.name}</h4>
                      <p className="text-[10px] text-slate-400 mt-0.5">Due: {sg.deadline}</p>
                    </div>
                    <div className="text-right">
                      <span className="font-mono text-emerald-400 font-bold">₹{sg.current.toLocaleString('en-IN')}</span>
                      <span className="text-slate-500 text-[10px]"> / ₹{sg.target.toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-emerald-400 h-full rounded-full transition-all duration-500" style={{ width: `${ratio}%` }}></div>
                  </div>

                  {canEdit && (
                    <div className="flex gap-2 items-center pt-1.5">
                      <input
                        type="number"
                        placeholder="Amt"
                        value={fundAmounts[sg.id] || ""}
                        onChange={(e) => setFundAmounts(prev => ({ ...prev, [sg.id]: e.target.value }))}
                        className="w-20 px-2 py-1 bg-slate-900 border border-slate-800 rounded text-[11px] text-slate-200 focus:outline-none focus:border-emerald-500"
                      />
                      <button
                        onClick={() => handleFundAction(sg.id)}
                        className="flex-1 py-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[10px] rounded transition cursor-pointer text-center"
                      >
                        Allocate Cash
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Advisory Guidelines */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-2">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1">
            <Lock className="w-3.5 h-3.5 text-slate-600" />
            Corporate Policy
          </h4>
          <p className="text-[11px] text-slate-600 leading-relaxed">
            Allocations and capital limits are managed centrally by the CFO or Super Admin. Employees may read limits to request ledger debit allowances, but cannot mutate operational budget values.
          </p>
        </div>
      </div>
    </div>
  );
}
