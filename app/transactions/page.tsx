'use client'

import { useState, useEffect } from 'react'
import { Plus, Search, Filter, ArrowLeftRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Sidebar } from '@/components/sidebar'
import { MobileNav } from '@/components/mobile-nav'
import { TransactionList } from '@/components/transaction-list'
import { AddTransactionModal } from '@/components/add-transaction-modal'
import { EmptyState } from '@/components/empty-state'
import { 
  getTransactions, 
  deleteTransaction, 
  formatCurrency,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  type Transaction 
} from '@/lib/storage'

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all')
  const [filterCategory, setFilterCategory] = useState('')

  useEffect(() => {
    setTransactions(getTransactions())
    setIsLoading(false)
  }, [])

  const handleAddTransaction = (transaction: Transaction) => {
    setTransactions([transaction, ...transactions])
  }

  const handleDelete = (id: string) => {
    deleteTransaction(id)
    setTransactions(transactions.filter(t => t.id !== id))
  }

  // Filter transactions
  const filteredTransactions = transactions.filter(t => {
    const matchesSearch = t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         t.category.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesType = filterType === 'all' || t.type === filterType
    const matchesCategory = !filterCategory || t.category === filterCategory
    return matchesSearch && matchesType && matchesCategory
  })

  // Calculate totals
  const totalIncome = filteredTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0)

  const totalExpense = filteredTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0)

  const allCategories = [...new Set([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES])]

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <MobileNav />

      <main className="pb-20 md:ml-64 md:pb-0">
        <div className="p-4 md:p-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-foreground md:text-3xl">Transactions</h1>
            <p className="mt-1 text-muted-foreground">Manage and track all your transactions</p>
          </div>

          {/* Summary Cards */}
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-border bg-card p-4">
              <p className="text-sm text-muted-foreground">Total Income</p>
              <p className="mt-1 text-xl font-bold text-success">{formatCurrency(totalIncome)}</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <p className="text-sm text-muted-foreground">Total Expenses</p>
              <p className="mt-1 text-xl font-bold text-foreground">{formatCurrency(totalExpense)}</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <p className="text-sm text-muted-foreground">Net Balance</p>
              <p className={`mt-1 text-xl font-bold ${totalIncome - totalExpense >= 0 ? 'text-success' : 'text-destructive'}`}>
                {formatCurrency(totalIncome - totalExpense)}
              </p>
            </div>
          </div>

          {/* Filters */}
          <div className="mb-6 flex flex-col gap-4 sm:flex-row">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search transactions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>

            {/* Type Filter */}
            <div className="flex gap-2">
              <div className="flex rounded-lg border border-border bg-secondary p-1">
                {(['all', 'income', 'expense'] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => setFilterType(type)}
                    className={`rounded-md px-3 py-1.5 text-sm font-medium capitalize transition-all ${
                      filterType === type
                        ? 'bg-card text-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>

              {/* Category Filter */}
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="h-10 appearance-none rounded-lg border border-border bg-secondary pl-9 pr-4 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="">All Categories</option>
                  {allCategories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Transaction List */}
          <div className="rounded-xl border border-border bg-card p-6">
            {filteredTransactions.length === 0 ? (
              transactions.length === 0 ? (
                <EmptyState
                  icon={ArrowLeftRight}
                  title="No transactions yet"
                  description="Start tracking your spending by adding your first transaction."
                  actionLabel="Add Transaction"
                  onAction={() => setIsModalOpen(true)}
                />
              ) : (
                <EmptyState
                  icon={Search}
                  title="No results found"
                  description="Try adjusting your search or filters to find what you're looking for."
                />
              )
            ) : (
              <>
                <p className="mb-4 text-sm text-muted-foreground">
                  Showing {filteredTransactions.length} transaction{filteredTransactions.length !== 1 ? 's' : ''}
                </p>
                <TransactionList 
                  transactions={filteredTransactions} 
                  onDelete={handleDelete}
                  showDelete
                />
              </>
            )}
          </div>
        </div>
      </main>

      <AddTransactionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAdd={handleAddTransaction}
      />
    </div>
  )
}
