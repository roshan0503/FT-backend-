import asyncHandler from 'express-async-handler';
import Transaction from '../models/Transaction.js';

// Create new transaction
export const createTransaction = asyncHandler(async (req, res) => {
    const { type, amount, description } = req.body;

    const transaction = await Transaction.create({
        user_id: req.user.id,
        type,
        amount,
        description,
        date: new Date().toISOString()
    });

    res.status(201).json(transaction);
});

// Get all transactions with filters
export const getTransactions = asyncHandler(async (req, res) => {
    const { type, user_id, from, to, page = 1, limit = 20 } = req.query;

    let query = {};
    if (type) query.type = type;
    if (user_id) query.user_id = user_id;
    if (from || to) {
        query.date = {};
        if (from) query.date.$gte = from;
        if (to) query.date.$lte = to;
    }

    let transactions = await Transaction.find(query);

    // Populate user data
    transactions = await Promise.all(
        transactions.map(t => t.populate('user_id'))
    );

    // Sort by date descending
    transactions.sort((a, b) => new Date(b.date) - new Date(a.date));

    // Pagination
    const skip = (page - 1) * limit;
    const paginatedTransactions = transactions.slice(skip, skip + parseInt(limit));

    res.json({
        transactions: paginatedTransactions,
        currentPage: parseInt(page),
        totalPages: Math.ceil(transactions.length / limit),
        totalTransactions: transactions.length
    });
});

// Delete transaction
export const deleteTransaction = asyncHandler(async (req, res) => {
    console.log(`Delete request for ID: ${req.params.id}`);
    const transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
        console.log('Transaction not found in DB');
        res.status(404);
        throw new Error('Transaction not found');
    }

    console.log(`Found transaction. User ID: ${transaction.user_id}, Row Index: ${transaction.rowIndex}`);
    await transaction.deleteOne();
    console.log('Transaction deleted successfully');
    res.json({ message: 'Transaction removed' });
});
