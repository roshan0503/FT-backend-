import asyncHandler from 'express-async-handler';
import Transaction from '../models/Transaction.js';
import { getMonthRange } from '../utils/dateHelpers.js';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import ExcelJS from 'exceljs';

// @desc    Generate PDF report
// @route   GET /api/report/pdf
// @access  Private
export const generatePDFReport = asyncHandler(async (req, res) => {
    const { month, year } = req.query;
    const { startDate, endDate } = getMonthRange(parseInt(month), parseInt(year));

    // Get transactions (returns array of Transaction instances)
    let transactions = await Transaction.find({
        date: { $gte: startDate, $lte: endDate }
    });

    // Manual populate and sort
    await Promise.all(transactions.map(t => t.populate('user_id')));
    transactions.sort((a, b) => new Date(b.date) - new Date(a.date));

    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text('Finance Tracker Report', 14, 22);
    doc.setFontSize(11);
    doc.text(`Period: ${month}/${year}`, 14, 32);

    const tableData = transactions.map(t => [
        new Date(t.date).toLocaleDateString(),
        t.user_id.name,
        t.type,
        `Rs. ${t.amount.toFixed(2)}`,
        t.description
    ]);

    autoTable(doc, {
        head: [['Date', 'Founder', 'Type', 'Amount', 'Description']],
        body: tableData,
        startY: 40
    });

    const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const totalExpense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);

    doc.text(`Total Income: Rs. ${totalIncome.toFixed(2)}`, 14, doc.lastAutoTable.finalY + 10);
    doc.text(`Total Expense: Rs. ${totalExpense.toFixed(2)}`, 14, doc.lastAutoTable.finalY + 20);
    doc.text(`Net Profit: Rs. ${(totalIncome - totalExpense).toFixed(2)}`, 14, doc.lastAutoTable.finalY + 30);

    const pdfBuffer = Buffer.from(doc.output('arraybuffer'));

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=report-${month}-${year}.pdf`);
    res.send(pdfBuffer);
});

// @desc    Generate Excel report
// @route   GET /api/report/excel
// @access  Private
export const generateExcelReport = asyncHandler(async (req, res) => {
    const { month, year } = req.query;
    const { startDate, endDate } = getMonthRange(parseInt(month), parseInt(year));

    // Get transactions
    let transactions = await Transaction.find({
        date: { $gte: startDate, $lte: endDate }
    });

    // Manual populate and sort
    await Promise.all(transactions.map(t => t.populate('user_id')));
    transactions.sort((a, b) => new Date(b.date) - new Date(a.date));

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Transactions');

    worksheet.columns = [
        { header: 'Date', key: 'date', width: 15 },
        { header: 'Founder', key: 'founder', width: 20 },
        { header: 'Type', key: 'type', width: 10 },
        { header: 'Amount', key: 'amount', width: 15 },
        { header: 'Description', key: 'description', width: 30 }
    ];

    transactions.forEach(t => {
        worksheet.addRow({
            date: new Date(t.date).toLocaleDateString(),
            founder: t.user_id.name,
            type: t.type,
            amount: t.amount,
            description: t.description
        });
    });

    const buffer = await workbook.xlsx.writeBuffer();

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=report-${month}-${year}.xlsx`);
    res.send(buffer);
});
