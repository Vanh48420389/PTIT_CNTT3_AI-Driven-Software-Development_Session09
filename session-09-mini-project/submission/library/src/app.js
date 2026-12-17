// Thư viện câu lạc bộ đọc sách. Chạy: node src/app.js <lệnh> [tham số]
// Hợp đồng các lệnh (kết quả in ra, câu lỗi, mã thoát): docs/contract.md.
const { readData, writeData } = require('./store');
const { today, addDays, daysBetween, formatDate } = require('./dates');
const {
  normalizeCode,
  availableCopies,
  formatBookLine,
  nextLoanCode,
  activeLoansOfReader,
  getOverdueLoans,
  normalizeSearchText,
} = require('./helpers');

const USAGE = [
  'Cách dùng:',
  '  node src/app.js books                           danh sách sách và số bản còn',
  '  node src/app.js borrow <mã sách> <mã bạn đọc>   tạo phiếu mượn, hạn trả sau 14 ngày',
  '  node src/app.js return <mã phiếu>               trả sách',
  '  node src/app.js overdue                         phiếu quá hạn chưa trả',
  '  node src/app.js search <từ khóa>                tìm sách theo tên hoặc tác giả không dấu',
];

function handleBooks() {
  const books = readData('books');
  const loans = readData('loans');
  const lines = books.map(book => formatBookLine(book, loans));
  return { code: 0, lines };
}

function handleBorrow(params) {
  const rawBook = String(params[1] || '').trim();
  const rawReader = String(params[2] || '').trim();
  if (!rawBook || !rawReader) {
    return { code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] };
  }

  const books = readData('books');
  const readers = readData('readers');
  const loans = readData('loans');

  const bookCode = normalizeCode(rawBook);
  const book = books.find(item => item.code === bookCode);
  if (!book) {
    return { code: 1, errors: [`Không có sách ${rawBook}`] };
  }

  const readerCode = normalizeCode(rawReader);
  const reader = readers.find(item => item.code === readerCode);
  if (!reader) {
    return { code: 1, errors: [`Không có bạn đọc ${rawReader}`] };
  }

  const borrowDate = today();
  const readerHasOverdue = getOverdueLoans(loans, borrowDate).some(loan => loan.reader === reader.code);
  if (readerHasOverdue) {
    return { code: 1, errors: [`${reader.code} có sách quá hạn, cần trả trước khi mượn`] };
  }

  if (activeLoansOfReader(loans, reader.code).length >= 3) {
    return { code: 1, errors: [`${reader.code} đang mượn 3 cuốn, không mượn thêm được`] };
  }

  if (availableCopies(book, loans) <= 0) {
    return { code: 1, errors: [`Sách ${book.code} đã hết bản`] };
  }

  const dueDate = addDays(borrowDate, 14);
  const code = nextLoanCode(loans);
  loans.push({
    code,
    book: book.code,
    reader: reader.code,
    borrow_date: borrowDate,
    due_date: dueDate,
    return_date: null,
  });
  writeData('loans', loans);
  return {
    code: 0,
    lines: [`Đã tạo phiếu ${code}: ${book.code} cho ${reader.code}, hạn trả ${formatDate(dueDate)}`],
  };
}

function handleReturn(params) {
  const rawCode = String(params[1] || '').trim();
  if (!rawCode) {
    return { code: 1, errors: ['Cách dùng: node src/app.js return <mã phiếu>'] };
  }

  const loans = readData('loans');
  const loanCode = normalizeCode(rawCode);
  const loan = loans.find(item => item.code === loanCode);
  if (!loan) {
    return { code: 1, errors: [`Không có phiếu ${rawCode}`] };
  }

  if (loan.return_date !== null) {
    return { code: 1, errors: [`Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}`] };
  }

  const returnDate = today();
  loan.return_date = returnDate;
  writeData('loans', loans);

  const lateDays = daysBetween(loan.due_date, returnDate);
  const suffix = lateDays > 0 ? ` (trễ ${lateDays} ngày)` : '';
  return {
    code: 0,
    lines: [`Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}${suffix}`],
  };
}

function handleOverdue() {
  const loans = readData('loans');
  const currentDate = today();
  const overdue = getOverdueLoans(loans, currentDate).slice().sort((a, b) => {
    return a.due_date.localeCompare(b.due_date) || a.code.localeCompare(b.code);
  });

  if (overdue.length === 0) {
    return { code: 0, lines: ['Không có phiếu quá hạn'] };
  }

  const lines = overdue.map(loan => {
    const lateDays = daysBetween(loan.due_date, currentDate);
    return `${loan.code} | ${loan.book} | ${loan.reader} | hạn ${formatDate(loan.due_date)} | trễ ${lateDays} ngày`;
  });
  return { code: 0, lines };
}

function handleSearch(params) {
  const rawQuery = params.slice(1).join(' ').trim();
  if (!rawQuery) {
    return { code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] };
  }

  const query = normalizeSearchText(rawQuery);
  const books = readData('books');
  const loans = readData('loans');
  const matched = books.filter(book => {
    return normalizeSearchText(book.name).includes(query)
      || normalizeSearchText(book.author).includes(query);
  });

  if (matched.length === 0) {
    return { code: 0, lines: [`Không tìm thấy sách với từ khóa "${rawQuery}"`] };
  }

  const lines = matched.map(book => {
    const status = availableCopies(book, loans) > 0 ? 'còn' : 'hết';
    return `${formatBookLine(book, loans)} | ${status}`;
  });
  return { code: 0, lines };
}

// Chạy một lệnh. params: mảng chữ sau "node src/app.js", ví dụ ['borrow', 'S03', 'BD05'].
// Trả { code: mã thoát, lines: các dòng in ra màn hình (console.log), errors: các dòng báo lỗi (console.error) }.
function run(params) {
  const args = Array.isArray(params) ? params : [];
  const command = args[0];
  if (command === 'books') return handleBooks();
  if (command === 'borrow') return handleBorrow(args);
  if (command === 'return') return handleReturn(args);
  if (command === 'overdue') return handleOverdue();
  if (command === 'search') return handleSearch(args);
  return { code: 1, errors: USAGE };
}

if (require.main === module) {
  const result = run(process.argv.slice(2));
  if (result.lines) console.log(result.lines.join('\n'));
  if (result.errors) console.error(result.errors.join('\n'));
  process.exitCode = result.code;
}

module.exports = { run, USAGE };
