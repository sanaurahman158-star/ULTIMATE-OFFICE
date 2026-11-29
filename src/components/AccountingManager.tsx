import React, { useState, useMemo } from 'react';
import { 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownRight, 
  Plus, 
  Search, 
  FileDown, 
  Printer, 
  Trash2, 
  X, 
  Receipt,
  Users,
  CreditCard,
  ShoppingBag,
  DollarSign,
  Briefcase,
  Truck
} from 'lucide-react';
import { Transaction, TransactionType, CustomerBalance, SupplierBalance } from '../types/office';
import { exportAccountingPnlPdf, exportInvoicePdf } from '../utils/pdfExport';
import { Language, translations } from '../utils/translations';
import { AppLogo } from './AppLogo';

interface AccountingManagerProps {
  transactions: Transaction[];
  onUpdateTransactions: (updated: Transaction[]) => void;
  currency: string;
  businessName: string;
  companyName?: string;
  logoUrl?: string;
  taxRate: number;
  language: Language;
}

export const AccountingManager: React.FC<AccountingManagerProps> = ({
  transactions,
  onUpdateTransactions,
  currency,
  businessName,
  companyName,
  logoUrl,
  taxRate,
  language,
}) => {
  const t = translations[language];
  const [activeTab, setActiveTab] = useState<'ledger' | 'customers' | 'suppliers'>('ledger');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense' | 'sale' | 'purchase'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Transaction Modal State
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [txType, setTxType] = useState<TransactionType>('sale');
  const [txAmount, setTxAmount] = useState<number>(1000);
  const [txPaidAmount, setTxPaidAmount] = useState<number>(1000);
  const [txCustomerOrVendor, setTxCustomerOrVendor] = useState<string>('');
  const [txCategory, setTxCategory] = useState<string>('Client Retainer');
  const [txDesc, setTxDesc] = useState<string>('');
  const [txRef, setTxRef] = useState<string>('');
  const [txMethod, setTxMethod] = useState<string>('Bank Wire');
  const [txDate, setTxDate] = useState<string>(() => new Date().toISOString().slice(0, 10));

  // Customer Payment Modal
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [payingCustomer, setPayingCustomer] = useState<string>('');
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<string>('Bank Wire');
  const [paymentRef, setPaymentRef] = useState<string>('');

  // Supplier Payment Modal
  const [supplierPaymentModalOpen, setSupplierPaymentModalOpen] = useState(false);
  const [payingSupplier, setPayingSupplier] = useState<string>('');
  const [supplierPaymentAmount, setSupplierPaymentAmount] = useState<number>(0);
  const [supplierPaymentMethod, setSupplierPaymentMethod] = useState<string>('Bank Wire');
  const [supplierPaymentRef, setSupplierPaymentRef] = useState<string>('');

  // Invoice Modal State
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [invoiceClientName, setInvoiceClientName] = useState('Al-Hasan Trading LLC');
  const [invoiceClientEmail, setInvoiceClientEmail] = useState('hasan@example.com');
  const [invoiceNum, setInvoiceNum] = useState(`INV-2026-0${Math.floor(Math.random() * 80 + 10)}`);
  const [invoiceDate, setInvoiceDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [invoiceDueDate, setInvoiceDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().slice(0, 10);
  });
  const [invoiceItems, setInvoiceItems] = useState([
    { description: 'Enterprise Architecture & Cloud Advisory', qty: 1, rate: 8500 },
    { description: 'Quarterly Dedicated SLA Priority Support', qty: 1, rate: 3200 },
  ]);
  const [recordAsSaleTransaction, setRecordAsSaleTransaction] = useState(true);

  const currencySymbols: Record<string, string> = {
    USD: '$',
    PKR: '₨ ',
    EUR: '€',
    GBP: '£',
    AED: 'AED ',
    SAR: 'SAR ',
  };
  const sym = currencySymbols[currency] || '$';

  // Automated Financial Metrics
  const incomeAndSales = transactions.filter(t => t.type === 'income' || t.type === 'sale');
  const expenseAndPurchases = transactions.filter(t => t.type === 'expense' || t.type === 'purchase');

  const totalInflows = incomeAndSales.reduce((sum, t) => sum + Number(t.amount || 0), 0);
  const totalOutflows = expenseAndPurchases.reduce((sum, t) => sum + Number(t.amount || 0), 0);
  const netProfit = totalInflows - totalOutflows;
  const margin = totalInflows > 0 ? ((netProfit / totalInflows) * 100).toFixed(1) : '0';

  // Customer Balances Calculation
  const customerBalances: CustomerBalance[] = useMemo(() => {
    const map: Record<string, { totalSales: number; totalPaid: number; lastDate: string }> = {};

    transactions.forEach(tx => {
      if (tx.type === 'sale' && tx.customerOrVendor?.trim()) {
        const cName = tx.customerOrVendor.trim();
        if (!map[cName]) {
          map[cName] = { totalSales: 0, totalPaid: 0, lastDate: tx.date };
        }
        map[cName].totalSales += Number(tx.amount || 0);
        map[cName].totalPaid += Number(tx.paidAmount !== undefined ? tx.paidAmount : tx.amount);
        if (new Date(tx.date) > new Date(map[cName].lastDate)) {
          map[cName].lastDate = tx.date;
        }
      } else if (tx.type === 'income' && tx.customerOrVendor?.trim()) {
        const cName = tx.customerOrVendor.trim();
        if (map[cName]) {
          map[cName].totalPaid += Number(tx.amount || 0);
        }
      }
    });

    return Object.entries(map).map(([customerName, data]) => ({
      customerName,
      totalSales: data.totalSales,
      totalPaid: data.totalPaid,
      balanceDue: Math.max(0, data.totalSales - data.totalPaid),
      lastTransactionDate: data.lastDate,
    })).sort((a, b) => b.balanceDue - a.balanceDue);
  }, [transactions]);

  const totalAccountsReceivable = customerBalances.reduce((sum, c) => sum + c.balanceDue, 0);

  // Supplier Balances & Payables Calculation
  const supplierBalances: SupplierBalance[] = useMemo(() => {
    const map: Record<string, { totalPurchases: number; totalPaid: number; lastDate: string }> = {};

    transactions.forEach(tx => {
      if (tx.type === 'purchase' && tx.customerOrVendor?.trim()) {
        const vName = tx.customerOrVendor.trim();
        if (!map[vName]) {
          map[vName] = { totalPurchases: 0, totalPaid: 0, lastDate: tx.date };
        }
        map[vName].totalPurchases += Number(tx.amount || 0);
        map[vName].totalPaid += Number(tx.paidAmount !== undefined ? tx.paidAmount : tx.amount);
        if (new Date(tx.date) > new Date(map[vName].lastDate)) {
          map[vName].lastDate = tx.date;
        }
      } else if (tx.type === 'expense' && tx.customerOrVendor?.trim()) {
        const vName = tx.customerOrVendor.trim();
        if (map[vName]) {
          map[vName].totalPaid += Number(tx.amount || 0);
        }
      }
    });

    return Object.entries(map).map(([supplierName, data]) => ({
      supplierName,
      totalPurchases: data.totalPurchases,
      totalPaid: data.totalPaid,
      balancePayable: Math.max(0, data.totalPurchases - data.totalPaid),
      lastTransactionDate: data.lastDate,
    })).sort((a, b) => b.balancePayable - a.balancePayable);
  }, [transactions]);

  const totalAccountsPayable = supplierBalances.reduce((sum, s) => sum + s.balancePayable, 0);

  // Filtered transactions list
  const filteredTransactions = transactions.filter(tx => {
    if (filterType !== 'all' && tx.type !== filterType) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      tx.description.toLowerCase().includes(q) ||
      tx.category.toLowerCase().includes(q) ||
      tx.reference.toLowerCase().includes(q) ||
      (tx.customerOrVendor && tx.customerOrVendor.toLowerCase().includes(q)) ||
      tx.paymentMethod.toLowerCase().includes(q)
    );
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // Save Transaction
  const handleSaveTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!txAmount || !txDesc.trim()) return;

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      date: txDate,
      type: txType,
      category: txCategory,
      amount: Number(txAmount),
      paidAmount: (txType === 'sale' || txType === 'purchase') ? Number(txPaidAmount) : Number(txAmount),
      customerOrVendor: (txType === 'sale' || txType === 'purchase') ? txCustomerOrVendor : undefined,
      description: txDesc,
      reference: txRef || `${txType.toUpperCase()}-${Math.floor(Math.random() * 9000 + 1000)}`,
      paymentMethod: txMethod,
      status: 'completed',
      isDemo: false,
    };

    onUpdateTransactions([newTx, ...transactions]);
    setTxModalOpen(false);
    setTxDesc('');
    setTxRef('');
    setTxCustomerOrVendor('');
  };

  // Record Customer Payment against outstanding balance
  const handleRecordCustomerPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingCustomer || paymentAmount <= 0) return;

    const paymentTx: Transaction = {
      id: `tx-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      type: 'income',
      category: 'Customer Payment',
      categoryUrdu: 'گاہک کی ادائیگی',
      amount: Number(paymentAmount),
      paidAmount: Number(paymentAmount),
      customerOrVendor: payingCustomer,
      description: `Payment received from ${payingCustomer}`,
      reference: paymentRef || `REC-${Math.floor(Math.random() * 9000 + 1000)}`,
      paymentMethod,
      status: 'completed',
      isDemo: false,
    };

    onUpdateTransactions([paymentTx, ...transactions]);
    setPaymentModalOpen(false);
    setPayingCustomer('');
    setPaymentAmount(0);
    setPaymentRef('');
  };

  // Record Supplier Payment against outstanding payable
  const handleRecordSupplierPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingSupplier || supplierPaymentAmount <= 0) return;

    const paymentTx: Transaction = {
      id: `tx-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      type: 'expense',
      category: 'Supplier Payment',
      categoryUrdu: 'سپلائر کی ادائیگی',
      amount: Number(supplierPaymentAmount),
      paidAmount: Number(supplierPaymentAmount),
      customerOrVendor: payingSupplier,
      description: `Payment disbursed to ${payingSupplier}`,
      reference: supplierPaymentRef || `PAY-${Math.floor(Math.random() * 9000 + 1000)}`,
      paymentMethod: supplierPaymentMethod,
      status: 'completed',
      isDemo: false,
    };

    onUpdateTransactions([paymentTx, ...transactions]);
    setSupplierPaymentModalOpen(false);
    setPayingSupplier('');
    setSupplierPaymentAmount(0);
    setSupplierPaymentRef('');
  };

  const handleDeleteTransaction = (id: string) => {
    if (!window.confirm('Delete this transaction from the ledger?')) return;
    onUpdateTransactions(transactions.filter(t => t.id !== id));
  };

  // Export CSV of transactions
  const handleExportCsv = () => {
    const headers = ['ID', 'Date', 'Type', 'Category', 'Customer/Vendor', 'Description', 'Reference', 'Payment Method', 'Amount', 'Paid Amount', 'Status'];
    const rows = filteredTransactions.map(tx => [
      tx.id,
      tx.date,
      tx.type,
      `"${tx.category}"`,
      `"${tx.customerOrVendor || ''}"`,
      `"${tx.description.replace(/"/g, '""')}"`,
      `"${tx.reference}"`,
      `"${tx.paymentMethod}"`,
      tx.amount,
      tx.paidAmount ?? tx.amount,
      tx.status,
    ].join(',')).join('\n');

    const csv = `${headers.join(',')}\n${rows}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Ledger_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Invoice calculations
  const invoiceSubtotal = invoiceItems.reduce((acc, it) => acc + it.qty * it.rate, 0);
  const invoiceTax = (invoiceSubtotal * taxRate) / 100;
  const invoiceGrandTotal = invoiceSubtotal + invoiceTax;

  const handleCreateAndDownloadInvoice = () => {
    exportInvoicePdf({
      invoiceNum,
      clientName: invoiceClientName,
      clientEmail: invoiceClientEmail,
      date: invoiceDate,
      dueDate: invoiceDueDate,
      businessName,
      currency,
      taxRate,
      items: invoiceItems,
    });

    if (recordAsSaleTransaction) {
      const saleTx: Transaction = {
        id: `tx-${Date.now()}`,
        date: invoiceDate,
        type: 'sale',
        category: 'Client Invoice',
        categoryUrdu: 'تجارتی انوائس',
        amount: invoiceGrandTotal,
        paidAmount: 0, // Unpaid invoice initially, records as accounts receivable!
        customerOrVendor: invoiceClientName,
        description: `Invoice ${invoiceNum} billed to ${invoiceClientName}`,
        reference: invoiceNum,
        paymentMethod: 'Bank Wire',
        status: 'pending',
        isDemo: false,
      };
      onUpdateTransactions([saleTx, ...transactions]);
    }

    setInvoiceModalOpen(false);
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Financial KPIs Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Total Inflows (Income & Sales) */}
        <div className="uo-card uo-card-interactive p-5">
          <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
            <span>{t.operatingIncome}</span>
            <ArrowUpRight className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono-tabular text-white">
            {sym}{totalInflows.toLocaleString()}
          </div>
          <div className="text-xs text-zinc-500 mt-2">
            {incomeAndSales.length} total revenue entries
          </div>
        </div>

        {/* Total Outflows (Expenses & Purchases) */}
        <div className="uo-card uo-card-interactive p-5">
          <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
            <span>{t.operatingExpenses}</span>
            <ArrowDownRight className="w-4 h-4 text-red-400" />
          </div>
          <div className="text-2xl font-bold font-mono-tabular text-white">
            {sym}{totalOutflows.toLocaleString()}
          </div>
          <div className="text-xs text-zinc-500 mt-2">
            {expenseAndPurchases.length} total cost entries
          </div>
        </div>

        {/* Net Operating Profit */}
        <div className="uo-card uo-card-interactive p-5">
          <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
            <span>{t.netOperatingIncome}</span>
            <TrendingUp className="w-4 h-4 text-red-400" />
          </div>
          <div className={`text-2xl font-bold font-mono-tabular ${netProfit >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            {sym}{netProfit.toLocaleString()}
          </div>
          <div className="flex items-center gap-1 text-xs text-zinc-400 mt-2">
            <span>Margin:</span>
            <span className="font-semibold text-white font-mono-tabular">{margin}%</span>
          </div>
        </div>

        {/* Accounts Receivable (Customer Balances) */}
        <div className="uo-card uo-card-interactive p-5">
          <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
            <span>{t.totalReceivables}</span>
            <Users className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono-tabular text-amber-400">
            {sym}{totalAccountsReceivable.toLocaleString()}
          </div>
          <div className="text-xs text-zinc-500 mt-2">
            Across {customerBalances.filter(c => c.balanceDue > 0).length} customer accounts
          </div>
        </div>

        {/* Accounts Payable (Supplier Balances) */}
        <div className="uo-card uo-card-interactive p-5">
          <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
            <span>{t.totalPayables}</span>
            <Truck className="w-4 h-4 text-red-400" />
          </div>
          <div className="text-2xl font-bold font-mono-tabular text-red-400">
            {sym}{totalAccountsPayable.toLocaleString()}
          </div>
          <div className="text-xs text-zinc-500 mt-2">
            Across {supplierBalances.filter(s => s.balancePayable > 0).length} supplier accounts
          </div>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <div className="uo-card p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          {/* Sub Navigation */}
          <div className="flex items-center gap-1 p-1 bg-[#09090d] border border-white/[0.08] rounded-xl">
            <button
              onClick={() => setActiveTab('ledger')}
              className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                activeTab === 'ledger' ? 'bg-red-600/20 text-white border border-red-500/40' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <CreditCard className="w-3.5 h-3.5 text-red-400" />
              <span>{t.ledger}</span>
              <span className="font-mono text-[10px] opacity-75">({transactions.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('customers')}
              className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                activeTab === 'customers' ? 'bg-red-600/20 text-white border border-red-500/40' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Users className="w-3.5 h-3.5 text-amber-400" />
              <span>{t.customerBalances}</span>
              <span className="font-mono text-[10px] opacity-75">({customerBalances.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('suppliers')}
              className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                activeTab === 'suppliers' ? 'bg-red-600/20 text-white border border-red-500/40' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Truck className="w-3.5 h-3.5 text-red-400" />
              <span>{t.supplierBalances}</span>
              <span className="font-mono text-[10px] opacity-75">({supplierBalances.length})</span>
            </button>
          </div>

          {/* Quick Record Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                setTxType('sale');
                setTxCategory('Product Sales');
                setTxModalOpen(true);
              }}
              className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-sky-300 bg-sky-950/40 hover:bg-sky-900/50 rounded-lg border border-sky-500/30 transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.addSale}</span>
            </button>

            <button
              onClick={() => {
                setTxType('purchase');
                setTxCategory('Inventory / Materials');
                setTxModalOpen(true);
              }}
              className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-red-300 bg-red-950/40 hover:bg-red-900/50 rounded-lg border border-red-500/30 transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.addPurchase}</span>
            </button>

            <button
              onClick={() => {
                setTxType('income');
                setTxCategory('Other Income');
                setTxModalOpen(true);
              }}
              className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-emerald-300 bg-emerald-950/40 hover:bg-emerald-900/50 rounded-lg border border-emerald-500/30 transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.addIncome}</span>
            </button>

            <button
              onClick={() => {
                setTxType('expense');
                setTxCategory('Operational Expense');
                setTxModalOpen(true);
              }}
              className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-zinc-200 bg-white/[0.04] hover:bg-white/[0.08] rounded-lg border border-white/[0.1] transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.addExpense}</span>
            </button>

            <button
              onClick={() => setInvoiceModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-500 rounded-lg uo-neon-glow transition-all whitespace-nowrap"
            >
              <Receipt className="w-3.5 h-3.5" />
              <span>{t.generateInvoice}</span>
            </button>

            <button
              onClick={() => exportAccountingPnlPdf(transactions, businessName, currency)}
              className="p-1.5 text-zinc-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] rounded-lg border border-white/[0.08] transition-colors"
              title="Download P&L Report PDF"
            >
              <FileDown className="w-4 h-4" />
            </button>
          </div>

        </div>

        {/* Search & Ledger Filters */}
        {activeTab === 'ledger' && (
          <div className="mt-4 pt-4 border-t border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
              <button
                onClick={() => setFilterType('all')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                  filterType === 'all' ? 'bg-red-600 text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {t.all}
              </button>
              <button
                onClick={() => setFilterType('sale')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                  filterType === 'sale' ? 'bg-sky-600 text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {t.sale}
              </button>
              <button
                onClick={() => setFilterType('purchase')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                  filterType === 'purchase' ? 'bg-red-600 text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {t.purchase}
              </button>
              <button
                onClick={() => setFilterType('income')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                  filterType === 'income' ? 'bg-emerald-600 text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {t.income}
              </button>
              <button
                onClick={() => setFilterType('expense')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                  filterType === 'expense' ? 'bg-zinc-700 text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {t.expense}
              </button>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.search}
                className="w-full pl-8 pr-3 py-1.5 text-xs text-white bg-[#09090d] border border-white/[0.1] rounded-lg focus:border-red-500 focus:outline-hidden"
              />
            </div>
          </div>
        )}
      </div>

      {/* Tab 1: Ledger Table */}
      {activeTab === 'ledger' && (
        <div className="uo-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#09090d] border-b border-white/[0.08] text-zinc-400 font-semibold select-none">
                  <th className="px-4 py-3">{t.date}</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">{t.category}</th>
                  <th className="px-4 py-3">Customer / Vendor</th>
                  <th className="px-4 py-3">{t.description}</th>
                  <th className="px-4 py-3">{t.reference}</th>
                  <th className="px-4 py-3 text-right">{t.amount}</th>
                  <th className="px-4 py-3 text-right">Balance Due</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {filteredTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="p-8 text-center text-zinc-500">
                      No records logged matching criteria. Use the buttons above to log your first transaction.
                    </td>
                  </tr>
                ) : (
                  filteredTransactions.map((tx) => {
                    const due = (tx.type === 'sale' || tx.type === 'purchase') && tx.paidAmount !== undefined
                      ? Math.max(0, tx.amount - tx.paidAmount)
                      : 0;

                    const isPositive = tx.type === 'income' || tx.type === 'sale';

                    return (
                      <tr key={tx.id} className="hover:bg-white/[0.03] transition-colors group">
                        <td className="px-4 py-3 font-mono text-zinc-400 whitespace-nowrap">
                          {tx.date}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm border ${
                            tx.type === 'sale' 
                              ? 'bg-sky-950/50 text-sky-300 border-sky-500/30'
                              : tx.type === 'purchase'
                              ? 'bg-red-950/50 text-red-300 border-red-500/30'
                              : tx.type === 'income'
                              ? 'bg-emerald-950/50 text-emerald-300 border-emerald-500/30'
                              : 'bg-white/[0.05] text-zinc-300 border-white/[0.1]'
                          }`}>
                            {tx.type}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-medium text-zinc-300 whitespace-nowrap">
                          {language === 'ur' && tx.categoryUrdu ? tx.categoryUrdu : tx.category}
                        </td>
                        <td className="px-4 py-3 text-zinc-200 font-medium whitespace-nowrap">
                          {tx.customerOrVendor || '—'}
                        </td>
                        <td className="px-4 py-3 text-white font-medium">
                          {tx.description}
                          {tx.isDemo && (
                            <span className="ml-2 text-[10px] text-amber-400 bg-amber-950/50 border border-amber-500/30 px-1 py-0.2 rounded-xs font-mono">Demo</span>
                          )}
                        </td>
                        <td className="px-4 py-3 font-mono text-zinc-400 whitespace-nowrap">
                          {tx.reference}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <span className={`font-mono-tabular font-bold ${
                            isPositive ? 'text-emerald-400' : 'text-white'
                          }`}>
                            {isPositive ? '+' : '-'}{sym}{tx.amount.toLocaleString()}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          {due > 0 ? (
                            <span className="font-mono-tabular font-bold text-amber-400">
                              {sym}{due.toLocaleString()}
                            </span>
                          ) : (
                            <span className="text-zinc-500 font-mono text-[11px]">Paid</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <button
                            onClick={() => handleDeleteTransaction(tx.id)}
                            className="opacity-75 hover:opacity-100 text-zinc-500 hover:text-red-400 p-1"
                            title={t.delete}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Customer Accounts & Balances */}
      {activeTab === 'customers' && (
        <div className="uo-card overflow-hidden">
          <div className="px-6 py-4 border-b border-white/[0.08] flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">{t.customerBalances}</h3>
              <p className="text-xs text-zinc-400">Live ledger of client billings, payments, and receivables</p>
            </div>
            <div className="text-xs text-zinc-400">
              Total Receivable: <strong className="font-mono text-amber-400 text-sm">{sym}{totalAccountsReceivable.toLocaleString()}</strong>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#09090d] border-b border-white/[0.08] text-zinc-400 font-semibold select-none">
                  <th className="px-6 py-3">{t.customerName}</th>
                  <th className="px-6 py-3 text-right">Total Invoiced</th>
                  <th className="px-6 py-3 text-right">{t.paidAmount}</th>
                  <th className="px-6 py-3 text-right">{t.balanceDue}</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {customerBalances.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-zinc-500">
                      No customer sales records logged yet. Use "+ Record Sale" to create an invoice or sales entry.
                    </td>
                  </tr>
                ) : (
                  customerBalances.map((cust) => (
                    <tr key={cust.customerName} className="hover:bg-white/[0.03] transition-colors">
                      <td className="px-6 py-3.5 font-bold text-white whitespace-nowrap">
                        {cust.customerName}
                      </td>
                      <td className="px-6 py-3.5 text-right font-mono-tabular text-zinc-300 whitespace-nowrap">
                        {sym}{cust.totalSales.toLocaleString()}
                      </td>
                      <td className="px-6 py-3.5 text-right font-mono-tabular text-emerald-400 whitespace-nowrap">
                        {sym}{cust.totalPaid.toLocaleString()}
                      </td>
                      <td className="px-6 py-3.5 text-right font-mono-tabular font-bold whitespace-nowrap">
                        <span className={cust.balanceDue > 0 ? 'text-amber-400' : 'text-zinc-500'}>
                          {sym}{cust.balanceDue.toLocaleString()}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 whitespace-nowrap">
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-sm border ${
                          cust.balanceDue === 0
                            ? 'bg-emerald-950/50 text-emerald-300 border-emerald-500/30'
                            : 'bg-amber-950/50 text-amber-300 border-amber-500/30'
                        }`}>
                          {cust.balanceDue === 0 ? 'Settled' : 'Balance Outstanding'}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-right whitespace-nowrap">
                        {cust.balanceDue > 0 ? (
                          <button
                            onClick={() => {
                              setPayingCustomer(cust.customerName);
                              setPaymentAmount(cust.balanceDue);
                              setPaymentModalOpen(true);
                            }}
                            className="px-3 py-1 bg-sky-950/50 hover:bg-sky-900/60 text-sky-300 border border-sky-500/30 font-semibold rounded-md transition-colors"
                          >
                            Receive Payment
                          </button>
                        ) : (
                          <span className="text-zinc-500 font-mono text-[11px]">Up to date</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Supplier Accounts & Balances */}
      {activeTab === 'suppliers' && (
        <div className="uo-card overflow-hidden">
          <div className="px-6 py-4 border-b border-white/[0.08] flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">{t.supplierBalances}</h3>
              <p className="text-xs text-zinc-400">Live ledger of vendor purchases, disbursements, and accounts payable</p>
            </div>
            <div className="text-xs text-zinc-400">
              Total Payable: <strong className="font-mono text-red-400 text-sm">{sym}{totalAccountsPayable.toLocaleString()}</strong>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#09090d] border-b border-white/[0.08] text-zinc-400 font-semibold select-none">
                  <th className="px-6 py-3">{t.vendorName}</th>
                  <th className="px-6 py-3 text-right">Total Purchases</th>
                  <th className="px-6 py-3 text-right">{t.paidAmount}</th>
                  <th className="px-6 py-3 text-right">{t.balanceDue}</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {supplierBalances.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-zinc-500">
                      No vendor purchase records logged yet. Use "+ Record Purchase" to record bills or expenses.
                    </td>
                  </tr>
                ) : (
                  supplierBalances.map((supp) => (
                    <tr key={supp.supplierName} className="hover:bg-white/[0.03] transition-colors">
                      <td className="px-6 py-3.5 font-bold text-white whitespace-nowrap">
                        {supp.supplierName}
                      </td>
                      <td className="px-6 py-3.5 text-right font-mono-tabular text-zinc-300 whitespace-nowrap">
                        {sym}{supp.totalPurchases.toLocaleString()}
                      </td>
                      <td className="px-6 py-3.5 text-right font-mono-tabular text-emerald-400 whitespace-nowrap">
                        {sym}{supp.totalPaid.toLocaleString()}
                      </td>
                      <td className="px-6 py-3.5 text-right font-mono-tabular font-bold whitespace-nowrap">
                        <span className={supp.balancePayable > 0 ? 'text-red-400' : 'text-zinc-500'}>
                          {sym}{supp.balancePayable.toLocaleString()}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 whitespace-nowrap">
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-sm border ${
                          supp.balancePayable === 0
                            ? 'bg-emerald-950/50 text-emerald-300 border-emerald-500/30'
                            : 'bg-red-950/50 text-red-300 border-red-500/30'
                        }`}>
                          {supp.balancePayable === 0 ? 'Settled' : 'Balance Payable'}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-right whitespace-nowrap">
                        {supp.balancePayable > 0 ? (
                          <button
                            onClick={() => {
                              setPayingSupplier(supp.supplierName);
                              setSupplierPaymentAmount(supp.balancePayable);
                              setSupplierPaymentModalOpen(true);
                            }}
                            className="px-3 py-1 bg-red-950/60 hover:bg-red-900/70 text-red-300 border border-red-500/30 font-semibold rounded-md transition-colors"
                          >
                            Pay Supplier
                          </button>
                        ) : (
                          <span className="text-zinc-500 font-mono text-[11px]">Paid Up</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Record Transaction Modal */}
      {txModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bg-[#111117] rounded-2xl shadow-2xl border border-white/[0.12] w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.08]">
              <h3 className="text-base font-bold text-white">
                {txType === 'sale' ? t.addSale : txType === 'purchase' ? t.addPurchase : txType === 'income' ? t.addIncome : t.addExpense}
              </h3>
              <button onClick={() => setTxModalOpen(false)} className="text-zinc-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTransaction} className="p-6 space-y-4">
              {/* Type Switcher */}
              <div className="grid grid-cols-4 gap-1 p-1 bg-[#09090d] border border-white/[0.08] rounded-lg text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    setTxType('sale');
                    setTxCategory('Product Sales');
                  }}
                  className={`py-1.5 rounded-md transition-colors ${
                    txType === 'sale' ? 'bg-sky-600 text-white' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Sale
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTxType('purchase');
                    setTxCategory('Inventory / Materials');
                  }}
                  className={`py-1.5 rounded-md transition-colors ${
                    txType === 'purchase' ? 'bg-red-600 text-white' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Purchase
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTxType('income');
                    setTxCategory('Client Retainer');
                  }}
                  className={`py-1.5 rounded-md transition-colors ${
                    txType === 'income' ? 'bg-emerald-600 text-white' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Income
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTxType('expense');
                    setTxCategory('Operational Expense');
                  }}
                  className={`py-1.5 rounded-md transition-colors ${
                    txType === 'expense' ? 'bg-zinc-700 text-white' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Expense
                </button>
              </div>

              {/* Customer or Vendor Name */}
              {(txType === 'sale' || txType === 'purchase') && (
                <div>
                  <label className="text-xs font-semibold text-zinc-300 block mb-1">
                    {txType === 'sale' ? t.customerName : t.vendorName} *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={txType === 'sale' ? 'e.g. Crescent Media Ltd' : 'e.g. Office Hardware Depot'}
                    value={txCustomerOrVendor}
                    onChange={(e) => setTxCustomerOrVendor(e.target.value)}
                    className="w-full px-3 py-2 text-xs text-white bg-[#09090d] border border-white/[0.12] rounded-lg focus:border-red-500 focus:outline-hidden"
                  />
                </div>
              )}

              {/* Total Amount & Paid Amount */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-zinc-300 block mb-1">
                    {t.amount} ({currency}) *
                  </label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={txAmount}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setTxAmount(v);
                      if (txType !== 'sale' && txType !== 'purchase') {
                        setTxPaidAmount(v);
                      }
                    }}
                    className="w-full px-3 py-2 text-sm font-mono-tabular text-white bg-[#09090d] border border-white/[0.12] rounded-lg focus:border-red-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-zinc-300 block mb-1">
                    {t.paidAmount} ({currency})
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={txPaidAmount}
                    onChange={(e) => setTxPaidAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-mono-tabular text-white bg-[#09090d] border border-white/[0.12] rounded-lg focus:border-red-500 focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">
                  {t.category} *
                </label>
                <input
                  type="text"
                  required
                  value={txCategory}
                  onChange={(e) => setTxCategory(e.target.value)}
                  className="w-full px-3 py-2 text-xs text-white border border-white/[0.12] rounded-lg bg-[#09090d] focus:border-red-500 focus:outline-hidden"
                />
              </div>

              {/* Description */}
              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">
                  {t.description} *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Q1 Service Delivery Contract"
                  value={txDesc}
                  onChange={(e) => setTxDesc(e.target.value)}
                  className="w-full px-3 py-2 text-xs text-white bg-[#09090d] border border-white/[0.12] rounded-lg focus:border-red-500 focus:outline-hidden"
                />
              </div>

              {/* Date & Reference */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-zinc-300 block mb-1">
                    {t.date}
                  </label>
                  <input
                    type="date"
                    value={txDate}
                    onChange={(e) => setTxDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs text-white bg-[#09090d] border border-white/[0.12] rounded-lg focus:border-red-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-zinc-300 block mb-1">
                    {t.reference}
                  </label>
                  <input
                    type="text"
                    placeholder="INV-9901"
                    value={txRef}
                    onChange={(e) => setTxRef(e.target.value)}
                    className="w-full px-3 py-2 text-xs text-white bg-[#09090d] border border-white/[0.12] rounded-lg focus:border-red-500 focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Payment Method */}
              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">
                  {t.method}
                </label>
                <select
                  value={txMethod}
                  onChange={(e) => setTxMethod(e.target.value)}
                  className="w-full px-3 py-2 text-xs text-white border border-white/[0.12] rounded-lg bg-[#09090d] focus:border-red-500 focus:outline-hidden"
                >
                  <option value="Bank Wire">Bank Wire / Electronic Transfer</option>
                  <option value="Cash">Cash Voucher</option>
                  <option value="Corporate Card">Corporate Card</option>
                  <option value="Direct Deposit">Direct Deposit</option>
                  <option value="Check">Check</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setTxModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white hover:bg-white/[0.06] rounded-lg"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-500 rounded-lg uo-neon-glow"
                >
                  {t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Record Customer Payment Modal */}
      {paymentModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bg-[#111117] rounded-2xl shadow-2xl border border-white/[0.12] w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.08]">
              <h3 className="text-base font-bold text-white">Record Customer Payment</h3>
              <button onClick={() => setPaymentModalOpen(false)} className="text-zinc-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRecordCustomerPayment} className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">Customer Name</label>
                <input
                  type="text"
                  readOnly
                  value={payingCustomer}
                  className="w-full px-3 py-2 text-xs bg-[#09090d] border border-white/[0.08] rounded-lg font-bold text-white"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">Payment Amount ({currency}) *</label>
                <input
                  type="number"
                  step="any"
                  required
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono-tabular text-white bg-[#09090d] border border-white/[0.12] rounded-lg focus:border-red-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-3 py-2 text-xs text-white border border-white/[0.12] rounded-lg bg-[#09090d]"
                >
                  <option value="Bank Wire">Bank Wire</option>
                  <option value="Cash">Cash</option>
                  <option value="Check">Check</option>
                  <option value="Online Transfer">Online Transfer</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">Receipt / Reference #</label>
                <input
                  type="text"
                  placeholder="REC-001"
                  value={paymentRef}
                  onChange={(e) => setPaymentRef(e.target.value)}
                  className="w-full px-3 py-2 text-xs text-white bg-[#09090d] border border-white/[0.12] rounded-lg"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setPaymentModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white hover:bg-white/[0.06] rounded-lg"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-500 rounded-lg uo-neon-glow"
                >
                  Record Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Record Supplier Payment Modal */}
      {supplierPaymentModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bg-[#111117] rounded-2xl shadow-2xl border border-white/[0.12] w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.08]">
              <h3 className="text-base font-bold text-white">Record Vendor Disbursement</h3>
              <button onClick={() => setSupplierPaymentModalOpen(false)} className="text-zinc-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRecordSupplierPayment} className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">Supplier / Vendor Name</label>
                <input
                  type="text"
                  readOnly
                  value={payingSupplier}
                  className="w-full px-3 py-2 text-xs bg-[#09090d] border border-white/[0.08] rounded-lg font-bold text-white"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">Disbursement Amount ({currency}) *</label>
                <input
                  type="number"
                  step="any"
                  required
                  value={supplierPaymentAmount}
                  onChange={(e) => setSupplierPaymentAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono-tabular text-white bg-[#09090d] border border-white/[0.12] rounded-lg focus:border-red-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">Payment Method</label>
                <select
                  value={supplierPaymentMethod}
                  onChange={(e) => setSupplierPaymentMethod(e.target.value)}
                  className="w-full px-3 py-2 text-xs text-white border border-white/[0.12] rounded-lg bg-[#09090d] focus:border-red-500 focus:outline-hidden"
                >
                  <option value="Bank Wire">Bank Wire Transfer</option>
                  <option value="Corporate Card">Corporate Card</option>
                  <option value="Cash">Cash Disbursement</option>
                  <option value="Check">Business Check</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">Reference / Voucher #</label>
                <input
                  type="text"
                  placeholder="e.g. VOUCH-8821"
                  value={supplierPaymentRef}
                  onChange={(e) => setSupplierPaymentRef(e.target.value)}
                  className="w-full px-3 py-2 text-xs text-white bg-[#09090d] border border-white/[0.12] rounded-lg focus:border-red-500 focus:outline-hidden"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setSupplierPaymentModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white hover:bg-white/[0.06] rounded-lg"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-500 rounded-lg uo-neon-glow"
                >
                  Record Disbursement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Invoice Generator Modal */}
      {invoiceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bg-[#111117] rounded-2xl shadow-2xl border border-white/[0.12] w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.08] sticky top-0 bg-[#111117] z-10">
              <div className="flex items-center gap-3">
                <AppLogo
                  size="sm"
                  logoUrl={logoUrl}
                  companyName={companyName || businessName}
                />
                <div>
                  <h3 className="text-base font-bold text-white leading-tight">{t.invoiceTitle}</h3>
                  <span className="text-[10px] text-red-400 font-bold tracking-wide uppercase">
                    {companyName || businessName || 'MS TECHNOLOGIES'}
                  </span>
                </div>
              </div>
              <button onClick={() => setInvoiceModalOpen(false)} className="text-zinc-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Client & Date details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-zinc-300 block mb-1">
                    {t.billedTo} *
                  </label>
                  <input
                    type="text"
                    value={invoiceClientName}
                    onChange={(e) => setInvoiceClientName(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs text-white bg-[#09090d] border border-white/[0.12] rounded-lg focus:border-red-500 focus:outline-hidden"
                  />
                  <input
                    type="email"
                    value={invoiceClientEmail}
                    onChange={(e) => setInvoiceClientEmail(e.target.value)}
                    placeholder="client@company.com"
                    className="w-full px-3 py-1.5 text-xs text-white bg-[#09090d] border border-white/[0.12] rounded-lg focus:border-red-500 focus:outline-hidden mt-1.5"
                  />
                </div>

                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-xs font-semibold text-zinc-300 block mb-1">{t.invoiceNumber}</label>
                      <input
                        type="text"
                        value={invoiceNum}
                        onChange={(e) => setInvoiceNum(e.target.value)}
                        className="w-full px-2.5 py-1.5 text-xs font-mono text-white bg-[#09090d] border border-white/[0.12] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-zinc-300 block mb-1">{t.invoiceDate}</label>
                      <input
                        type="date"
                        value={invoiceDate}
                        onChange={(e) => setInvoiceDate(e.target.value)}
                        className="w-full px-2.5 py-1.5 text-xs text-white bg-[#09090d] border border-white/[0.12] rounded-lg"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-zinc-300 block mb-1">{t.dueDate}</label>
                    <input
                      type="date"
                      value={invoiceDueDate}
                      onChange={(e) => setInvoiceDueDate(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs text-white bg-[#09090d] border border-white/[0.12] rounded-lg"
                    />
                  </div>
                </div>
              </div>

              {/* Line Items */}
              <div className="space-y-2 pt-2 border-t border-white/[0.08]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-zinc-200">Invoice Deliverables / Line Items</span>
                  <button
                    type="button"
                    onClick={() => setInvoiceItems([...invoiceItems, { description: 'Professional Services', qty: 1, rate: 1000 }])}
                    className="text-xs font-semibold text-red-400 hover:text-red-300"
                  >
                    + Add Item
                  </button>
                </div>

                <div className="space-y-2">
                  {invoiceItems.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) => {
                          const updated = [...invoiceItems];
                          updated[idx].description = e.target.value;
                          setInvoiceItems(updated);
                        }}
                        className="flex-3 px-3 py-1.5 text-xs text-white bg-[#09090d] border border-white/[0.12] rounded-md"
                        placeholder={t.itemDescription}
                      />
                      <input
                        type="number"
                        min="1"
                        value={item.qty}
                        onChange={(e) => {
                          const updated = [...invoiceItems];
                          updated[idx].qty = Number(e.target.value);
                          setInvoiceItems(updated);
                        }}
                        className="w-16 px-2 py-1.5 text-xs text-white bg-[#09090d] border border-white/[0.12] rounded-md text-center"
                        placeholder={t.quantity}
                      />
                      <input
                        type="number"
                        step="any"
                        value={item.rate}
                        onChange={(e) => {
                          const updated = [...invoiceItems];
                          updated[idx].rate = Number(e.target.value);
                          setInvoiceItems(updated);
                        }}
                        className="w-28 px-2 py-1.5 text-xs font-mono-tabular text-white bg-[#09090d] border border-white/[0.12] rounded-md text-right"
                        placeholder={t.rate}
                      />
                      <div className="w-24 text-right font-mono-tabular font-bold text-xs text-white">
                        {sym}{(item.qty * item.rate).toLocaleString()}
                      </div>
                      {invoiceItems.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setInvoiceItems(invoiceItems.filter((_, i) => i !== idx))}
                          className="text-zinc-500 hover:text-red-400 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Automatic Ledger Recording Toggle */}
              <div className="p-3 bg-red-950/30 border border-red-500/25 rounded-lg flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-white block">Auto-Log to Accounting Ledger</span>
                  <span className="text-[11px] text-zinc-400">Record this invoice as an Accounts Receivable sale for {invoiceClientName}</span>
                </div>
                <input
                  type="checkbox"
                  checked={recordAsSaleTransaction}
                  onChange={(e) => setRecordAsSaleTransaction(e.target.checked)}
                  className="w-4 h-4 accent-red-600 rounded-sm cursor-pointer"
                />
              </div>

              {/* Totals Summary */}
              <div className="pt-4 border-t border-white/[0.08] flex flex-col items-end space-y-1.5 text-xs">
                <div className="flex justify-between w-56 text-zinc-400">
                  <span>{t.subtotal}:</span>
                  <span className="font-mono-tabular font-semibold text-white">{sym}{invoiceSubtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between w-56 text-zinc-400">
                  <span>{t.tax} ({taxRate}%):</span>
                  <span className="font-mono-tabular font-semibold text-white">{sym}{invoiceTax.toLocaleString()}</span>
                </div>
                <div className="flex justify-between w-56 text-sm font-bold text-red-400 pt-2 border-t border-white/[0.1]">
                  <span>{t.grandTotal}:</span>
                  <span className="font-mono-tabular">{sym}{invoiceGrandTotal.toLocaleString()}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setInvoiceModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white hover:bg-white/[0.06] rounded-lg"
                >
                  {t.cancel}
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="flex items-center gap-1 px-3 py-2 text-xs font-semibold text-zinc-200 bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] rounded-lg"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>{t.print}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCreateAndDownloadInvoice}
                    className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-500 rounded-lg uo-neon-glow"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    <span>Save & Export PDF</span>
                  </button>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
};
