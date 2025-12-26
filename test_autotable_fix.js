import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

try {
    const doc = new jsPDF();
    console.log("jsPDF instance created");

    try {
        autoTable(doc, {
            head: [['Header']],
            body: [['Data']]
        });
        console.log("Success: autoTable(doc, options) worked");

        if (doc.lastAutoTable && doc.lastAutoTable.finalY) {
            console.log("Success: doc.lastAutoTable.finalY is accessible: " + doc.lastAutoTable.finalY);
        } else {
            console.log("Warning: doc.lastAutoTable is missing");
        }
    } catch (e) {
        console.log("Error: autoTable(doc, options) failed: " + e.message);
    }

} catch (e) {
    console.log("Runtime Error:", e.message);
}
