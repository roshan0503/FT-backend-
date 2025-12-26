import express from 'express';
import { generatePDFReport, generateExcelReport } from '../controllers/reportController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/pdf', protect, generatePDFReport);
router.get('/excel', protect, generateExcelReport);

export default router;
