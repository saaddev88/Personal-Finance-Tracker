'use client'

import { Trash2 } from 'lucide-react'
import { formatCurrency } from '@/lib/storage'
import { cn } from '@/lib/utils'

interface BudgetCardProps {
  category: string
  limit: number
  spent: number
  onDelete?: () => void
}

const categoryIcons: Record<string, string> = {
  'Food & Dining': '🍽️',
  'Transportation': '🚗',
  'Shopping': '🛒',
  'Entertainment': '🎬',
  'Bills & Utilities': '💡',
  'Healthcare': '🏥',
  'Education': '📚',
  'Travel': '✈️',
  'Other': '📦'
}

export function BudgetCard({ category, limit, spent, onDelete }: BudgetCardProps) {
  const percentage = limit > 0 ? Math.min((spent / limit) * 100, 100) : 0
  const remaining = limit - spent
  const isOverBudget = spent > limit

  return (
    <div className="group relative overflow-hidden rounded-xl border border-border bg-card p-5 transition-all duration-200 hover:border-primary/20">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-lg">
            {categoryIcons[category] || '📦'}
          </div>
          <div>
            <h3 className="font-semibold text-foreground">{category}</h3>
            <p className="text-sm text-muted-foreground">
              {formatCurrency(spent)} of {formatCurrency(limit)}
            </p>
          </div>
        </div>

        {onDelete && (
          <button
            onClick={onDelete}
            className="rounded-lg p-2 text-muted-foreground opacity-0 transition-all hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Progress bar */}
      <div className="mt-4">
        <div className="flex items-center justify-between text-sm">
          <span className={cn(
            'font-medium',
            isOverBudget ? 'text-destructive' : 'text-muted-foreground'
          )}>
            {percentage.toFixed(0)}% used
          </span>
          <span className={cn(
            'font-medium',
            isOverBudget ? 'text-destructive' : 'text-success'
          )}>
            {isOverBudget ? `${formatCurrency(Math.abs(remaining))} over` : `${formatCurrency(remaining)} left`}
          </span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-secondary">
          <div
            className={cn(
              'h-full rounded-full transition-all duration-500',
              isOverBudget ? 'bg-destructive' : percentage > 80 ? 'bg-warning' : 'bg-primary'
            )}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    </div>
  )
}
