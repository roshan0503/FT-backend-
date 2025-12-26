import { getSheetData, appendRow, deleteRow } from '../config/googleSheets.js';

export default class Transaction {
    constructor(data) {
        this.id = data.id;
        this.user_id = data.user_id;
        this.type = data.type;
        this.amount = parseFloat(data.amount);
        this.description = data.description;
        this.date = data.date || new Date().toISOString();
        this.created_at = data.created_at || new Date().toISOString();
    }

    // Create transaction
    static async create(data) {
        const id = Date.now().toString();
        const transaction = new Transaction({ ...data, id });

        await appendRow('Transactions', [
            transaction.id,
            transaction.user_id,
            transaction.type,
            transaction.amount,
            transaction.description,
            transaction.date,
            transaction.created_at,
        ]);

        return transaction;
    }

    // Find all with filters
    static async find(query = {}) {
        const rows = await getSheetData('Transactions');
        const transactions = [];

        for (let i = 1; i < rows.length; i++) {
            const row = rows[i];
            const transaction = new Transaction({
                id: row[0],
                user_id: row[1],
                type: row[2],
                amount: row[3],
                description: row[4],
                date: row[5],
                created_at: row[6],
            });

            // Apply filters
            let match = true;
            if (query.type && transaction.type !== query.type) match = false;
            if (query.user_id && transaction.user_id !== query.user_id) match = false;
            if (query.date) {
                const txDate = new Date(transaction.date);
                if (query.date.$gte && txDate < new Date(query.date.$gte)) match = false;
                if (query.date.$lte && txDate > new Date(query.date.$lte)) match = false;
            }

            if (match) {
                transaction.rowIndex = i + 1; // Store row index for deletion
                transactions.push(transaction);
            }
        }

        return transactions;
    }

    // Find by ID
    static async findById(id) {
        const rows = await getSheetData('Transactions');

        for (let i = 1; i < rows.length; i++) {
            const row = rows[i];
            if (row[0] === id) {
                const transaction = new Transaction({
                    id: row[0],
                    user_id: row[1],
                    type: row[2],
                    amount: row[3],
                    description: row[4],
                    date: row[5],
                    created_at: row[6],
                });
                transaction.rowIndex = i + 1;
                return transaction;
            }
        }
        return null;
    }

    // Delete transaction
    async deleteOne() {
        console.log(`deleteOne called. rowIndex: ${this.rowIndex}`);
        if (this.rowIndex) {
            await deleteRow('Transactions', this.rowIndex);
        } else {
            console.error('ERROR: rowIndex is undefined in deleteOne');
        }
    }

    // Populate user data
    async populate(field) {
        if (field === 'user_id') {
            const User = (await import('./User.js')).default;
            const user = await User.findById(this.user_id);
            if (user) {
                this.user_id = { name: user.name, email: user.email };
            }
        }
        return this;
    }
}
