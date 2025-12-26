import bcrypt from 'bcryptjs';
import { getSheetData, appendRow, updateRow } from '../config/googleSheets.js';

// User model using Google Sheets
export default class User {
    constructor(data) {
        this.id = data.id;
        this.name = data.name;
        this.email = data.email;
        this.password = data.password;
        this.role = data.role || 'admin';
        this.created_at = data.created_at || new Date().toISOString();
    }

    // Find user by email
    static async findOne(query) {
        const rows = await getSheetData('Users');
        const headers = rows[0];

        for (let i = 1; i < rows.length; i++) {
            const row = rows[i];
            const user = {
                id: row[0],
                name: row[1],
                email: row[2],
                password: row[3],
                role: row[4],
                created_at: row[5],
            };

            if (query.email && user.email === query.email) {
                return new User(user);
            }
            if (query.id && user.id === query.id) {
                return new User(user);
            }
        }
        return null;
    }

    // Count documents
    static async countDocuments() {
        const rows = await getSheetData('Users');
        return rows.length - 1; // Exclude header
    }

    // Create new user
    static async create(userData) {
        const id = Date.now().toString();
        const hashedPassword = await bcrypt.hash(userData.password, 10);

        const user = new User({
            id,
            name: userData.name,
            email: userData.email,
            password: hashedPassword,
            role: 'admin',
            created_at: new Date().toISOString(),
        });

        await appendRow('Users', [
            user.id,
            user.name,
            user.email,
            user.password,
            user.role,
            user.created_at,
        ]);

        return user;
    }

    // Compare password
    async matchPassword(enteredPassword) {
        return await bcrypt.compare(enteredPassword, this.password);
    }

    // Select without password
    static async findById(id) {
        const user = await User.findOne({ id });
        if (user) {
            user.password = undefined;
        }
        return user;
    }
}
