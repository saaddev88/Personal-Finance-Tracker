'use client'

import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { type Transaction } from '@/lib/storage'

interface OverviewChartProps {
  transactions: Transaction[]
}

export function OverviewChart({ transactions }: OverviewChartProps) {
  // Group transactions by month and calculate income/expense totals
  const monthlyData = transactions.reduce((acc, transaction) => {
    const date = new Date(transaction.date)
    const monthKey = date.toLocaleDateString('en-US', { month: 'short' })
    
    if (!acc[monthKey]) {
      acc[monthKey] = { month: monthKey, income: 0, expense: 0 }
    }
    
    if (transaction.type === 'income') {
      acc[monthKey].income += transaction.amount
    } else {
      acc[monthKey].expense += transaction.amount
    }
    
    return acc
  }, {} as Record<string, { month: string; income: number; expense: number }>)

  const chartData = Object.values(monthlyData).slice(-6)

  // If no data, show placeholder
  if (chartData.length === 0) {
    return (
      <div className="flex h-[300px] items-center justify-center text-muted-foreground">
        <p>Add transactions to see your spending trends</p>
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="oklch(0.75 0.18 165)" stopOpacity={0.3} />
            <stop offset="95%" stopColor="oklch(0.75 0.18 165)" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="oklch(0.7 0.15 250)" stopOpacity={0.3} />
            <stop offset="95%" stopColor="oklch(0.7 0.15 250)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <XAxis 
          dataKey="month" 
          axisLine={false}
          tickLine={false}
          tick={{ fill: 'oklch(0.65 0 0)', fontSize: 12 }}
        />
        <YAxis 
          axisLine={false}
          tickLine={false}
          tick={{ fill: 'oklch(0.65 0 0)', fontSize: 12 }}
          tickFormatter={(value) => `$${value}`}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'oklch(0.17 0.01 260)',
            border: '1px solid oklch(0.28 0.01 260)',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
          }}
          labelStyle={{ color: 'oklch(0.95 0 0)' }}
          itemStyle={{ color: 'oklch(0.85 0 0)' }}
          formatter={(value: number) => [`$${value.toFixed(2)}`, '']}
        />
        <Area
          type="monotone"
          dataKey="income"
          stroke="oklch(0.75 0.18 165)"
          strokeWidth={2}
          fill="url(#incomeGradient)"
          name="Income"
        />
        <Area
          type="monotone"
          dataKey="expense"
          stroke="oklch(0.7 0.15 250)"
          strokeWidth={2}
          fill="url(#expenseGradient)"
          name="Expense"
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}
