const ExcelJS = require('exceljs');

exports.generateExcel = async (rows) => {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Report');

  sheet.columns = [
    { header: 'Order Number', key: 'orderNumber', width: 20 },
    { header: 'Total', key: 'total', width: 15 },
    { header: 'Status', key: 'status', width: 15 },
    { header: 'Payment', key: 'paymentStatus', width: 15 },
    { header: 'Date', key: 'createdAt', width: 20 }
  ];

  rows.forEach(row => {
    sheet.addRow({
      orderNumber: row.orderNumber,
      total: row.total,
      status: row.status,
      paymentStatus: row.paymentStatus,
      createdAt: row.createdAt
    });
  });

  return workbook.xlsx.writeBuffer();
};
