import asyncHandler from 'express-async-handler';
import Transaction from '../models/Transaction.js';

export const getDashboardSummary = asyncHandler(async (req, res) => {
    const now = new Date();

    // Today
    const todayStart = new Date(now.setHours(0, 0, 0, 0)).toISOString();
    const todayEnd = new Date(now.setHours(23, 59, 59, 999)).toISOString();

    // Week
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - 7);

    // Month
    const monthStart = new Date();
    monthStart.setMonth(monthStart.getMonth() - 1);

    // Get all transactions
    const allTransactions = await Transaction.find({});

    // Calculate totals
    const calculateTotals = (transactions, startDate, endDate) => {
        const filtered = transactions.filter(t => {
            const txDate = new Date(t.date);
            return txDate >= new Date(startDate) && txDate <= new Date(endDate || Date.now());
        });

        const income = filtered.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
        const expense = filtered.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);

        return { income, expense };
    };

    const today = calculateTotals(allTransactions, todayStart, todayEnd);
    const week = calculateTotals(allTransactions, weekStart.toISOString());
    const month = calculateTotals(allTransactions, monthStart.toISOString());

    // Monthly data for chart (last 12 months)
    const monthlyData = [];
    for (let i = 11; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const monthNum = date.getMonth() + 1;
        const year = date.getFullYear();

        const monthTransactions = allTransactions.filter(t => {
            const txDate = new Date(t.date);
            return txDate.getMonth() + 1 === monthNum && txDate.getFullYear() === year;
        });

        const income = monthTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
        const expense = monthTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);

        if (income > 0 || expense > 0) {
            monthlyData.push({
                _id: { year, month: monthNum, type: 'income' },
                total: income
            });
            monthlyData.push({
                _id: { year, month: monthNum, type: 'expense' },
                total: expense
            });
        }
    }

    res.json({
        today,
        week,
        month: {
            ...month,
            profit: month.income - month.expense
        },
        monthlyData
    });
});
