import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

try {
    const doc = new jsPDF();
    console.log("jsPDF instance created");

    if (typeof doc.autoTable === 'function') {
        console.log("autoTable is available on doc instance");
        doc.autoTable({
            head: [['Header']],
            body: [['Data']]
        });
        console.log("autoTable executed successfully");
    } else {
        console.log("ERROR: doc.autoTable is NOT a function");
    }
} catch (e) {
    console.log("Runtime Error:", e.message);
}
