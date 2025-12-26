import { google } from 'googleapis';
import dotenv from 'dotenv';

dotenv.config();

const auth = new google.auth.GoogleAuth({
    credentials: {
        client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
        private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    },
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
});

const sheets = google.sheets({ version: 'v4', auth });
const SPREADSHEET_ID = process.env.GOOGLE_SHEET_ID;

// Helper function to get all rows from a sheet
export const getSheetData = async (sheetName) => {
    try {
        const response = await sheets.spreadsheets.values.get({
            spreadsheetId: SPREADSHEET_ID,
            range: `${sheetName}!A:Z`,
        });
        return response.data.values || [];
    } catch (error) {
        console.error(`Error reading ${sheetName}:`, error);
        throw error;
    }
};

// Helper function to append a row
export const appendRow = async (sheetName, values) => {
    try {
        await sheets.spreadsheets.values.append({
            spreadsheetId: SPREADSHEET_ID,
            range: `${sheetName}!A:Z`,
            valueInputOption: 'USER_ENTERED',
            resource: { values: [values] },
        });
    } catch (error) {
        console.error(`Error appending to ${sheetName}:`, error);
        throw error;
    }
};

// Helper function to update a row
export const updateRow = async (sheetName, rowIndex, values) => {
    try {
        await sheets.spreadsheets.values.update({
            spreadsheetId: SPREADSHEET_ID,
            range: `${sheetName}!A${rowIndex}:Z${rowIndex}`,
            valueInputOption: 'USER_ENTERED',
            resource: { values: [values] },
        });
    } catch (error) {
        console.error(`Error updating ${sheetName}:`, error);
        throw error;
    }
};

// Helper function to delete a row
export const deleteRow = async (sheetName, rowIndex) => {
    try {
        console.log(`Attempting to delete row ${rowIndex} from ${sheetName}`);
        const sheetId = await getSheetId(sheetName);
        console.log(`Found sheetId: ${sheetId}`);

        await sheets.spreadsheets.batchUpdate({
            spreadsheetId: SPREADSHEET_ID,
            resource: {
                requests: [{
                    deleteDimension: {
                        range: {
                            sheetId: sheetId,
                            dimension: 'ROWS',
                            startIndex: rowIndex - 1,
                            endIndex: rowIndex,
                        },
                    },
                }],
            },
        });
        console.log(`Row ${rowIndex} deleted successfully`);
    } catch (error) {
        console.error(`Error deleting from ${sheetName}:`, error);
        throw error;
    }
};

// Get sheet ID by name
const getSheetId = async (sheetName) => {
    const response = await sheets.spreadsheets.get({
        spreadsheetId: SPREADSHEET_ID,
    });
    const sheet = response.data.sheets.find(s => s.properties.title === sheetName);
    return sheet?.properties?.sheetId || 0;
};

export { sheets, SPREADSHEET_ID };
