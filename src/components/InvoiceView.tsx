import React, { useState } from "react";
import { 
  Plus, 
  FileText, 
  Printer, 
  Check, 
  Clock, 
  AlertTriangle, 
  Mail, 
  QrCode, 
  X, 
  Trash2,
  DollarSign,
  Briefcase
} from "lucide-react";
import { Invoice, InvoiceItem, UserRole } from "../types.js";

interface InvoiceViewProps {
  invoices: Invoice[];
  role: UserRole;
  onAddInvoice: (inv: Partial<Invoice>) => void;
  onUpdateInvoice: (id: string, update: Partial<Invoice>) => void;
}

export default function InvoiceView({
  invoices,
  role,
  onAddInvoice,
  onUpdateInvoice
}: InvoiceViewProps) {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  // New Invoice State
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [dueDate, setDueDate] = useState("2026-08-15");
  const [items, setItems] = useState<InvoiceItem[]>([
    { id: "itm-1", description: "Enterprise SaaS Integration Setup", qty: 1, rate: 3500 }
  ]);
  const [recurring, setRecurring] = useState(false);

  const canEdit = role !== 'Auditor' && role !== 'Employee';

  // Dynamic items manipulation
  const handleAddItemRow = () => {
    setItems(prev => [
      ...prev,
      { id: `itm-${Date.now()}`, description: "", qty: 1, rate: 0 }
    ]);
  };

  const handleRemoveItemRow = (id: string) => {
    if (items.length <= 1) return;
    setItems(prev => prev.filter(it => it.id !== id));
  };

  const handleItemFieldChange = (id: string, field: keyof InvoiceItem, val: any) => {
    setItems(prev => prev.map(it => {
      if (it.id === id) {
        return { ...it, [field]: val };
      }
      return it;
    }));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName) {
      alert("Please provide a client name.");
      return;
    }
    const emptyDesc = items.some(it => !it.description);
    if (emptyDesc) {
      alert("Please specify a description for all line items.");
      return;
    }

    const totalAmount = items.reduce((sum, it) => sum + (Number(it.qty) * Number(it.rate)), 0);

    onAddInvoice({
      clientName,
      clientEmail,
      dueDate,
      items,
      amount: totalAmount,
      recurring,
      recurringInterval: recurring ? "monthly" : undefined,
      status: "unpaid",
      date: new Date().toISOString().split("T")[0]
    });

    // Reset Form
    setClientName("");
    setClientEmail("");
    setItems([{ id: "itm-1", description: "Enterprise SaaS Integration Setup", qty: 1, rate: 3500 }]);
    setRecurring(false);
    setShowCreateForm(false);
  };

  const handleSettlePayment = (inv: Invoice) => {
    onUpdateInvoice(inv.id, { status: "paid" });
    // Also update current active viewer details
    if (selectedInvoice && selectedInvoice.id === inv.id) {
      setSelectedInvoice({ ...selectedInvoice, status: "paid" });
    }
  };

  const handleSendReminder = (inv: Invoice) => {
    alert(`Reminder notification sent successfully to ${inv.clientName} (${inv.clientEmail}) regarding Outstanding balance of ₹${inv.amount.toLocaleString('en-IN')}.`);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div id="invoice-management" className="space-y-6">
      
      {/* Upper header section */}
      <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm flex justify-between items-center">
        <div>
          <h2 className="text-lg font-bold text-slate-950 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-emerald-600" />
            Receivable Invoicing System
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Generate B2B contracts, set recurring monthly retention charges, and audit outstanding client ledger claims.</p>
        </div>
        {canEdit && (
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-600/10 cursor-pointer transition"
          >
            <Plus className="w-4 h-4" />
            Create Invoice
          </button>
        )}
      </div>

      {showCreateForm && (
        <form onSubmit={handleFormSubmit} className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-5">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">Configure B2B Customer Invoice</h3>
            <button type="button" onClick={() => setShowCreateForm(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Client Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Acme Corporation"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Client Email</label>
              <input
                type="email"
                placeholder="e.g. ap@acme.com"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Due Date</label>
              <input
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Line Items Builder */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <h4 className="text-xs font-bold text-slate-700">Line Items & Scope of Works</h4>
              <button
                type="button"
                onClick={handleAddItemRow}
                className="text-[11px] font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Line Item
              </button>
            </div>

            <div className="space-y-2">
              {items.map((it, idx) => (
                <div key={it.id} className="flex gap-2 items-center">
                  <div className="flex-1">
                    <input
                      type="text"
                      required
                      placeholder="Line item description of delivery..."
                      value={it.description}
                      onChange={(e) => handleItemFieldChange(it.id, "description", e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-none"
                    />
                  </div>
                  <div className="w-16">
                    <input
                      type="number"
                      min="1"
                      required
                      placeholder="Qty"
                      value={it.qty}
                      onChange={(e) => handleItemFieldChange(it.id, "qty", Number(e.target.value))}
                      className="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-xs text-center focus:outline-none"
                    />
                  </div>
                  <div className="w-28">
                    <input
                       type="number"
                       required
                       placeholder="Rate (₹)"
                       value={it.rate || ""}
                       onChange={(e) => handleItemFieldChange(it.id, "rate", Number(e.target.value))}
                       className="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-xs text-right focus:outline-none"
                    />
                  </div>
                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveItemRow(it.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-500 rounded hover:bg-slate-50 transition cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
            <input
              type="checkbox"
              id="inv-recurring"
              checked={recurring}
              onChange={(e) => setRecurring(e.target.checked)}
              className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 h-4 w-4"
            />
            <label htmlFor="inv-recurring" className="text-xs font-semibold text-slate-700">Set as monthly recurring retainer billing</label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg cursor-pointer"
            >
              Commit & Dispatch Invoice
            </button>
          </div>
        </form>
      )}

      {/* Grid of Invoices */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {invoices.map((inv) => {
          const isPaid = inv.status === 'paid';
          const isOverdue = inv.status === 'overdue';
          return (
            <div 
              key={inv.id} 
              id={`invoice-card-${inv.id}`}
              className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm space-y-4 hover:shadow-md transition cursor-pointer relative"
              onClick={() => setSelectedInvoice(inv)}
            >
              <div className="flex justify-between items-start">
                <div>
                  <span className="font-mono text-[10px] text-slate-400 font-semibold">{inv.invoiceNumber}</span>
                  <h3 className="font-bold text-slate-900 mt-1">{inv.clientName}</h3>
                </div>

                <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                  isPaid ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 
                  isOverdue ? 'bg-rose-50 text-rose-700 border border-rose-150 animate-pulse' : 
                  'bg-amber-50 text-amber-700 border border-amber-100'
                }`}>
                  {inv.status}
                </span>
              </div>

              <div className="flex justify-between items-baseline border-t border-b border-slate-50 py-3">
                <span className="text-[10px] uppercase font-bold text-slate-400">Total Invoice Amount</span>
                <span className="text-lg font-extrabold text-slate-900">₹{inv.amount.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
              </div>

              <div className="flex justify-between text-[11px] text-slate-500">
                <span>Due Date: <strong>{inv.dueDate}</strong></span>
                {inv.recurring && <span className="text-emerald-600 font-semibold flex items-center gap-0.5">🔄 Monthly Contract</span>}
              </div>

              <div className="flex gap-2 pt-1" onClick={(e) => e.stopPropagation()}>
                {!isPaid && canEdit && (
                  <button
                    onClick={() => handleSettlePayment(inv)}
                    className="flex-1 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded-lg border border-emerald-150 transition cursor-pointer flex items-center justify-center gap-1"
                  >
                    <Check className="w-3 h-3" />
                    Settle Payment
                  </button>
                )}
                {!isPaid && (
                  <button
                    onClick={() => handleSendReminder(inv)}
                    className="py-1.5 px-2 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-lg border border-slate-200 transition cursor-pointer"
                    title="Send manual email reminder"
                  >
                    <Mail className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Invoice Detail / Printable PDF Styled Modal */}
      {selectedInvoice && (
        <div id="invoice-modal" className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-3xl w-full max-w-2xl p-6 md:p-8 space-y-6 shadow-2xl relative max-h-[90vh] overflow-y-auto printable-area">
            
            {/* Modal Controls (Hidden during print) */}
            <div className="flex justify-between items-center border-b border-slate-100 pb-4 no-print">
              <span className="text-xs text-slate-500">Audit Reference: {selectedInvoice.id}</span>
              <div className="flex gap-2">
                {selectedInvoice.status !== 'paid' && canEdit && (
                  <button
                    onClick={() => handleSettlePayment(selectedInvoice)}
                    className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Mark as Settled
                  </button>
                )}
                <button
                  onClick={handlePrint}
                  className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print / Export
                </button>
                <button onClick={() => setSelectedInvoice(null)} className="p-1.5 bg-slate-50 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 cursor-pointer transition">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Printable Area starts */}
            <div className="space-y-6 text-slate-800">
              {/* Invoice Printable Header */}
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    <div className="w-6 h-6 bg-emerald-600 rounded flex items-center justify-center font-bold text-white text-xs">AF</div>
                    <span className="font-extrabold text-slate-900 text-base tracking-tight">AuraFinance</span>
                  </div>
                  <p className="text-[10px] text-slate-400">Level 14, Prestige Trade Tower<br />Palace Road, Bengaluru - 560001<br />support@aurafinance.in</p>
                </div>

                <div className="text-right space-y-1">
                  <h2 className="text-xl font-black uppercase text-slate-900 tracking-tight">Tax Invoice</h2>
                  <p className="text-xs font-semibold text-slate-600">No: <span className="font-mono text-slate-900">{selectedInvoice.invoiceNumber}</span></p>
                  <p className="text-[10px] text-slate-400">Date Issued: {selectedInvoice.date}</p>
                </div>
              </div>

              <hr className="border-slate-100" />

              {/* Bill To Info */}
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="font-bold text-slate-400 uppercase tracking-wide text-[9px] mb-1">Billed To</p>
                  <p className="font-bold text-slate-950 text-sm">{selectedInvoice.clientName}</p>
                  <p className="text-slate-500 mt-0.5">{selectedInvoice.clientEmail}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-slate-400 uppercase tracking-wide text-[9px] mb-1">Payment Schedule</p>
                  <p className="text-slate-700">Due Date: <strong>{selectedInvoice.dueDate}</strong></p>
                  <p className="text-slate-500 mt-0.5">Status: <span className={`font-semibold uppercase ${selectedInvoice.status === 'paid' ? 'text-emerald-600' : 'text-rose-500'}`}>{selectedInvoice.status}</span></p>
                </div>
              </div>

              {/* Items Table */}
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 font-bold text-[9px] uppercase tracking-wider">
                    <th className="py-2">Description of Deliverables</th>
                    <th className="py-2 text-center w-12">Qty</th>
                    <th className="py-2 text-right w-24">Rate</th>
                    <th className="py-2 text-right w-24">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {selectedInvoice.items && selectedInvoice.items.map((item, i) => (
                    <tr key={item.id || i}>
                      <td className="py-3 font-medium text-slate-900">{item.description}</td>
                      <td className="py-3 text-center">{item.qty}</td>
                      <td className="py-3 text-right">₹{item.rate.toLocaleString('en-IN')}</td>
                      <td className="py-3 text-right font-bold text-slate-900">₹{(item.qty * item.rate).toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Calculation Summary & QR Code Section */}
              <div className="flex flex-col sm:flex-row justify-between gap-6 pt-4 border-t border-slate-100 text-xs">
                {/* QR Code Simulation Block */}
                <div className="flex gap-3 items-center p-3 bg-slate-50 border border-slate-150 rounded-2xl w-max">
                  <div className="p-1.5 bg-white border border-slate-200 rounded-lg shadow-xs shrink-0">
                    <QrCode className="w-12 h-12 text-slate-800" />
                  </div>
                  <div>
                    <h5 className="font-bold text-slate-900 text-[10px]">Instant QR Settlement</h5>
                    <p className="text-slate-500 text-[9px] mt-0.5 leading-relaxed max-w-[180px]">Scan with any standard UPI banking app to settle the balance instantly via UPI / NetBanking.</p>
                  </div>
                </div>

                {/* Subtotals */}
                <div className="w-full sm:w-64 space-y-1.5 text-right font-medium">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Subtotal:</span>
                    <span className="text-slate-850">₹{selectedInvoice.amount.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Taxes (inclusive):</span>
                    <span className="text-slate-850">₹0.00</span>
                  </div>
                  <hr className="border-slate-100" />
                  <div className="flex justify-between text-sm font-extrabold">
                    <span className="text-slate-900">Total Balance:</span>
                    <span className="text-slate-950">₹{selectedInvoice.amount.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                  </div>
                </div>
              </div>

              <div className="text-center pt-6 text-[10px] text-slate-400 border-t border-slate-100">
                Thank you for your business. Please make payments before {selectedInvoice.dueDate}.
              </div>
            </div>
            {/* Printable Area ends */}

          </div>
        </div>
      )}

      {/* Hide Modal controls in printable CSS */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .printable-area, .printable-area * {
            visibility: visible;
          }
          .printable-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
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
