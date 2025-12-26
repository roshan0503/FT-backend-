import express from 'express';
import { createTransaction, getTransactions, deleteTransaction } from '../controllers/transactionController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
    .post(protect, createTransaction)
    .get(protect, getTransactions);

router.delete('/:id', protect, deleteTransaction);

export default router;
