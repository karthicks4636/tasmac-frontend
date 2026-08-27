import ExcelJS from "exceljs";
import { toast } from 'react-toastify';

export const exportBulkReportToExcel = async (p_reportId, p_districtId, p_startDate) => {
  try {
    toast.info('Generating bulk report... This may take a few moments.');
    
    const response = await fetch('https://dashboardapi-uat.tasmace2e.in/api/data/bulk-download', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        p_reportId,
        p_districtId,
        p_startDate
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    // Check if response is JSON (error case) or Excel file
    const contentType = response.headers.get('content-type');
    
    if (contentType && contentType.includes('application/json')) {
      // Handle JSON response (error case)
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to generate report');
    }

    // Handle Excel file response
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    
    // Get filename from Content-Disposition header or generate one
    const contentDisposition = response.headers.get('content-disposition');
    let filename = `district_${p_districtId}_report.xlsx`;
    
    if (contentDisposition) {
      const filenameMatch = contentDisposition.match(/filename="(.+)"/);
      if (filenameMatch) {
        filename = filenameMatch[1];
      }
    }
    
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Clean up URL object
    URL.revokeObjectURL(url);
    
    toast.success('Bulk report downloaded successfully!');
    
  } catch (error) {
    console.error('Error downloading bulk report:', error);
    toast.error(error.message || 'Failed to download bulk report');
    throw error; // Re-throw to handle in calling component
  }
};

// Enhanced export function with additional parameters for dynamic reports
export const exportDynamicReportToExcel = async (reportId, districtId, startDate, regionId = null) => {
  try {
    toast.info('Generating dynamic report... This may take a few moments.');
    
    const requestBody = {
      p_reportId: reportId,
      p_districtId: districtId,
      p_startDate: startDate
    };

    // Add regionId if provided
    if (regionId) {
      requestBody.p_regionId = regionId;
    }

    console.log('Exporting with parameters:', requestBody);

    const response = await fetch('https://dashboardapi-uat.tasmace2e.in/api/data/bulk-download', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Server response error:', errorText);
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    // Check if response is JSON (error case) or Excel file
    const contentType = response.headers.get('content-type');
    
    if (contentType && contentType.includes('application/json')) {
      // Handle JSON response (error case)
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to generate dynamic report');
    }

    // Handle Excel file response
    const blob = await response.blob();
    
    // Check if blob is valid
    if (blob.size === 0) {
      throw new Error('Received empty file from server');
    }
    
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    
    // Get filename from Content-Disposition header or generate one
    const contentDisposition = response.headers.get('content-disposition');
    let filename = `dynamic_report_${reportId}_${districtId}.xlsx`;
    
    if (contentDisposition) {
      const filenameMatch = contentDisposition.match(/filename="(.+)"/);
      if (filenameMatch) {
        filename = filenameMatch[1];
      }
    }
    
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Clean up URL object
    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 100);
    
    toast.success('Dynamic report downloaded successfully!');
    
  } catch (error) {
    console.error('Error downloading dynamic report:', error);
    toast.error(error.message || 'Failed to download dynamic report');
    throw error;
  }
};

// Alternative export function that uses API 210 and creates Excel from response data
export const exportDynamicReportFromAPI210 = async (reportId, districtId, startDate, regionId = null) => {
  try {
    toast.info('Generating report from API data...');
    
    const requestBody = {
      p_reportId: reportId,
      p_districtId: districtId,
      p_startDate: startDate
    };

    if (regionId) {
      requestBody.p_regionId = regionId;
    }

    // Fetch data from API 210
    const response = await fetch('https://dashboardapi-uat.tasmace2e.in/api/data/fetch-dynamic-data', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        apiId: 210,
        params: requestBody
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    
    if (!data.data || !data.data[1]) {
      throw new Error('No data available for export');
    }

    // Create Excel workbook
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Report Data');
    
    // Get headers and data
    const headers = JSON.parse(data.data[0][0].reportHeaders);
    const rowData = data.data[1];
    
    // Add headers
    const headerRow = worksheet.addRow(headers.map(header => header.title));
    headerRow.eachCell((cell) => {
      cell.font = { bold: true };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE6E6FA' }
      };
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' },
      };
    });
    
    // Add data rows
    rowData.forEach((row) => {
      const rowValues = headers.map(header => row[header.field]);
      const dataRow = worksheet.addRow(rowValues);
      
      dataRow.eachCell((cell) => {
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' },
        };
      });
    });
    
    // Auto-fit columns
    worksheet.columns.forEach(column => {
      let maxLength = 0;
      column.eachCell({ includeEmpty: true }, (cell) => {
        const columnLength = cell.value ? cell.value.toString().length : 10;
        if (columnLength > maxLength) {
          maxLength = columnLength;
        }
      });
      column.width = Math.min(maxLength + 2, 50);
    });
    
    // Generate blob and download
    const blob = await workbook.xlsx.writeBuffer();
    const url = URL.createObjectURL(new Blob([blob]));
    const link = document.createElement("a");
    link.href = url;
    
    const currentDate = new Date();
    const formattedDate = currentDate.toISOString().slice(0, 10).replace(/-/g, '');
    const timestamp = formattedDate + '_' + currentDate.toLocaleTimeString('en-IN').replace(/:/g, '-');
    link.setAttribute("download", `Report_${reportId}_${districtId}_${timestamp}.xlsx`);
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Clean up
    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 100);
    
    toast.success('Excel report generated successfully!');
    
  } catch (error) {
    console.error("Error generating Excel from API data:", error);
    toast.error('Failed to generate Excel report');
    throw error;
  }
};

// Keep your existing exportToExcel for other tables
export const exportToExcel = async (columns, allData, pageTitle) => {
  try {
    const sanitizedTitle = pageTitle.replace(/[\/\\\?:\*\[\]]/g, '_').substring(0, 31);
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet(sanitizedTitle);
    
    // Add title row and merge cells
    const title = `${pageTitle}`;
    worksheet.mergeCells(1, 1, 1, columns.length);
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
          value = Number(value.replace(/,/g, ''));
        } else if (typeof value === 'number') {
          // Already a number, keep as is
        }

        return value;
      });

      const dataRow = worksheet.addRow(rowValues);
      dataRow.eachCell((cell) => {
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' },
        };
      });
    });
    
    const blob = await workbook.xlsx.writeBuffer();
    const url = URL.createObjectURL(new Blob([blob]));
    const link = document.createElement("a");
    link.href = url;
    const currentDate = new Date();
    const formattedDate = currentDate.toISOString().slice(0, 10).replace(/-/g, '');
    const timestamp = formattedDate + '_' + currentDate.toLocaleTimeString('en-IN').replace(/:/g, '-');
    link.setAttribute("download", `${process.env.COMPANY_TITLE}_${pageTitle.replace(/[^a-zA-Z0-9\s_-]/g, '_')}_report${timestamp}.xlsx`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Excel exported successfully');
  } catch (error) {
    console.error("Error exporting to Excel:", error);
    toast.error('Failed to export Excel');
    throw error;
  }
};