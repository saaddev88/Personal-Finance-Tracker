'use client'

import { ArrowDownLeft, ArrowUpRight, Trash2 } from 'lucide-react'
import { formatCurrency, formatDate, type Transaction } from '@/lib/storage'
import { cn } from '@/lib/utils'

interface TransactionListProps {
  transactions: Transaction[]
  onDelete?: (id: string) => void
  showDelete?: boolean
  limit?: number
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
  'Salary': '💼',
  'Freelance': '💻',
  'Investments': '📈',
  'Business': '🏢',
  'Gifts': '🎁',
  'Other': '📦'
}

export function TransactionList({ transactions, onDelete, showDelete = false, limit }: TransactionListProps) {
  const displayTransactions = limit ? transactions.slice(0, limit) : transactions

  return (
    <div className="space-y-2">
      {displayTransactions.map((transaction) => (
        <div
          key={transaction.id}
          className="group flex items-center justify-between rounded-lg border border-border bg-card p-4 transition-all duration-200 hover:border-primary/20 hover:bg-secondary/30"
        >
          <div className="flex items-center gap-4">
            {/* Icon */}
            <div className={cn(
              'flex h-10 w-10 items-center justify-center rounded-lg text-lg',
              transaction.type === 'income' ? 'bg-success/10' : 'bg-destructive/10'
            )}>
              {categoryIcons[transaction.category] || '📦'}
            </div>
            
            {/* Details */}
            <div>
              <p className="font-medium text-foreground">{transaction.description}</p>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>{transaction.category}</span>
                <span>•</span>
                <span>{formatDate(transaction.date)}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Amount */}
            <div className="text-right">
              <div className={cn(
                'flex items-center gap-1 font-semibold',
                transaction.type === 'income' ? 'text-success' : 'text-foreground'
              )}>
                {transaction.type === 'income' ? (
                  <ArrowDownLeft className="h-4 w-4 text-success" />
                ) : (
                  <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                )}
                <span>{transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}</span>
              </div>
            </div>

            {/* Delete button */}
            {showDelete && onDelete && (
              <button
                onClick={() => onDelete(transaction.id)}
                className="rounded-lg p-2 text-muted-foreground opacity-0 transition-all hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
