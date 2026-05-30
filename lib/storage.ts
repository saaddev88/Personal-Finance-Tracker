// Types for our finance tracker
export interface Transaction {
  id: string
  type: 'income' | 'expense'
  amount: number
  category: string
  description: string
  date: string
}

export interface Budget {
  id: string
  category: string
  limit: number
  spent: number
}

// Storage keys
const TRANSACTIONS_KEY = 'finance_transactions'
const BUDGETS_KEY = 'finance_budgets'

// Helper to generate unique IDs
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2)
}

// Transaction functions
export function getTransactions(): Transaction[] {
  if (typeof window === 'undefined') return []
  const data = localStorage.getItem(TRANSACTIONS_KEY)
  return data ? JSON.parse(data) : []
}

export function saveTransactions(transactions: Transaction[]): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions))
}

export function addTransaction(transaction: Omit<Transaction, 'id'>): Transaction {
  const newTransaction = { ...transaction, id: generateId() }
  const transactions = getTransactions()
  transactions.unshift(newTransaction)
  saveTransactions(transactions)
  return newTransaction
}

export function deleteTransaction(id: string): void {
  const transactions = getTransactions().filter(t => t.id !== id)
  saveTransactions(transactions)
}

// Budget functions
export function getBudgets(): Budget[] {
  if (typeof window === 'undefined') return []
  const data = localStorage.getItem(BUDGETS_KEY)
  return data ? JSON.parse(data) : []
}

export function saveBudgets(budgets: Budget[]): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(BUDGETS_KEY, JSON.stringify(budgets))
}

export function addBudget(budget: Omit<Budget, 'id' | 'spent'>): Budget {
  const newBudget = { ...budget, id: generateId(), spent: 0 }
  const budgets = getBudgets()
  budgets.push(newBudget)
  saveBudgets(budgets)
  return newBudget
}

export function deleteBudget(id: string): void {
  const budgets = getBudgets().filter(b => b.id !== id)
  saveBudgets(budgets)
}

export function updateBudgetSpent(category: string, amount: number): void {
  const budgets = getBudgets()
  const budget = budgets.find(b => b.category === category)
  if (budget) {
    budget.spent += amount
    saveBudgets(budgets)
  }
}

// Categories
export const EXPENSE_CATEGORIES = [
  'Food & Dining',
  'Transportation',
  'Shopping',
  'Entertainment',
  'Bills & Utilities',
  'Healthcare',
  'Education',
  'Travel',
  'Other'
]

export const INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Investments',
  'Business',
  'Gifts',
  'Other'
]

// Format currency
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(amount)
}

// Format date
export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}
