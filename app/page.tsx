'use client'

import { useState, useEffect } from 'react'
import { TrendingUp, TrendingDown, Wallet, Target, ArrowRight, Plus } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Sidebar } from '@/components/sidebar'
import { AddTransactionModal } from '@/components/add-transaction-modal'
import { MobileNav } from '@/components/mobile-nav'
import { StatCard } from '@/components/stat-card'
import { TransactionList } from '@/components/transaction-list'
import { OverviewChart } from '@/components/overview-chart'
import { EmptyState } from '@/components/empty-state'
import { getTransactions, getBudgets, formatCurrency, type Transaction, type Budget } from '@/lib/storage'

export default function Dashboard() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)

  useEffect(() => {
    setTransactions(getTransactions())
    setBudgets(getBudgets())
    setIsLoading(false)
  }, [])

  const handleAddTransaction = (transaction: Transaction) => {
    setTransactions([transaction, ...transactions])
  }

  // Calculate totals
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0)

  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0)

  const balance = totalIncome - totalExpense

  const totalBudgetLimit = budgets.reduce((sum, b) => sum + b.limit, 0)
  const totalBudgetSpent = transactions
    .filter(t => t.type === 'expense')
    .filter(t => budgets.some(b => b.category === t.category))
    .reduce((sum, t) => sum + t.amount, 0)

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
            <h1 className="text-2xl font-bold text-foreground md:text-3xl">Dashboard</h1>
            <p className="mt-1 text-muted-foreground">Track your financial health at a glance</p>
          </div>

          {/* Stats Grid */}
          <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Total Balance"
              value={formatCurrency(balance)}
              change={balance >= 0 ? 'On track' : 'Overspent'}
              changeType={balance >= 0 ? 'positive' : 'negative'}
              icon={Wallet}
              iconColor="bg-primary/10 text-primary"
            />
            <StatCard
              title="Income"
              value={formatCurrency(totalIncome)}
              change="This period"
              changeType="positive"
              icon={TrendingUp}
              iconColor="bg-success/10 text-success"
            />
            <StatCard
              title="Expenses"
              value={formatCurrency(totalExpense)}
              change="This period"
              changeType="neutral"
              icon={TrendingDown}
              iconColor="bg-destructive/10 text-destructive"
            />
            <StatCard
              title="Budget Used"
              value={totalBudgetLimit > 0 ? `${Math.round((totalBudgetSpent / totalBudgetLimit) * 100)}%` : '0%'}
              change={totalBudgetLimit > 0 ? `${formatCurrency(totalBudgetSpent)} of ${formatCurrency(totalBudgetLimit)}` : 'No budgets set'}
              changeType={totalBudgetSpent > totalBudgetLimit ? 'negative' : 'positive'}
              icon={Target}
              iconColor="bg-warning/10 text-warning"
            />
          </div>

          {/* Charts and Recent Transactions */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Overview Chart */}
            <div className="rounded-xl border border-border bg-card p-6">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-foreground">Overview</h2>
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-primary" />
                    <span className="text-muted-foreground">Income</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-chart-2" />
                    <span className="text-muted-foreground">Expense</span>
                  </div>
                </div>
              </div>
              <OverviewChart transactions={transactions} />
            </div>

            {/* Recent Transactions */}
            <div className="rounded-xl border border-border bg-card p-6">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-foreground">Recent Transactions</h2>
                <div className="flex items-center gap-3">
                  <Button
                    onClick={() => setIsModalOpen(true)}
                    size="sm"
                    className="bg-primary text-primary-foreground hover:bg-primary/90"
                  >
                    <Plus className="mr-1 h-4 w-4" />
                    Add
                  </Button>
                  <Link
                    href="/transactions"
                    className="flex items-center gap-1 text-sm text-primary transition-colors hover:text-primary/80"
                  >
                    View all
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
              
              {transactions.length === 0 ? (
                <EmptyState
                  icon={Wallet}
                  title="No transactions yet"
                  description="Start tracking your spending by adding your first transaction in the Transactions page."
                />
              ) : (
                <TransactionList transactions={transactions} limit={5} />
              )}
            </div>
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
