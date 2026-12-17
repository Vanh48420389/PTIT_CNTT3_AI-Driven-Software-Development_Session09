// Các hàm tiện ích dùng chung cho ứng dụng thư viện sách.

function normalizeCode(value) {
  return String(value || '').trim().toUpperCase();
}

function availableCopies(book, loans) {
  const borrowed = loans.filter(loan => loan.book === book.code && loan.return_date === null).length;
  return book.copies - borrowed;
}

function formatBookLine(book, loans) {
  const remaining = availableCopies(book, loans);
  return `${book.code} | ${book.name} | ${book.author} | còn ${remaining}/${book.copies}`;
}

function nextLoanCode(loans) {
  const maxNum = loans.reduce((max, loan) => {
    const match = String(loan.code || '').match(/(\d+)$/);
    const num = match ? Number(match[1]) : 0;
    return num > max ? num : max;
  }, 0);
  return 'PM' + String(maxNum + 1).padStart(3, '0');
}

function activeLoansOfReader(loans, readerCode) {
  return loans.filter(loan => loan.reader === readerCode && loan.return_date === null);
}

function getOverdueLoans(loans, currentDate) {
  return loans.filter(loan => loan.return_date === null && loan.due_date < currentDate);
}

function normalizeSearchText(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .trim();
}

module.exports = {
  normalizeCode,
  availableCopies,
  formatBookLine,
  nextLoanCode,
  activeLoansOfReader,
  getOverdueLoans,
  normalizeSearchText,
};
