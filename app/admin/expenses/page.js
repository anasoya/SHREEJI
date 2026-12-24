'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { formatCurrency, formatDate, generateUniqueId } from '@/lib/utils';
import { TrendingDown, Plus, Search, Filter, X, Pencil, Trash2 } from 'lucide-react';

const expenseSeed = [
  {
    id: '1',
    expense_number: 'EXP-2026-001',
    expense_date: '2026-09-15',
    category: 'Printing Material',
    description: 'Star Flex roll batch 500 sqft purchase',
    amount: 8500,
    payment_method: 'UPI',
    vendor_name: 'Gujarat Flex Media Supplies',
    notes: 'Monthly printing material purchase',
  },
  {
    id: '2',
    expense_number: 'EXP-2026-002',
    expense_date: '2026-09-10',
    category: 'Internet',
    description: 'Monthly High Speed Fiber Line bill',
    amount: 1500,
    payment_method: 'UPI',
    vendor_name: 'GTPL Fiber Vadodara',
    notes: 'Office internet connectivity',
  },
  {
    id: '3',
    expense_number: 'EXP-2026-003',
    expense_date: '2026-09-01',
    category: 'Software',
    description: 'Adobe Creative Cloud annual license subscription',
    amount: 4200,
    payment_method: 'Bank Transfer',
    vendor_name: 'Adobe Systems',
    notes: 'Design software subscription',
  },
];

const emptyExpenseForm = {
  expense_number: '',
  expense_date: new Date().toISOString().slice(0, 10),
  category: 'Printing Material',
  description: '',
  amount: '',
  payment_method: 'UPI',
  vendor_name: '',
  notes: '',
};

export default function AdminExpensesPage() {
  const [expenses, setExpenses] = useState(expenseSeed);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyExpenseForm);

  useEffect(() => {
    async function loadExpenses() {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from('expenses')
          .select('*')
          .order('expense_date', { ascending: false });

        if (!error && data && data.length > 0) {
          setExpenses(
            data.map((item) => ({
              ...item,
              amount: Number(item.amount || 0),
            }))
          );
        }
      } catch (err) {
        console.warn('Unable to load expenses data from Supabase', err);
      }
    }

    loadExpenses();
  }, []);

  const categories = [
    'All',
    'Printing Material',
    'Office Expense',
    'Software',
    'Internet',
    'Electricity',
    'Marketing',
    'Travel',
    'Salary',
    'Equipment',
    'Other',
  ];

  const filteredExpenses = expenses.filter((expense) => {
    const matchCategory = categoryFilter === 'All' || expense.category === categoryFilter;
    const query = search.toLowerCase();
    const matchSearch =
      !query ||
      expense.expense_number?.toLowerCase().includes(query) ||
      expense.description?.toLowerCase().includes(query) ||
      expense.vendor_name?.toLowerCase().includes(query) ||
      expense.category?.toLowerCase().includes(query);

    return matchCategory && matchSearch;
  });

  const resetForm = () => {
    setForm(emptyExpenseForm);
    setEditingId(null);
  };

  const openAddForm = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditForm = (expense) => {
    setEditingId(expense.id);
    setForm({
      expense_number: expense.expense_number || '',
      expense_date: expense.expense_date ? String(expense.expense_date).slice(0, 10) : new Date().toISOString().slice(0, 10),
      category: expense.category || 'Printing Material',
      description: expense.description || '',
      amount: expense.amount ?? '',
      payment_method: expense.payment_method || 'UPI',
      vendor_name: expense.vendor_name || '',
      notes: expense.notes || '',
    });
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    resetForm();
  };

  const handleSaveExpense = async (event) => {
    event.preventDefault();

    const trimmedRecord = {
      ...form,
      amount: Number(form.amount || 0),
      description: form.description.trim(),
      vendor_name: form.vendor_name.trim(),
      expense_number: form.expense_number || generateUniqueId('EXP').replace('-', '').slice(0, 12).toUpperCase(),
      notes: form.notes.trim(),
    };

    const record = {
      ...trimmedRecord,
      id: editingId || crypto.randomUUID(),
    };

    setExpenses((current) => {
      if (editingId) {
        return current.map((item) => (item.id === editingId ? { ...item, ...record } : item));
      }
      return [record, ...current];
    });

    try {
      const supabase = createClient();
      if (editingId) {
        await supabase.from('expenses').update(record).eq('id', editingId);
      } else {
        await supabase.from('expenses').insert([record]);
      }
    } catch (err) {
      console.warn('Unable to sync expense to Supabase', err);
    }

    closeForm();
  };

  const handleDeleteExpense = async (id) => {
    if (!window.confirm('Are you sure you want to delete this expense?')) return;

    setExpenses((current) => current.filter((item) => item.id !== id));

    try {
      const supabase = createClient();
      await supabase.from('expenses').delete().eq('id', id);
    } catch (err) {
      console.warn('Unable to delete expense from Supabase', err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
            Expense Management
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Track business operating costs across material, software, office & vendor overheads.
          </p>
        </div>

        <button
          onClick={openAddForm}
          className="py-2.5 px-4 bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold rounded-xl flex items-center gap-2 transition-all shadow-md shadow-rose-500/20 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Expense
        </button>
      </div>

      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-4">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search expense, vendor or category"
              className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[900px]">
            <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4">Expense ID</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Description</th>
                <th className="py-3.5 px-4">Vendor</th>
                <th className="py-3.5 px-4">Amount</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredExpenses.map((exp) => (
                <tr key={exp.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-4 font-mono font-bold text-rose-300">{exp.expense_number}</td>
                  <td className="py-3.5 px-4 text-slate-400">{formatDate(exp.expense_date)}</td>
                  <td className="py-3.5 px-4 font-semibold text-white">{exp.category}</td>
                  <td className="py-3.5 px-4 text-slate-300">{exp.description}</td>
                  <td className="py-3.5 px-4 text-slate-400">{exp.vendor_name}</td>
                  <td className="py-3.5 px-4 font-bold text-rose-400">{formatCurrency(exp.amount)}</td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => openEditForm(exp)}
                        className="inline-flex items-center gap-1 bg-blue-500/15 text-blue-300 border border-blue-500/30 rounded-lg px-2 py-1.5 hover:bg-blue-500/20"
                      >
                        <Pencil className="w-3 h-3" />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteExpense(exp.id)}
                        className="inline-flex items-center gap-1 bg-rose-500/15 text-rose-300 border border-rose-500/30 rounded-lg px-2 py-1.5 hover:bg-rose-500/20"
                      >
                        <Trash2 className="w-3 h-3" />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl p-6 sm:p-8 max-w-2xl w-full space-y-6 relative shadow-2xl">
            <button
              onClick={closeForm}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-white font-heading">
              {editingId ? 'Update Expense' : 'Add New Expense'}
            </h3>

            <form onSubmit={handleSaveExpense} className="space-y-4 text-xs font-medium">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 mb-1">Expense Number</label>
                  <input
                    type="text"
                    value={form.expense_number}
                    onChange={(e) => setForm({ ...form, expense_number: e.target.value })}
                    placeholder="AUTO or custom"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Expense Date</label>
                  <input
                    type="date"
                    value={form.expense_date}
                    onChange={(e) => setForm({ ...form, expense_date: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                  >
                    {categories.filter((category) => category !== 'All').map((category) => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Amount</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Vendor</label>
                  <input
                    type="text"
                    required
                    value={form.vendor_name}
                    onChange={(e) => setForm({ ...form, vendor_name: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Payment Method</label>
                  <select
                    value={form.payment_method}
                    onChange={(e) => setForm({ ...form, payment_method: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                  >
                    <option value="UPI">UPI</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Cash">Cash</option>
                    <option value="Cheque">Cheque</option>
                    <option value="Card">Card</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Description</label>
                <textarea
                  rows="3"
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Notes</label>
                <textarea
                  rows="2"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeForm}
                  className="px-4 py-2 border border-slate-700 text-slate-300 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-rose-500 text-white rounded-xl text-xs font-bold"
                >
                  {editingId ? 'Update Expense' : 'Save Expense'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
