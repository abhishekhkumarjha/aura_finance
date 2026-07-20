import React, { useState } from "react";
import { 
  Plus, 
  Search, 
  TrendingUp, 
  TrendingDown, 
  Upload, 
  FileText, 
  Sparkles, 
  Tag, 
  DollarSign, 
  Check, 
  Trash2, 
  AlertCircle,
  HelpCircle
} from "lucide-react";
import { Transaction, TransactionType, UserRole } from "../types.js";

interface LedgerViewProps {
  transactions: Transaction[];
  role: UserRole;
  onAddTransaction: (tx: Partial<Transaction>) => void;
  onDeleteTransaction: (id: string) => void;
  onAutoCategorize: (desc: string, amount: number, type: TransactionType) => Promise<any>;
  onTriggerOCR: (imageBase64?: string, sampleId?: string) => Promise<any>;
}

export default function LedgerView({
  transactions,
  role,
  onAddTransaction,
  onDeleteTransaction,
  onAutoCategorize,
  onTriggerOCR
}: LedgerViewProps) {
  // Filters state
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "income" | "expense">("all");
  const [deptFilter, setDeptFilter] = useState("all");

  // New transaction form state
  const [txType, setTxType] = useState<TransactionType>("expense");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("SaaS Tools");
  const [taxCategory, setTaxCategory] = useState("Software & Technology Services");
  const [department, setDepartment] = useState("Engineering");
  const [vendor, setVendor] = useState("");
  const [recurring, setRecurring] = useState(false);
  const [recurringInterval, setRecurringInterval] = useState<"weekly" | "monthly" | "yearly">("monthly");
  const [currency, setCurrency] = useState("INR");
  const [gstRate, setGstRate] = useState("18");

  // AI loading and helper states
  const [isCategorizing, setIsCategorizing] = useState(false);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrResult, setOcrResult] = useState<any>(null);

  const canEdit = role !== 'Auditor';

  // Perform AI Suggestion for form fields
  const handleAiCategorize = async () => {
    if (!description || !amount) {
      alert("Please enter a description and amount first to let AI auto-categorize.");
      return;
    }
    setIsCategorizing(true);
    try {
      const result = await onAutoCategorize(description, Number(amount), txType);
      if (result) {
        setCategory(result.category || "General");
        setTaxCategory(result.taxCategory || "General Expenses");
        setDepartment(result.department || "Operations");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsCategorizing(false);
    }
  };

  // Perform OCR Scan Simulation
  const handleOcrPreset = async (sampleId: string) => {
    setOcrLoading(true);
    setOcrResult(null);
    try {
      const scanData = await onTriggerOCR(undefined, sampleId);
      if (scanData) {
        setOcrResult(scanData);
        // Automatically populate form
        setTxType("expense");
        setAmount(String(scanData.amount));
        setVendor(scanData.vendor);
        setDescription(scanData.description);
        setCategory(scanData.category);
        setTaxCategory(scanData.taxCategory);
        setDepartment(scanData.department);
        setGstRate(String(scanData.gstRate || 15));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setOcrLoading(false);
    }
  };

  // Handle manual receipt upload
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      setOcrLoading(true);
      setOcrResult(null);
      try {
        const scanData = await onTriggerOCR(base64, undefined);
        if (scanData) {
          setOcrResult(scanData);
          setTxType("expense");
          setAmount(String(scanData.amount));
          setVendor(scanData.vendor || "");
          setDescription(scanData.description);
          setCategory(scanData.category);
          setTaxCategory(scanData.taxCategory);
          setDepartment(scanData.department);
          setGstRate(String(scanData.gstRate || 15));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setOcrLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      alert("Please provide a valid transaction amount.");
      return;
    }
    if (!description) {
      alert("Please enter a transaction description.");
      return;
    }

    onAddTransaction({
      type: txType,
      amount: Number(amount),
      description,
      category,
      taxCategory,
      department,
      vendor: vendor || undefined,
      recurring,
      recurringInterval: recurring ? recurringInterval : undefined,
      currency,
      gstRate: txType === 'expense' ? Number(gstRate) : undefined,
      date: new Date().toISOString().split("T")[0]
    });

    // Reset Form
    setAmount("");
    setDescription("");
    setVendor("");
    setRecurring(false);
    setOcrResult(null);
  };

  // Filtered transactions
  const filtered = transactions.filter(t => {
    const matchesSearch = t.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (t.vendor && t.vendor.toLowerCase().includes(searchTerm.toLowerCase())) ||
                          t.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === "all" || t.type === typeFilter;
    const matchesDept = deptFilter === "all" || t.department === deptFilter;
    return matchesSearch && matchesType && matchesDept;
  });

  return (
    <div id="ledger-management" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* LEFT COLUMN: Ledger Controls & Logging Form */}
      <div className="space-y-6 lg:col-span-1">
        
        {/* Module Title */}
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm space-y-2">
          <h2 className="text-lg font-bold text-slate-950 flex items-center gap-2">
            <Tag className="w-5 h-5 text-emerald-600" />
            Bookkeeping Entry
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Record client invoicing revenue, hardware assets, cloud licenses, and operating costs.
          </p>
        </div>

        {/* AI Receipt OCR Scanner Widget */}
        <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 shadow-xl space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 animate-pulse" />
              OCR Receipt Scanner
            </h3>
            <span className="px-1.5 py-0.5 text-[9px] font-semibold bg-emerald-500/20 text-emerald-300 rounded border border-emerald-500/30">Gemini-Powered</span>
          </div>

          <p className="text-[11px] text-slate-400 leading-relaxed">
            Drop an image/PDF bill or click on simulated presets to populate and categorize details automatically using cognitive visual AI.
          </p>

          {/* OCR Drag & Drop Zone */}
          <label className="border-2 border-dashed border-slate-700 hover:border-emerald-500/50 rounded-xl p-4 flex flex-col items-center justify-center gap-2 text-center transition cursor-pointer bg-slate-850">
            <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} disabled={!canEdit} />
            <Upload className="w-6 h-6 text-slate-500" />
            <span className="text-xs font-semibold text-slate-300">Upload Receipt Bill</span>
            <span className="text-[10px] text-slate-500">Supports PNG, JPG (Max 10MB)</span>
          </label>

          {/* Simulated OCR Templates Selector */}
          <div className="space-y-2">
            <div className="text-[10px] font-semibold text-slate-400">Or use visual sample presets:</div>
            <div className="grid grid-cols-3 gap-1.5">
              <button 
                id="ocr-uber"
                onClick={() => handleOcrPreset("uber")}
                disabled={ocrLoading || !canEdit}
                className="px-2 py-1.5 bg-slate-850 hover:bg-slate-800 border border-slate-800 rounded-lg text-[10px] font-semibold text-slate-300 transition cursor-pointer text-center"
              >
                🚗 Uber Trip
              </button>
              <button 
                id="ocr-github"
                onClick={() => handleOcrPreset("github")}
                disabled={ocrLoading || !canEdit}
                className="px-2 py-1.5 bg-slate-850 hover:bg-slate-800 border border-slate-800 rounded-lg text-[10px] font-semibold text-slate-300 transition cursor-pointer text-center"
              >
                💻 GitHub Seats
              </button>
              <button 
                id="ocr-starbucks"
                onClick={() => handleOcrPreset("starbucks")}
                disabled={ocrLoading || !canEdit}
                className="px-2 py-1.5 bg-slate-850 hover:bg-slate-800 border border-slate-800 rounded-lg text-[10px] font-semibold text-slate-300 transition cursor-pointer text-center"
              >
                ☕ Starbucks
              </button>
            </div>
          </div>

          {ocrLoading && (
            <div className="p-3 bg-slate-850 rounded-xl border border-slate-800 text-center text-xs text-slate-400 animate-pulse flex items-center justify-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400 animate-spin" />
              Scanning document nodes...
            </div>
          )}

          {ocrResult && (
            <div className="p-3 bg-emerald-950/20 border border-emerald-500/25 rounded-xl space-y-1.5 text-[11px]">
              <div className="flex justify-between font-bold text-emerald-400">
                <span>🤖 AI Extracted Data</span>
                <span>Match: 98%</span>
              </div>
              <div className="grid grid-cols-2 gap-x-2 text-slate-300">
                <span>Vendor: <strong>{ocrResult.vendor}</strong></span>
                <span>Total: <strong>₹{ocrResult.amount.toLocaleString('en-IN')}</strong></span>
                <span>Date: <strong>{ocrResult.date}</strong></span>
                <span>Category: <strong>{ocrResult.category}</strong></span>
              </div>
              <div className="text-slate-400 text-[10px] pt-1 border-t border-emerald-500/20">
                Form auto-populated! Review below and click "Commit Ledger" to save.
              </div>
            </div>
          )}
        </div>

        {/* Manual Bookkeeper Entry Form */}
        <form onSubmit={handleFormSubmit} className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setTxType("expense")}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition cursor-pointer ${txType === 'expense' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-600'}`}
            >
              Expense Logging
            </button>
            <button
              type="button"
              onClick={() => setTxType("income")}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition cursor-pointer ${txType === 'income' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-600'}`}
            >
              Income Logging
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Currency</label>
              <select 
                value={currency} 
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium focus:border-emerald-500 focus:outline-none"
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Amount</label>
              <div className="relative">
                <span className="absolute left-3 top-2 text-xs font-bold text-slate-400">₹</span>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full pl-7 pr-3 py-2 border border-slate-200 rounded-xl text-xs font-bold focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Vendor / Source</label>
            <input
              type="text"
              placeholder="e.g. TCS, AWS India, BESCOM Bangalore"
              value={vendor}
              onChange={(e) => setVendor(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Item Description</label>
              <button
                type="button"
                onClick={handleAiCategorize}
                disabled={isCategorizing || !canEdit}
                className="text-[10px] font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 cursor-pointer"
              >
                <Sparkles className="w-3 h-3" />
                {isCategorizing ? "Categorizing..." : "AI Auto-Fill"}
              </button>
            </div>
            <input
              type="text"
              required
              placeholder="e.g. Server hosting renewal and database backups"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Department</label>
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
              <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:border-emerald-500 focus:outline-none"
              >
                <option value="Cloud Infrastructure">Cloud Infrastructure</option>
                <option value="SaaS Tools">SaaS Tools</option>
                <option value="Office Leases">Office Leases</option>
                <option value="Digital Advertising">Digital Advertising</option>
                <option value="Team Meals">Team Meals</option>
                <option value="Professional Services">Professional Services</option>
                <option value="SaaS Enterprise License">SaaS Enterprise License</option>
                <option value="Office Utilities">Office Utilities</option>
                <option value="Executive Retreat">Executive Retreat</option>
                <option value="General Operations">General Operations</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Corporate Tax Category</label>
            <input
              type="text"
              value={taxCategory}
              onChange={(e) => setTaxCategory(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {txType === 'expense' && (
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">GST / VAT Rate</label>
              <select
                value={gstRate}
                onChange={(e) => setGstRate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:border-emerald-500 focus:outline-none"
              >
                <option value="0">0% (Exempt / Nil Rated)</option>
                <option value="5">5% GST (Standard Goods/Services)</option>
                <option value="12">12% GST (Standard Goods)</option>
                <option value="18">18% GST (Professional Services / SaaS standard)</option>
                <option value="28">28% GST (Luxury Spend)</option>
              </select>
            </div>
          )}

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="tx-recurring"
              checked={recurring}
              onChange={(e) => setRecurring(e.target.checked)}
              className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 h-4 w-4"
            />
            <label htmlFor="tx-recurring" className="text-xs font-semibold text-slate-700">Set as recurring billing contract</label>
          </div>

          {recurring && (
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Billing Interval</label>
              <select
                value={recurringInterval}
                onChange={(e) => setRecurringInterval(e.target.value as any)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:border-emerald-500 focus:outline-none"
              >
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly Recurring Contract</option>
                <option value="yearly">Yearly Corporate Billing</option>
              </select>
            </div>
          )}

          <button
            type="submit"
            disabled={!canEdit}
            className={`w-full py-2.5 rounded-xl font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer ${
              !canEdit 
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200' 
                : txType === 'expense' 
                  ? 'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200' 
                  : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200'
            }`}
          >
            <Plus className="w-4 h-4" />
            Commit Ledger {txType === 'expense' ? 'Debit' : 'Credit'}
          </button>
        </form>
      </div>

      {/* RIGHT COLUMN: Ledger Listings, Filters, and Risk Audit flags */}
      <div className="lg:col-span-2 space-y-4">
        
        {/* Filters Panel */}
        <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row justify-between gap-4 items-center">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Filter by keyword, vendor, category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="flex gap-2 w-full sm:w-auto">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as any)}
              className="flex-1 sm:flex-none px-3 py-2 border border-slate-200 rounded-xl text-xs focus:border-emerald-500 focus:outline-none"
            >
              <option value="all">All Types</option>
              <option value="income">Credits Only</option>
              <option value="expense">Debits Only</option>
            </select>

            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="flex-1 sm:flex-none px-3 py-2 border border-slate-200 rounded-xl text-xs focus:border-emerald-500 focus:outline-none"
            >
              <option value="all">All Departments</option>
              <option value="Engineering">Engineering</option>
              <option value="Marketing">Marketing</option>
              <option value="Operations">Operations</option>
              <option value="Sales">Sales</option>
              <option value="Services">Services</option>
              <option value="Management">Management</option>
            </select>
          </div>
        </div>

        {/* Ledger Ledger Table */}
        <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <h3 className="font-bold text-slate-900 text-sm">Corporate Transactions Ledger</h3>
            <span className="text-slate-400 text-xs">{filtered.length} entries matching</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase tracking-wider text-slate-400 bg-slate-50/20">
                  <th className="px-5 py-3">Transaction</th>
                  <th className="px-5 py-3">Category / Tax Code</th>
                  <th className="px-5 py-3">Department</th>
                  <th className="px-5 py-3 text-right">Amount</th>
                  <th className="px-5 py-3 text-center">Compliance</th>
                  {canEdit && <th className="px-5 py-3 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filtered.map((tx) => {
                  const isExpense = tx.type === "expense";
                  return (
                    <tr key={tx.id} id={`tx-row-${tx.id}`} className={`hover:bg-slate-50/50 transition ${tx.isFlagged ? 'bg-rose-50/20' : ''}`}>
                      <td className="px-5 py-3.5 space-y-1">
                        <div className="flex items-center gap-1.5">
                          {isExpense ? (
                            <span className="p-1 bg-rose-50 text-rose-600 rounded">
                              <TrendingDown className="w-3 h-3" />
                            </span>
                          ) : (
                            <span className="p-1 bg-emerald-50 text-emerald-600 rounded">
                              <TrendingUp className="w-3 h-3" />
                            </span>
                          )}
                          <strong className="text-slate-900 font-semibold text-xs">
                            {tx.vendor || tx.description}
                          </strong>
                        </div>
                        <div className="text-slate-500 text-[10px] ml-6 font-mono flex items-center gap-1">
                          <span>{tx.date}</span>
                          {tx.recurring && (
                            <span className="px-1 bg-blue-50 text-blue-600 text-[8px] rounded border border-blue-100">Recurring Contract</span>
                          )}
                        </div>
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="text-slate-800 font-medium">{tx.category}</div>
                        <div className="text-slate-400 text-[10px] font-mono">{tx.taxCategory}</div>
                      </td>

                      <td className="px-5 py-3.5">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                          {tx.department}
                        </span>
                      </td>

                      <td className={`px-5 py-3.5 text-right font-bold text-xs ${isExpense ? 'text-rose-600' : 'text-emerald-600'}`}>
                        {isExpense ? '-' : '+'}₹{tx.amount.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                        {tx.gstAmount && tx.gstAmount > 0 && (
                          <div className="text-[10px] text-slate-400 font-normal">Inc. GST: ₹{tx.gstAmount.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
                        )}
                      </td>

                      <td className="px-5 py-3.5 text-center">
                        {tx.isFlagged ? (
                          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-50 border border-rose-200 text-[10px] font-semibold text-rose-700 cursor-pointer" title={tx.flagReason}>
                            <AlertCircle className="w-3 h-3 text-rose-500" />
                            <span>Risk: {tx.riskScore}%</span>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 border border-emerald-150 text-[10px] font-semibold text-emerald-700">
                            <Check className="w-3 h-3 text-emerald-500" />
                            <span>Audit Passed</span>
                          </div>
                        )}
                      </td>

                      {canEdit && (
                        <td className="px-5 py-3.5 text-right">
                          <button
                            onClick={() => onDeleteTransaction(tx.id)}
                            className="text-slate-400 hover:text-rose-600 p-1 rounded hover:bg-rose-50 transition cursor-pointer"
                            title="Delete transaction"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}

                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={canEdit ? 6 : 5} className="text-center py-8 text-slate-400 font-mono text-xs">
                      No matching transaction debit/credit records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
