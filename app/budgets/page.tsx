'use client'

import { useState, useEffect } from 'react'
import { Plus, PiggyBank, TrendingUp, AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sidebar } from '@/components/sidebar'
import { MobileNav } from '@/components/mobile-nav'
import { BudgetCard } from '@/components/budget-card'
import { AddBudgetModal } from '@/components/add-budget-modal'
import { EmptyState } from '@/components/empty-state'
import { StatCard } from '@/components/stat-card'
import { 
  getBudgets, 
  getTransactions,
  deleteBudget, 
  formatCurrency,
  type Budget,
  type Transaction
} from '@/lib/storage'

export default function BudgetsPage() {
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    setBudgets(getBudgets())
    setTransactions(getTransactions())
    setIsLoading(false)
  }, [])

  const handleAddBudget = (budget: Budget) => {
    setBudgets([...budgets, budget])
  }

  const handleDelete = (id: string) => {
    deleteBudget(id)
    setBudgets(budgets.filter(b => b.id !== id))
  }

  // Calculate spent amounts for each budget based on transactions
  const budgetsWithSpent = budgets.map(budget => {
    const spent = transactions
      .filter(t => t.type === 'expense' && t.category === budget.category)
      .reduce((sum, t) => sum + t.amount, 0)
    return { ...budget, spent }
  })

  // Calculate totals
  const totalBudgeted = budgetsWithSpent.reduce((sum, b) => sum + b.limit, 0)
  const totalSpent = budgetsWithSpent.reduce((sum, b) => sum + b.spent, 0)
  const budgetsOverLimit = budgetsWithSpent.filter(b => b.spent > b.limit).length

  const existingCategories = budgets.map(b => b.category)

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
            <h1 className="text-2xl font-bold text-foreground md:text-3xl">Budgets</h1>
            <p className="mt-1 text-muted-foreground">Set and track spending limits for each category</p>
          </div>

          {/* Summary Stats */}
          <div className="mb-8 grid gap-4 sm:grid-cols-3">
            <StatCard
              title="Total Budgeted"
              value={formatCurrency(totalBudgeted)}
              change={`${budgets.length} budget${budgets.length !== 1 ? 's' : ''} set`}
              changeType="neutral"
              icon={PiggyBank}
              iconColor="bg-primary/10 text-primary"
            />
            <StatCard
              title="Total Spent"
              value={formatCurrency(totalSpent)}
              change={totalBudgeted > 0 ? `${((totalSpent / totalBudgeted) * 100).toFixed(0)}% of budget` : 'No budgets'}
              changeType={totalSpent > totalBudgeted ? 'negative' : 'positive'}
              icon={TrendingUp}
              iconColor="bg-chart-2/10 text-chart-2"
            />
            <StatCard
              title="Over Budget"
              value={`${budgetsOverLimit}`}
              change={budgetsOverLimit > 0 ? 'Needs attention' : 'All on track'}
              changeType={budgetsOverLimit > 0 ? 'negative' : 'positive'}
              icon={AlertTriangle}
              iconColor={budgetsOverLimit > 0 ? 'bg-destructive/10 text-destructive' : 'bg-success/10 text-success'}
            />
          </div>

          {/* Budget Cards */}
          {budgetsWithSpent.length === 0 ? (
            <div className="rounded-xl border border-border bg-card p-6">
              <EmptyState
                icon={PiggyBank}
                title="No budgets yet"
                description="Create your first budget to start tracking your spending limits."
                actionLabel="Create Budget"
                onAction={() => setIsModalOpen(true)}
              />
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {budgetsWithSpent.map((budget) => (
                <BudgetCard
                  key={budget.id}
                  category={budget.category}
                  limit={budget.limit}
                  spent={budget.spent}
                  onDelete={() => handleDelete(budget.id)}
                />
              ))}
            </div>
          )}

          {/* Tips Section */}
          {budgets.length > 0 && (
            <div className="mt-8 rounded-xl border border-border bg-card p-6">
              <h3 className="mb-4 font-semibold text-foreground">Budget Tips</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-primary">•</span>
                  <span>Try to keep each category under 80% to leave room for unexpected expenses.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary">•</span>
                  <span>Review your budgets monthly and adjust based on your spending patterns.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary">•</span>
                  <span>Start with your essential categories first, then add others as needed.</span>
                </li>
              </ul>
            </div>
          )}
        </div>
      </main>

      <AddBudgetModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAdd={handleAddBudget}
        existingCategories={existingCategories}
      />
    </div>
  )
}
