'use client'

import { useState } from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { EXPENSE_CATEGORIES, addBudget, type Budget } from '@/lib/storage'

interface AddBudgetModalProps {
  isOpen: boolean
  onClose: () => void
  onAdd: (budget: Budget) => void
  existingCategories: string[]
}

export function AddBudgetModal({ isOpen, onClose, onAdd, existingCategories }: AddBudgetModalProps) {
  const [category, setCategory] = useState('')
  const [limit, setLimit] = useState('')

  if (!isOpen) return null

  // Filter out categories that already have budgets
  const availableCategories = EXPENSE_CATEGORIES.filter(
    cat => !existingCategories.includes(cat)
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!category || !limit) return

    const budget = addBudget({
      category,
      limit: parseFloat(limit)
    })
    
    onAdd(budget)
    onClose()
    resetForm()
  }

  const resetForm = () => {
    setCategory('')
    setLimit('')
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="relative mx-4 w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-2xl">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          <X className="h-5 w-5" />
        </button>

        <h2 className="mb-6 text-xl font-semibold text-foreground">Create Budget</h2>

        {availableCategories.length === 0 ? (
          <div className="text-center">
            <p className="mb-4 text-muted-foreground">
              You have already created budgets for all available categories.
            </p>
            <Button onClick={onClose} variant="outline">
              Close
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Category */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-input bg-input px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                required
              >
                <option value="">Select category</option>
                {availableCategories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Limit */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Monthly Limit</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                <Input
                  type="number"
                  placeholder="0.00"
                  value={limit}
                  onChange={(e) => setLimit(e.target.value)}
                  className="pl-7"
                  step="0.01"
                  min="0"
                  required
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
              >
                Create Budget
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
