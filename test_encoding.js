import { jsPDF } from 'jspdf';
import fs from 'fs';

const doc = new jsPDF();

// Test 1: Rupee Symbol
try {
    doc.text('Test 1 with Rupee: ₹1000', 10, 10);
    console.log("Added text with Rupee symbol");
} catch (e) {
    console.log("Error adding Rupee symbol:", e.message);
}

// Test 2: 'Rs.' replacement
try {
    doc.text('Test 2 with Rs.: Rs. 1000', 10, 20);
    console.log("Added text with Rs.");
} catch (e) {
    console.log("Error adding Rs.:", e.message);
}

const buffer = Buffer.from(doc.output('arraybuffer'));
fs.writeFileSync('test_output.pdf', buffer);
console.log("PDF generated. Check content.");
