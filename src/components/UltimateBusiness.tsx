import React, { useState } from 'react';
import { 
  Briefcase, 
  Package, 
  Users, 
  Receipt, 
  CreditCard, 
  Calculator, 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownRight, 
  Plus, 
  Search, 
  Download, 
  Trash2, 
  Printer, 
  AlertTriangle,
  CheckCircle2,
  DollarSign,
  Truck
} from 'lucide-react';
import { 
  Transaction, 
  InventoryItem, 
  EmployeeRecord, 
  TransactionType, 
  CustomerBalance, 
  SupplierBalance 
} from '../types/office';
import { AccountingManager } from './AccountingManager';
import { Language, translations } from '../utils/translations';
import { AppLogo } from './AppLogo';

interface UltimateBusinessProps {
  transactions: Transaction[];
  onUpdateTransactions: (updated: Transaction[]) => void;
  inventory: InventoryItem[];
  onUpdateInventory: (updated: InventoryItem[]) => void;
  employees: EmployeeRecord[];
  onUpdateEmployees: (updated: EmployeeRecord[]) => void;
  currency: string;
  businessName: string;
  companyName?: string;
  logoUrl?: string;
  taxRate: number;
  language: Language;
}

export const UltimateBusiness: React.FC<UltimateBusinessProps> = ({
  transactions,
  onUpdateTransactions,
  inventory,
  onUpdateInventory,
  employees,
  onUpdateEmployees,
  currency,
  businessName,
  companyName = 'MS TECHNOLOGIES',
  logoUrl,
  taxRate,
  language,
}) => {
  const t = translations[language];
  const [activeTab, setActiveTab] = useState<'accounting' | 'inventory' | 'employees'>('accounting');

  // Inventory modal states
  const [invModalOpen, setInvModalOpen] = useState(false);
  const [newSku, setNewSku] = useState('');
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Hardware');
  const [newQty, setNewQty] = useState(10);
  const [newMinStock, setNewMinStock] = useState(5);
  const [newUnitCost, setNewUnitCost] = useState(100);
  const [newSellingPrice, setNewSellingPrice] = useState(150);
  const [newLocation, setNewLocation] = useState('Main Warehouse');

  // Employee modal states
  const [empModalOpen, setEmpModalOpen] = useState(false);
  const [newEmpName, setNewEmpName] = useState('');
  const [newEmpRole, setNewEmpRole] = useState('Staff Specialist');
  const [newEmpDept, setNewEmpDept] = useState('Engineering & Operations');
  const [newEmpSalary, setNewEmpSalary] = useState(5000);
  const [newEmpEmail, setNewEmpEmail] = useState('');
  const [newEmpPhone, setNewEmpPhone] = useState('');

  // Inventory handlers
  const handleAddInventory = () => {
    if (!newName.trim() || !newSku.trim()) return;
    const newItem: InventoryItem = {
      id: `inv-${Date.now()}`,
      sku: newSku,
      name: newName,
      category: newCategory,
      quantity: Number(newQty),
      minStock: Number(newMinStock),
      unitCost: Number(newUnitCost),
      sellingPrice: Number(newSellingPrice),
      location: newLocation,
      status: Number(newQty) <= Number(newMinStock) ? 'low-stock' : 'in-stock'
    };
    onUpdateInventory([newItem, ...inventory]);
    setInvModalOpen(false);
    setNewName('');
    setNewSku('');
  };

  const handleDeleteInventory = (id: string) => {
    onUpdateInventory(inventory.filter(i => i.id !== id));
  };

  // Employee handlers
  const handleAddEmployee = () => {
    if (!newEmpName.trim()) return;
    const newEmp: EmployeeRecord = {
      id: `emp-${Date.now()}`,
      name: newEmpName,
      role: newEmpRole,
      department: newEmpDept,
      salary: Number(newEmpSalary),
      status: 'active',
      joinDate: new Date().toISOString().slice(0, 10),
      email: newEmpEmail || `${newEmpName.toLowerCase().replace(/\s+/g, '.')}@${companyName.toLowerCase().replace(/\s+/g, '')}.com`,
      phone: newEmpPhone || '+1 (555) 019-2834'
    };
    onUpdateEmployees([newEmp, ...employees]);
    setEmpModalOpen(false);
    setNewEmpName('');
  };

  const handleDeleteEmployee = (id: string) => {
    onUpdateEmployees(employees.filter(e => e.id !== id));
  };

  const totalPayroll = employees.reduce((sum, e) => sum + (e.salary || 0), 0);
  const totalInventoryValue = inventory.reduce((sum, i) => sum + (i.quantity * i.unitCost), 0);
  const lowStockCount = inventory.filter(i => i.quantity <= i.minStock).length;

  return (
    <div className="space-y-4">
      {/* Top Suite Bar */}
      <div className="uo-card p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-red-950/60 border border-red-500/30 text-red-400 rounded-xl">
            <Briefcase className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">{t.ultimateBusiness}</h2>
            <p className="text-xs text-zinc-400">
              Unified Financial Ledger, Stock Control & Staff Payroll · {companyName}
            </p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1.5 bg-[#09090d] p-1 rounded-xl border border-white/[0.08]">
          <button
            onClick={() => setActiveTab('accounting')}
            className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
              activeTab === 'accounting'
                ? 'bg-red-600/20 text-white border border-red-500/40'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Receipt className="w-3.5 h-3.5 text-red-400" />
            <span>{t.accounting}</span>
          </button>

          <button
            onClick={() => setActiveTab('inventory')}
            className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
              activeTab === 'inventory'
                ? 'bg-red-600/20 text-white border border-red-500/40'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Package className="w-3.5 h-3.5 text-red-400" />
            <span>{t.inventoryManagement}</span>
            {lowStockCount > 0 && (
              <span className="bg-amber-600 text-white text-[10px] px-1.5 py-0.2 rounded font-mono">
                {lowStockCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('employees')}
            className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
              activeTab === 'employees'
                ? 'bg-red-600/20 text-white border border-red-500/40'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5 text-red-400" />
            <span>{t.employeePayroll}</span>
          </button>
        </div>
      </div>

      {/* Tab: Accounting */}
      {activeTab === 'accounting' && (
        <AccountingManager
          transactions={transactions}
          onUpdateTransactions={onUpdateTransactions}
          currency={currency}
          businessName={businessName}
          companyName={companyName}
          logoUrl={logoUrl}
          taxRate={taxRate}
          language={language}
        />
      )}

      {/* Tab: Inventory & Asset Control */}
      {activeTab === 'inventory' && (
        <div className="space-y-4">
          {/* Quick Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="uo-card uo-card-interactive p-4">
              <div className="text-xs font-semibold text-zinc-400">Total Asset Valuation</div>
              <div className="text-2xl font-black text-white mt-1 font-mono-tabular">
                {currency} {totalInventoryValue.toLocaleString()}
              </div>
              <div className="text-[11px] text-emerald-400 font-semibold mt-1">
                At Cost Valuation
              </div>
            </div>

            <div className="uo-card uo-card-interactive p-4">
              <div className="text-xs font-semibold text-zinc-400">Active SKU Catalog</div>
              <div className="text-2xl font-black text-white mt-1 font-mono-tabular">
                {inventory.length} Items
              </div>
              <div className="text-[11px] text-zinc-500 mt-1">
                Hardware & Software Assets
              </div>
            </div>

            <div className="uo-card uo-card-interactive p-4">
              <div className="text-xs font-semibold text-zinc-400">Low Stock Reorder Alerts</div>
              <div className={`text-2xl font-black mt-1 font-mono-tabular ${lowStockCount > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                {lowStockCount} Items
              </div>
              <div className="text-[11px] text-amber-400/90 font-semibold mt-1">
                Below Minimum Safety Buffer
              </div>
            </div>
          </div>

          {/* Action Bar */}
          <div className="uo-card p-3 flex items-center justify-between">
            <h3 className="font-bold text-sm text-white">Inventory Items</h3>
            <button
              onClick={() => setInvModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-red-600 hover:bg-red-500 text-white rounded-lg uo-neon-glow"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Asset / SKU</span>
            </button>
          </div>

          {/* Inventory Table */}
          <div className="uo-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#09090d] border-b border-white/[0.08] text-zinc-400 font-semibold uppercase">
                  <tr>
                    <th className="py-3 px-4">Asset Code</th>
                    <th className="py-3 px-4">Item Name</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">In Stock</th>
                    <th className="py-3 px-4">Unit Cost</th>
                    <th className="py-3 px-4">Selling Price</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {inventory.map(item => (
                    <tr key={item.id} className="hover:bg-white/[0.03] transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-red-400">{item.sku}</td>
                      <td className="py-3 px-4 font-semibold text-white">{item.name}</td>
                      <td className="py-3 px-4 text-zinc-400">{item.category}</td>
                      <td className="py-3 px-4 font-mono font-bold text-zinc-200">{item.quantity} units</td>
                      <td className="py-3 px-4 font-mono text-zinc-400">{currency} {item.unitCost}</td>
                      <td className="py-3 px-4 font-mono text-white font-semibold">{currency} {item.sellingPrice}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                          item.quantity <= item.minStock
                            ? 'bg-amber-950/60 text-amber-300 border-amber-500/30'
                            : 'bg-emerald-950/60 text-emerald-300 border-emerald-500/30'
                        }`}>
                          {item.quantity <= item.minStock ? 'Low Stock' : 'In Stock'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => handleDeleteInventory(item.id)}
                          className="text-zinc-500 hover:text-red-400 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Employees & Payroll */}
      {activeTab === 'employees' && (
        <div className="space-y-4">
          {/* Quick Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="uo-card uo-card-interactive p-4">
              <div className="text-xs font-semibold text-zinc-400">Monthly Payroll Obligation</div>
              <div className="text-2xl font-black text-white mt-1 font-mono-tabular">
                {currency} {totalPayroll.toLocaleString()}
              </div>
              <div className="text-[11px] text-zinc-500 mt-1">
                Base Monthly Disbursements
              </div>
            </div>

            <div className="uo-card uo-card-interactive p-4">
              <div className="text-xs font-semibold text-zinc-400">Active Staff Headcount</div>
              <div className="text-2xl font-black text-white mt-1 font-mono-tabular">
                {employees.length} Personnel
              </div>
              <div className="text-[11px] text-emerald-400 font-semibold mt-1">
                100% Retained Staff
              </div>
            </div>

            <div className="uo-card uo-card-interactive p-4">
              <div className="text-xs font-semibold text-zinc-400">Payroll Cycle Status</div>
              <div className="text-2xl font-black text-emerald-400 mt-1 font-mono">
                Ready to Process
              </div>
              <div className="text-[11px] text-zinc-500 mt-1">
                Direct Ledger Sync Active
              </div>
            </div>
          </div>

          {/* Action Bar */}
          <div className="uo-card p-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-bold text-sm text-white">Employee Directory</h3>
            <div className="flex items-center gap-2">
              <button
                onClick={() => alert(`Monthly payroll of ${currency} ${totalPayroll.toLocaleString()} processed successfully!`)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-white/[0.06] hover:bg-white/[0.12] text-white border border-white/[0.1] rounded-lg"
              >
                <Calculator className="w-3.5 h-3.5 text-red-400" />
                <span>{t.runPayroll}</span>
              </button>
              <button
                onClick={() => setEmpModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-red-600 hover:bg-red-500 text-white rounded-lg uo-neon-glow"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Employee</span>
              </button>
            </div>
          </div>

          {/* Employee Table */}
          <div className="uo-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#09090d] border-b border-white/[0.08] text-zinc-400 font-semibold uppercase">
                  <tr>
                    <th className="py-3 px-4">Name</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">Monthly Salary</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {employees.map(emp => (
                    <tr key={emp.id} className="hover:bg-white/[0.03] transition-colors">
                      <td className="py-3 px-4 font-bold text-white">{emp.name}</td>
                      <td className="py-3 px-4 text-zinc-200 font-semibold">{emp.role}</td>
                      <td className="py-3 px-4 text-zinc-400">{emp.department}</td>
                      <td className="py-3 px-4 font-mono font-bold text-white">{currency} {emp.salary.toLocaleString()}</td>
                      <td className="py-3 px-4 text-zinc-400 font-mono">{emp.email}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-950/60 text-emerald-300 border border-emerald-500/30">
                          {emp.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => handleDeleteEmployee(emp.id)}
                          className="text-zinc-500 hover:text-red-400 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* New Inventory Modal */}
      {invModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111117] rounded-2xl max-w-md w-full p-6 shadow-2xl border border-white/[0.12] space-y-4">
            <h3 className="font-bold text-base text-white">Add Inventory Asset / SKU</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-zinc-300">SKU / Asset Code</label>
                <input
                  type="text"
                  value={newSku}
                  onChange={(e) => setNewSku(e.target.value)}
                  placeholder="e.g. HW-SRV-01"
                  className="w-full text-xs text-white bg-[#09090d] border border-white/[0.12] rounded-lg p-2.5 mt-1 focus:outline-hidden focus:border-red-500"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-300">Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full text-xs text-white bg-[#09090d] border border-white/[0.12] rounded-lg p-2.5 mt-1 focus:outline-hidden"
                >
                  <option value="Hardware">Hardware</option>
                  <option value="Networking">Networking</option>
                  <option value="Software Licenses">Software Licenses</option>
                  <option value="Furniture">Furniture</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-300">Item Description</label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Item name / specifications..."
                className="w-full text-xs text-white bg-[#09090d] border border-white/[0.12] rounded-lg p-2.5 mt-1 focus:outline-hidden focus:border-red-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-zinc-300">Initial Quantity</label>
                <input
                  type="number"
                  value={newQty}
                  onChange={(e) => setNewQty(Number(e.target.value))}
                  className="w-full text-xs text-white bg-[#09090d] border border-white/[0.12] rounded-lg p-2.5 mt-1 focus:outline-hidden"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-300">Reorder Alert Min</label>
                <input
                  type="number"
                  value={newMinStock}
                  onChange={(e) => setNewMinStock(Number(e.target.value))}
                  className="w-full text-xs text-white bg-[#09090d] border border-white/[0.12] rounded-lg p-2.5 mt-1 focus:outline-hidden"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-zinc-300">Unit Cost ({currency})</label>
                <input
                  type="number"
                  value={newUnitCost}
                  onChange={(e) => setNewUnitCost(Number(e.target.value))}
                  className="w-full text-xs text-white bg-[#09090d] border border-white/[0.12] rounded-lg p-2.5 mt-1 focus:outline-hidden"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-300">Selling Price ({currency})</label>
                <input
                  type="number"
                  value={newSellingPrice}
                  onChange={(e) => setNewSellingPrice(Number(e.target.value))}
                  className="w-full text-xs text-white bg-[#09090d] border border-white/[0.12] rounded-lg p-2.5 mt-1 focus:outline-hidden"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setInvModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white hover:bg-white/[0.06] rounded-lg"
              >
                Cancel
              </button>
              <button
                disabled={!newName.trim() || !newSku.trim()}
                onClick={handleAddInventory}
                className="px-5 py-2 text-xs font-bold bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white rounded-lg uo-neon-glow"
              >
                Save Item
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Employee Modal */}
      {empModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111117] rounded-2xl max-w-md w-full p-6 shadow-2xl border border-white/[0.12] space-y-4">
            <h3 className="font-bold text-base text-white">Add Staff Member</h3>
            <div>
              <label className="text-xs font-semibold text-zinc-300">Full Name</label>
              <input
                type="text"
                value={newEmpName}
                onChange={(e) => setNewEmpName(e.target.value)}
                placeholder="Employee full name..."
                className="w-full text-xs text-white bg-[#09090d] border border-white/[0.12] rounded-lg p-2.5 mt-1 focus:outline-hidden focus:border-red-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-zinc-300">Role Title</label>
                <input
                  type="text"
                  value={newEmpRole}
                  onChange={(e) => setNewEmpRole(e.target.value)}
                  placeholder="e.g. Senior Accountant"
                  className="w-full text-xs text-white bg-[#09090d] border border-white/[0.12] rounded-lg p-2.5 mt-1 focus:outline-hidden"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-300">Department</label>
                <input
                  type="text"
                  value={newEmpDept}
                  onChange={(e) => setNewEmpDept(e.target.value)}
                  placeholder="e.g. Finance & Ops"
                  className="w-full text-xs text-white bg-[#09090d] border border-white/[0.12] rounded-lg p-2.5 mt-1 focus:outline-hidden"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-300">Monthly Salary ({currency})</label>
              <input
                type="number"
                value={newEmpSalary}
                onChange={(e) => setNewEmpSalary(Number(e.target.value))}
                className="w-full text-xs text-white bg-[#09090d] border border-white/[0.12] rounded-lg p-2.5 mt-1 focus:outline-hidden"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setEmpModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white hover:bg-white/[0.06] rounded-lg"
              >
                Cancel
              </button>
              <button
                disabled={!newEmpName.trim()}
                onClick={handleAddEmployee}
                className="px-5 py-2 text-xs font-bold bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white rounded-lg uo-neon-glow"
              >
                Register Employee
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
