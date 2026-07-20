export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: string;
  date: string;
  description: string;
  recurring: boolean;
  recurringInterval?: 'monthly' | 'weekly' | 'yearly';
  taxCategory: string;
  currency: string;
  vendor?: string;
  gstRate?: number; // percentage, e.g. 15 or 20
  gstAmount?: number;
  department?: string;
  receiptUrl?: string;
  isFlagged?: boolean; // Fraud/anomaly detection flag
  flagReason?: string;
  riskScore?: number; // Anomaly score from 0 to 100
}

export interface Budget {
  id: string;
  month: string; // e.g. "2026-07"
  department: string; // e.g. "Marketing", "Engineering", "Operations", "Sales"
  allocated: number;
  actual: number;
  category?: string;
  alertsEnabled: boolean;
}

export interface SavingsGoal {
  id: string;
  name: string;
  target: number;
  current: number;
  deadline: string;
}

export interface InvoiceItem {
  id: string;
  description: string;
  qty: number;
  rate: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  clientName: string;
  clientEmail: string;
  amount: number;
  date: string;
  dueDate: string;
  items: InvoiceItem[];
  status: 'paid' | 'unpaid' | 'overdue';
  recurring: boolean;
  recurringInterval?: 'monthly' | 'quarterly';
  qrCodeData?: string; // payment link or code representation
}

export interface ClientProfile {
  id: string;
  name: string;
  email: string;
  companyName: string;
  creditLimit: number;
  outstandingAmount: number;
  contractStatus: 'active' | 'pending' | 'expired';
  paymentHistory: {
    invoiceId: string;
    amount: number;
    date: string;
    status: 'paid' | 'late';
  }[];
}

export interface AuditLog {
  id: string;
  timestamp: string;
  action: string;
  user: string;
  role: UserRole;
  details: string;
  severity: 'low' | 'medium' | 'high';
}

export interface SystemNotification {
  id: string;
  timestamp: string;
  type: 'budget_exceeded' | 'invoice_due' | 'payment_received' | 'fraud_alert' | 'ai_recommendation';
  message: string;
  read: boolean;
  severity: 'info' | 'warning' | 'critical';
}

export type UserRole = 'Super Admin' | 'CFO' | 'Accountant' | 'Finance Manager' | 'Employee' | 'Auditor';

export interface FinancialSummary {
  totalRevenue: number;
  totalExpenses: number;
  cashFlow: number;
  netProfit: number;
  outstandingInvoices: number;
  upcomingPayments: number;
  healthScore: number;
}

export interface FraudAlert {
  id: string;
  transactionId?: string;
  invoiceId?: string;
  type: 'duplicate_invoice' | 'suspicious_transaction' | 'anomaly_detection' | 'risk_scoring';
  message: string;
  riskScore: number;
  timestamp: string;
  resolved: boolean;
}
