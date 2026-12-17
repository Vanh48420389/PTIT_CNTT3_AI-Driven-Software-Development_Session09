# Kế hoạch triển khai: Thư viện câu lạc bộ đọc sách

**Spec:** `docs/specs/library.md`

Triển khai tuần tự 6 task nhỏ bằng Node.js thuần CommonJS, đọc/ghi dữ liệu qua `src/store.js`, tính ngày qua `src/dates.js`, không sửa `data/`, `test/contract.test.js`, `docs/contract.md`, `scripts/try.js` hay `package.json`, không cài gói npm và không tự commit.

### Task 1: Tạo tiện ích sách và lệnh books

**Files:**
- Create: `src/helpers.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData` từ `src/store.js`; `run`, `USAGE` từ `src/app.js`
- Produces: `normalizeCode`, `availableCopies`, `formatBookLine` trong `src/helpers.js`; `handleBooks` trong `src/app.js`

**Steps:**
1. Tạo `src/helpers.js` với ba hàm thuần:
   - `normalizeCode(value)`: bỏ khoảng trắng hai đầu và chuyển chữ hoa (`String(value || '').trim().toUpperCase()`).
   - `availableCopies(book, loans)`: trả `book.copies` trừ số phiếu trong `loans` có `loan.book === book.code` và `loan.return_date === null`.
   - `formatBookLine(book, loans)`: trả chuỗi `${book.code} | ${book.name} | ${book.author} | còn ${availableCopies(book, loans)}/${book.copies}`.
2. Trong `src/app.js`, thêm hàm `handleBooks()` đọc `books` và `loans` bằng `readData`, trả `{ code: 0, lines: books.map(book => formatBookLine(book, loans)) }`.
3. Cập nhật `run(params)` trong `src/app.js` để điều phối lệnh `books` tới `handleBooks()`, giữ mặc định trả `{ code: 1, errors: USAGE }` cho trường hợp thiếu lệnh hoặc lệnh lạ.
4. Chạy các lệnh kiểm sau (phủ tiêu chí 1 và 19 của spec):
   - Run: `node scripts/try.js books`
   - Expected:
```text
S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2
S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1
S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3
S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2
S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1
S06 | Git cho người mới | Vũ Đức Anh | còn 1/2
S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1
S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2
mã thoát 0
```
   - Run: `node scripts/try.js unknown`
   - Expected: in dòng đầu `Cách dùng:` và kết thúc `mã thoát 1`
5. Dừng lại để người làm đọc `git diff` và `git status --short`.

### Task 2: Lệnh borrow tạo phiếu và kiểm mã tồn tại

**Files:**
- Modify: `src/helpers.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `normalizeCode` từ Task 1 (`src/helpers.js`); `readData`, `writeData` từ `src/store.js`; `today`, `addDays`, `formatDate` từ `src/dates.js`
- Produces: `nextLoanCode` trong `src/helpers.js`; `handleBorrow` trong `src/app.js`

**Steps:**
1. Thêm `nextLoanCode(loans)` vào `src/helpers.js`: tìm số lớn nhất từ các mã dạng `PMxxx` trong `loans` (mặc định 0 nếu danh sách rỗng), cộng 1 và định dạng đủ 3 chữ số với `padStart(3, '0')` (ví dụ `PM009` → `PM010`).
2. Thêm `handleBorrow(params)` vào `src/app.js`:
   - Kiểm bước 1: lấy `rawBook = String(params[1] || '').trim()` và `rawReader = String(params[2] || '').trim()`. Nếu thiếu một trong hai, trả `{ code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] }`.
   - Đọc `books`, `readers`, `loans` bằng `readData`.
   - Kiểm bước 2: tìm sách khớp `normalizeCode(rawBook)`. Không thấy thì trả `{ code: 1, errors: [`Không có sách ${rawBook}`] }`.
   - Kiểm bước 3: tìm bạn đọc khớp `normalizeCode(rawReader)`. Không thấy thì trả `{ code: 1, errors: [`Không có bạn đọc ${rawReader}`] }`.
   - Tạo phiếu mới `{ code: nextLoanCode(loans), book: book.code, reader: reader.code, borrow_date: borrowDate, due_date: dueDate, return_date: null }` với `borrowDate = today()` và `dueDate = addDays(borrowDate, 14)`, ghi lại `loans` bằng `writeData`, trả `{ code: 0, lines: [`Đã tạo phiếu ${code}: ${book.code} cho ${reader.code}, hạn trả ${formatDate(dueDate)}`] }`.
3. Nối nhánh `borrow` trong `run(params)` tới `handleBorrow(params)`.
4. Chạy các lệnh kiểm sau (phủ tiêu chí 2, 3, 4, 5, 6, 7 của spec):
   - Run: `node scripts/try.js borrow S03 BD05`
   - Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `mã thoát 0`
   - Run: `node scripts/try.js borrow S03 BD05 + books`
   - Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`, dòng `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3` và `mã thoát 0`
   - Run: `node scripts/try.js borrow s03 bd05`
   - Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `mã thoát 0`
   - Run: `node scripts/try.js borrow S01`
   - Expected: `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` và `mã thoát 1`
   - Run: `node scripts/try.js borrow s99 BD01`
   - Expected: `Không có sách s99` và `mã thoát 1`
   - Run: `node scripts/try.js borrow S01 bd09`
   - Expected: `Không có bạn đọc bd09` và `mã thoát 1`
5. Dừng lại để người làm đọc `git diff` và `git status --short`.

### Task 3: Bổ sung ba quy định mượn cho lệnh borrow

**Files:**
- Modify: `src/helpers.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `availableCopies` từ Task 1 (`src/helpers.js`); `handleBorrow` từ Task 2 (`src/app.js`); `today` từ `src/dates.js`
- Produces: `getOverdueLoans`, `activeLoansOfReader` trong `src/helpers.js`

**Steps:**
1. Thêm hai hàm vào `src/helpers.js`:
   - `activeLoansOfReader(loans, readerCode)`: lọc các phiếu có `loan.reader === readerCode` và `loan.return_date === null`.
   - `getOverdueLoans(loans, currentDate)`: lọc các phiếu có `loan.return_date === null` và `loan.due_date < currentDate` (phiếu có `due_date === currentDate` chưa quá hạn).
2. Trong `handleBorrow(params)` của `src/app.js`, chèn ba kiểm tra đúng thứ tự 4 → 5 → 6 ngay sau bước tìm bạn đọc và trước khi ghi dữ liệu:
   - Bước 4 (quá hạn): nếu `getOverdueLoans(loans, borrowDate).some(loan => loan.reader === reader.code)` thì trả `{ code: 1, errors: [`${reader.code} có sách quá hạn, cần trả trước khi mượn`] }`.
   - Bước 5 (giới hạn 3 cuốn): nếu `activeLoansOfReader(loans, reader.code).length >= 3` thì trả `{ code: 1, errors: [`${reader.code} đang mượn 3 cuốn, không mượn thêm được`] }`.
   - Bước 6 (hết bản): nếu `availableCopies(book, loans) <= 0` thì trả `{ code: 1, errors: [`Sách ${book.code} đã hết bản`] }`.
3. Chạy các lệnh kiểm sau (phủ tiêu chí 8, 9, 10, 11 của spec):
   - Run: `node scripts/try.js borrow S02 BD04`
   - Expected: `BD04 có sách quá hạn, cần trả trước khi mượn` và `mã thoát 1`
   - Run: `node scripts/try.js borrow S02 BD03`
   - Expected: `BD03 đang mượn 3 cuốn, không mượn thêm được` và `mã thoát 1`
   - Run: `node scripts/try.js borrow S02 BD05`
   - Expected: `Sách S02 đã hết bản` và `mã thoát 1`
   - Run: `node scripts/try.js borrow S02 BD05 + books`
   - Expected: `Sách S02 đã hết bản`, dòng `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` và `mã thoát 0`
4. Dừng lại để người làm đọc `git diff` và `git status --short`.

### Task 4: Lệnh return trả sách đúng hạn và trễ hạn

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `normalizeCode` từ Task 1 (`src/helpers.js`); `readData`, `writeData` từ `src/store.js`; `today`, `daysBetween`, `formatDate` từ `src/dates.js`
- Produces: `handleReturn` trong `src/app.js`

**Steps:**
1. Thêm `handleReturn(params)` vào `src/app.js`:
   - Kiểm bước 1: lấy `rawCode = String(params[1] || '').trim()`. Nếu rỗng thì trả `{ code: 1, errors: ['Cách dùng: node src/app.js return <mã phiếu>'] }`.
   - Đọc `loans` bằng `readData`, tìm phiếu khớp `normalizeCode(rawCode)`.
   - Kiểm bước 2: không thấy thì trả `{ code: 1, errors: [`Không có phiếu ${rawCode}`] }`.
   - Kiểm bước 3: nếu `loan.return_date !== null` thì trả `{ code: 1, errors: [`Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}`] }`.
   - Cập nhật `loan.return_date = today()`, lưu `loans` bằng `writeData`.
   - Tính `lateDays = daysBetween(loan.due_date, loan.return_date)`. Nếu `lateDays > 0` in `Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader} (trễ ${lateDays} ngày)`, ngược lại in `Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}`, mã thoát 0.
2. Nối nhánh `return` trong `run(params)` tới `handleReturn(params)`.
3. Chạy các lệnh kiểm sau (phủ tiêu chí 12, 13, 14, 15, 16 của spec):
   - Run: `node scripts/try.js return pm004`
   - Expected: `Đã trả phiếu PM004: S03 của BD03` và `mã thoát 0`
   - Run: `node scripts/try.js return PM003`
   - Expected: `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` và `mã thoát 0`
   - Run: `node scripts/try.js return`
   - Expected: `Cách dùng: node src/app.js return <mã phiếu>` và `mã thoát 1`
   - Run: `node scripts/try.js return PM999`
   - Expected: `Không có phiếu PM999` và `mã thoát 1`
   - Run: `node scripts/try.js return PM001`
   - Expected: `Phiếu PM001 đã trả ngày 02/12/2026` và `mã thoát 1`
4. Dừng lại để người làm đọc `git diff` và `git status --short`.

### Task 5: Lệnh overdue liệt kê phiếu quá hạn

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `getOverdueLoans` từ Task 3 (`src/helpers.js`); `readData` từ `src/store.js`; `today`, `daysBetween`, `formatDate` từ `src/dates.js`
- Produces: `handleOverdue` trong `src/app.js`

**Steps:**
1. Thêm `handleOverdue()` vào `src/app.js`:
   - Đọc `loans` bằng `readData`, lấy `currentDate = today()` và danh sách `overdue = getOverdueLoans(loans, currentDate)`.
   - Nếu `overdue.length === 0`, trả `{ code: 0, lines: ['Không có phiếu quá hạn'] }`.
   - Sắp xếp bản sao danh sách theo `a.due_date.localeCompare(b.due_date) || a.code.localeCompare(b.code)`.
   - Định dạng từng dòng: `${loan.code} | ${loan.book} | ${loan.reader} | hạn ${formatDate(loan.due_date)} | trễ ${daysBetween(loan.due_date, currentDate)} ngày`, trả mã thoát 0.
2. Nối nhánh `overdue` trong `run(params)` tới `handleOverdue()`.
3. Chạy các lệnh kiểm sau (phủ tiêu chí 17, 18 và toàn bộ bộ test hợp đồng):
   - Run: `node scripts/try.js overdue`
   - Expected:
```text
PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày
PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày
mã thoát 0
```
   - Run: `node scripts/try.js return PM003 + return PM009 + overdue`
   - Expected: `Không có phiếu quá hạn` và `mã thoát 0`
   - Run: `npm test`
   - Expected: `pass 18` và `fail 0`
4. Dừng lại để người làm đọc `git diff` và `git status --short`.

### Task 6: Lệnh search tìm sách không dấu và cập nhật hướng dẫn

**Files:**
- Modify: `src/helpers.js`
- Modify: `src/app.js`
- Modify: `AGENTS.md`

**Interfaces:**
- Consumes: `availableCopies`, `formatBookLine` từ Task 1 (`src/helpers.js`); `readData` từ `src/store.js`; `USAGE` từ `src/app.js`
- Produces: `normalizeSearchText` trong `src/helpers.js`; `handleSearch` trong `src/app.js`

**Steps:**
1. Thêm `normalizeSearchText(text)` vào `src/helpers.js`: chuẩn hóa Unicode `NFD`, xóa dấu thanh `[\u0300-\u036f]`, đổi `đ`/`Đ` thành `d`, chuyển chữ thường và bỏ khoảng trắng thừa hai đầu.
2. Thêm `handleSearch(params)` vào `src/app.js`:
   - Ghép từ khóa `rawQuery = params.slice(1).join(' ').trim()`. Nếu rỗng thì trả `{ code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] }`.
   - Tính `query = normalizeSearchText(rawQuery)`, đọc `books` và `loans` bằng `readData`.
   - Lọc các sách theo đúng thứ tự trong `books.json` có `normalizeSearchText(book.name).includes(query)` hoặc `normalizeSearchText(book.author).includes(query)`.
   - Nếu không có sách nào khớp, trả `{ code: 0, lines: [`Không tìm thấy sách với từ khóa "${rawQuery}"`] }`.
   - Với mỗi sách khớp, tính `status = availableCopies(book, loans) > 0 ? 'còn' : 'hết'` và in `${formatBookLine(book, loans)} | ${status}`, mã thoát 0.
3. Nối nhánh `search` trong `run(params)` tới `handleSearch(params)`, bổ sung dòng lệnh `search <từ khóa>` vào mảng `USAGE` trong `src/app.js` và thêm dòng `node scripts/try.js search mang` vào mục `## Lệnh` của `AGENTS.md`.
4. Chạy các lệnh kiểm sau (phủ tiêu chí 20, 21, 22, 23, 24, 25 và bộ test hợp đồng):
   - Run: `node scripts/try.js search mang`
   - Expected: `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3 | còn` và `mã thoát 0`
   - Run: `node scripts/try.js search hung`
   - Expected: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2 | còn` và `mã thoát 0`
   - Run: `node scripts/try.js search do hoang`
   - Expected: `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1 | còn` và `mã thoát 0`
   - Run: `node scripts/try.js search "du lieu"`
   - Expected:
```text
S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1 | hết
S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2 | còn
mã thoát 0
```
   - Run: `node scripts/try.js search python`
   - Expected: `Không tìm thấy sách với từ khóa "python"` và `mã thoát 0`
   - Run: `node scripts/try.js search`
   - Expected: `Cách dùng: node src/app.js search <từ khóa>` và `mã thoát 1`
   - Run: `npm test`
   - Expected: `pass 18` và `fail 0`
5. Dừng lại để người làm đọc `git diff` và `git status --short`.
