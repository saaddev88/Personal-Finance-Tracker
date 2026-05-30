'use client'

import { useState, useEffect } from 'react'
import { BarChart3, PieChart, TrendingUp, Calendar } from 'lucide-react'
import { BarChart, Bar, PieChart as RechartsPie, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, AreaChart, Area } from 'recharts'
import { Sidebar } from '@/components/sidebar'
import { MobileNav } from '@/components/mobile-nav'
import { StatCard } from '@/components/stat-card'
import { EmptyState } from '@/components/empty-state'
import { getTransactions, formatCurrency, type Transaction } from '@/lib/storage'

const COLORS = [
  'oklch(0.75 0.18 165)',  // primary teal
  'oklch(0.7 0.15 250)',   // blue
  'oklch(0.8 0.15 85)',    // yellow
  'oklch(0.7 0.2 330)',    // pink
  'oklch(0.75 0.15 45)',   // orange
  'oklch(0.65 0.15 150)',  // green
  'oklch(0.6 0.2 280)',    // purple
  'oklch(0.7 0.12 200)',   // cyan
]

export default function AnalyticsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [timeframe, setTimeframe] = useState<'week' | 'month' | 'year'>('month')

  useEffect(() => {
    setTransactions(getTransactions())
    setIsLoading(false)
  }, [])

  // Filter transactions by timeframe
  const filterByTimeframe = (t: Transaction) => {
    const date = new Date(t.date)
    const now = new Date()
    
    switch (timeframe) {
      case 'week':
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        return date >= weekAgo
      case 'month':
        const monthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate())
        return date >= monthAgo
      case 'year':
        const yearAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate())
        return date >= yearAgo
      default:
        return true
    }
  }

  const filteredTransactions = transactions.filter(filterByTimeframe)

  // Calculate category breakdown for expenses
  const categoryData = filteredTransactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount
      return acc
    }, {} as Record<string, number>)

  const pieChartData = Object.entries(categoryData)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)

  // Calculate monthly trend
  const monthlyTrend = filteredTransactions.reduce((acc, t) => {
    const date = new Date(t.date)
    const monthKey = date.toLocaleDateString('en-US', { month: 'short' })
    
    if (!acc[monthKey]) {
      acc[monthKey] = { month: monthKey, income: 0, expense: 0 }
    }
    
    if (t.type === 'income') {
      acc[monthKey].income += t.amount
    } else {
      acc[monthKey].expense += t.amount
    }
    
    return acc
  }, {} as Record<string, { month: string; income: number; expense: number }>)

  const trendData = Object.values(monthlyTrend)

  // Daily spending for the selected period
  const dailySpending = filteredTransactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      const day = new Date(t.date).toLocaleDateString('en-US', { weekday: 'short' })
      acc[day] = (acc[day] || 0) + t.amount
      return acc
    }, {} as Record<string, number>)

  const dailyData = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => ({
    day,
    amount: dailySpending[day] || 0
  }))

  // Calculate stats
  const totalIncome = filteredTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0)

  const totalExpense = filteredTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0)

  const avgDailySpending = totalExpense / (timeframe === 'week' ? 7 : timeframe === 'month' ? 30 : 365)

  const topCategory = pieChartData[0]?.name || 'N/A'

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
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground md:text-3xl">Analytics</h1>
              <p className="mt-1 text-muted-foreground">Insights into your spending patterns</p>
            </div>
            
            {/* Timeframe selector */}
            <div className="flex rounded-lg border border-border bg-secondary p-1">
              {(['week', 'month', 'year'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTimeframe(t)}
                  className={`rounded-md px-4 py-2 text-sm font-medium capitalize transition-all ${
                    timeframe === t
                      ? 'bg-card text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {transactions.length === 0 ? (
            <div className="rounded-xl border border-border bg-card p-6">
              <EmptyState
                icon={BarChart3}
                title="No data to analyze"
                description="Add some transactions to see insights about your spending patterns."
              />
            </div>
          ) : (
            <>
              {/* Stats */}
              <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                  title="Total Income"
                  value={formatCurrency(totalIncome)}
                  change={`This ${timeframe}`}
                  changeType="positive"
                  icon={TrendingUp}
                  iconColor="bg-success/10 text-success"
                />
                <StatCard
                  title="Total Expenses"
                  value={formatCurrency(totalExpense)}
                  change={`This ${timeframe}`}
                  changeType="neutral"
                  icon={BarChart3}
                  iconColor="bg-chart-2/10 text-chart-2"
                />
                <StatCard
                  title="Avg. Daily Spending"
                  value={formatCurrency(avgDailySpending)}
                  change="Per day average"
                  changeType="neutral"
                  icon={Calendar}
                  iconColor="bg-warning/10 text-warning"
                />
                <StatCard
                  title="Top Category"
                  value={topCategory}
                  change={pieChartData[0] ? formatCurrency(pieChartData[0].value) : 'N/A'}
                  changeType="neutral"
                  icon={PieChart}
                  iconColor="bg-chart-4/10 text-chart-4"
                />
              </div>

              {/* Charts Grid */}
              <div className="grid gap-6 lg:grid-cols-2">
                {/* Income vs Expense Trend */}
                <div className="rounded-xl border border-border bg-card p-6">
                  <h3 className="mb-6 text-lg font-semibold text-foreground">Income vs Expenses</h3>
                  {trendData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={280}>
                      <AreaChart data={trendData}>
                        <defs>
                          <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="oklch(0.75 0.18 165)" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="oklch(0.75 0.18 165)" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="oklch(0.7 0.15 250)" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="oklch(0.7 0.15 250)" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'oklch(0.65 0 0)', fontSize: 12 }} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fill: 'oklch(0.65 0 0)', fontSize: 12 }} tickFormatter={(v) => `$${v}`} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'oklch(0.17 0.01 260)',
                            border: '1px solid oklch(0.28 0.01 260)',
                            borderRadius: '8px',
                          }}
                          labelStyle={{ color: 'oklch(0.95 0 0)' }}
                          formatter={(value: number) => [`$${value.toFixed(2)}`, '']}
                        />
                        <Area type="monotone" dataKey="income" stroke="oklch(0.75 0.18 165)" strokeWidth={2} fill="url(#incomeGrad)" name="Income" />
                        <Area type="monotone" dataKey="expense" stroke="oklch(0.7 0.15 250)" strokeWidth={2} fill="url(#expenseGrad)" name="Expense" />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex h-[280px] items-center justify-center text-muted-foreground">
                      No data for this period
                    </div>
                  )}
                </div>

                {/* Category Breakdown */}
                <div className="rounded-xl border border-border bg-card p-6">
                  <h3 className="mb-6 text-lg font-semibold text-foreground">Spending by Category</h3>
                  {pieChartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={280}>
                      <RechartsPie>
                        <Pie
                          data={pieChartData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          paddingAngle={2}
                          dataKey="value"
                        >
                          {pieChartData.map((entry, index) => (
                            <Cell key={`cell-${entry.name}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'oklch(0.17 0.01 260)',
                            border: '1px solid oklch(0.28 0.01 260)',
                            borderRadius: '8px',
                          }}
                          formatter={(value: number) => [`$${value.toFixed(2)}`, '']}
                        />
                        <Legend
                          formatter={(value) => <span style={{ color: 'oklch(0.85 0 0)' }}>{value}</span>}
                        />
                      </RechartsPie>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex h-[280px] items-center justify-center text-muted-foreground">
                      No expense data for this period
                    </div>
                  )}
                </div>

                {/* Daily Spending Pattern */}
                <div className="rounded-xl border border-border bg-card p-6 lg:col-span-2">
                  <h3 className="mb-6 text-lg font-semibold text-foreground">Daily Spending Pattern</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={dailyData}>
                      <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: 'oklch(0.65 0 0)', fontSize: 12 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: 'oklch(0.65 0 0)', fontSize: 12 }} tickFormatter={(v) => `$${v}`} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'oklch(0.17 0.01 260)',
                          border: '1px solid oklch(0.28 0.01 260)',
                          borderRadius: '8px',
                        }}
                        formatter={(value: number) => [`$${value.toFixed(2)}`, 'Spent']}
                        cursor={{ fill: 'oklch(0.25 0.01 260)' }}
                      />
                      <Bar dataKey="amount" fill="oklch(0.75 0.18 165)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Top Spending Categories */}
              <div className="mt-6 rounded-xl border border-border bg-card p-6">
                <h3 className="mb-4 text-lg font-semibold text-foreground">Top Spending Categories</h3>
                <div className="space-y-4">
                  {pieChartData.slice(0, 5).map((cat, index) => {
                    const percentage = totalExpense > 0 ? (cat.value / totalExpense) * 100 : 0
                    return (
                      <div key={cat.name} className="flex items-center gap-4">
                        <div
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: COLORS[index % COLORS.length] }}
                        />
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-foreground">{cat.name}</span>
                            <span className="text-sm text-muted-foreground">{formatCurrency(cat.value)}</span>
                          </div>
                          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-secondary">
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{ 
                                width: `${percentage}%`,
                                backgroundColor: COLORS[index % COLORS.length]
                              }}
                            />
                          </div>
                        </div>
                        <span className="w-12 text-right text-sm text-muted-foreground">
                          {percentage.toFixed(0)}%
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  )
}
