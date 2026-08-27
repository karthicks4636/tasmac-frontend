import ExcelJS from "exceljs";
import { toast } from 'react-toastify';

// Function to check if a row is a "Total" row (case-insensitive)
const isTotalRow = (row) => {
  if (!row) return false;
  
  // Check common total row identifiers
  const totalIdentifiers = ['total', 'grand total', 'sum', 'subtotal', 'total amount'];
  
  // Check all string fields in the row
  return Object.keys(row).some(key => {
    const value = row[key];
    if (typeof value === 'string') {
      const lowerValue = value.toLowerCase().trim();
      return totalIdentifiers.some(identifier => lowerValue.includes(identifier));
    }
    return false;
  });
};

export const exportToExcel = async (columns, allData, pageTitle) => {
  try {
    const sanitizedTitle = pageTitle.replace(/[\/\\\?:\*\[\]]/g, '_').substring(0, 31);
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet(sanitizedTitle);
    // Add title row and merge cells
    const title = `${pageTitle}`;
    worksheet.mergeCells(1, 1, 1, columns.length); // Merge cells from A1 to the last column of the headers
    const titleCell = worksheet.getCell('A1');
    titleCell.value = title;
    titleCell.alignment = { vertical: 'middle', horizontal: 'center' };
    titleCell.border = {
      top: { style: 'thin' },
      left: { style: 'thin' },
      bottom: { style: 'thin' },
      right: { style: 'thin' },
    };
    const headers = columns.map((column) => column.title);
    const headerRow = worksheet.addRow(headers);
    headerRow.eachCell((cell) => {
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' },
      };
    });
    allData.forEach((rowData) => {
      const rowValues = columns.map((column) => {
        let value = rowData[column.field];

        if (typeof value === 'string' && /^-?[\d,]+(\.\d+)?$/.test(value)) {
          // Remove commas and convert to number
          value = Number(value.replace(/,/g, ''));
        } else if (typeof value === 'number') {
          // Already a number, keep as is
        }

        return value;
      });

      const dataRow = worksheet.addRow(rowValues);

      // Apply bold font styling for total rows
      const isTotal = isTotalRow(rowData);
      
      dataRow.eachCell((cell) => {
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' },
        };
        
        // Apply bold font for total rows
        if (isTotal) {
          cell.font = { bold: true };
        }
      });
    });
    const blob = await workbook.xlsx.writeBuffer();
    const url = URL.createObjectURL(new Blob([blob]));
    const link = document.createElement("a");
    link.href = url;
    const currentDate = new Date();
    const istTime = new Date(currentDate.getTime()); // Adjust for local time zone // new Date(currentDate.getTime() + istOffset); // Adjust for IST
    const formattedDate = istTime.toISOString().slice(0, 10).replace(/-/g, ''); // Format: yyyymmdd
    const timestamp = formattedDate + '_' + istTime.toLocaleTimeString('en-IN').replace(/:/g, '-');
    link.setAttribute("download", `${process.env.COMPANY_TITLE}_${pageTitle.replace(/[^a-zA-Z0-9\s_-]/g, '_')}_report${timestamp}.xlsx`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Excel exported successfully');
  } catch (error) {
    console.error("Error exporting to Excel:", error);
  }
};
