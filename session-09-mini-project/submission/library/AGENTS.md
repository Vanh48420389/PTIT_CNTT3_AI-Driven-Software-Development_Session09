# Quy ước dự án: Thư viện câu lạc bộ đọc sách

## Lệnh
- `npm test`: chạy bộ test hợp đồng gốc trong `test/contract.test.js` (Node 18+, chạy trên bản sao dữ liệu).
- `node scripts/try.js books`: chạy thử lệnh liệt kê sách trên bản sao của `data/` với ngày mặc định `2026-12-18`.
- `node scripts/try.js borrow S03 BD05`: chạy thử lệnh mượn sách trên bản sao dữ liệu.
- `node scripts/try.js return PM004`: chạy thử lệnh trả sách trên bản sao dữ liệu.
- `node scripts/try.js overdue`: chạy thử lệnh xem phiếu quá hạn trên bản sao dữ liệu.
- `node scripts/try.js search mang`: chạy thử lệnh tìm sách không dấu theo tên hoặc tác giả trên bản sao dữ liệu.
- `node src/app.js <lệnh> [tham số]`: chạy trực tiếp ứng dụng CLI (chỉ dùng khi cần chạy trên dữ liệu thật hoặc có đặt `APP_DATA`).

## Cấu trúc thư mục
- `src/app.js`: điểm vào CLI, hàm `run(params)` trả `{ code, lines, errors }` và khối `USAGE`.
- `src/store.js`: đọc/ghi dữ liệu JSON qua `readData` và `writeData`, tự dùng thư mục `APP_DATA` nếu có.
- `src/dates.js`: xử lý ngày dạng `YYYY-MM-DD` theo UTC (`today`, `addDays`, `daysBetween`, `formatDate`).
- `data/`: dữ liệu thật của thư viện (`books.json`, `readers.json`, `loans.json`), không chỉnh sửa tay.
- `docs/contract.md`: hợp đồng cố định cho 4 lệnh `books`, `borrow`, `return`, `overdue`.
- `scripts/try.js`: script thử lệnh đơn hoặc chuỗi lệnh nối bằng `+` trên bản sao dữ liệu tạm.
- `test/contract.test.js`: bộ 18 ca test hợp đồng cố định của đề bài.
- `package.json`: cấu hình gói Node thuần không phụ thuộc ngoài.

## Quy ước code
- Viết JavaScript thuần CommonJS (`require`, `module.exports`) tương thích Node 18+, không dùng thư viện ngoài.
- Mọi thao tác đọc/ghi dữ liệu JSON bắt buộc đi qua `readData` và `writeData` của `src/store.js`; không tự đọc/ghi `data/` bằng `fs`.
- Mọi phép lấy ngày hôm nay và tính ngày bắt buộc dùng `today()`, `addDays()`, `daysBetween()`, `formatDate()` của `src/dates.js`.
- Kết quả thành công trả `code: 0` và mảng `lines` (in qua `console.log`); lỗi người dùng trả `code: 1` và mảng `errors` (in đúng 1 câu qua `console.error`, không đổi dữ liệu).
- Mã sách, mã bạn đọc, mã phiếu đầu vào bỏ khoảng trắng hai đầu và so sánh không phân biệt hoa thường; câu thành công in mã viết hoa theo dữ liệu, câu lỗi "Không có ..." giữ đúng chữ người dùng gõ sau khi bỏ khoảng trắng.
- Giữ câu chữ in ra, thứ tự kiểm lỗi và mã thoát khớp từng ký tự với `docs/contract.md` và spec đã duyệt.

## Không được làm
- Không sửa tay hoặc làm thay đổi bất kỳ tệp nào trong `data/` (luôn dùng `node scripts/try.js` khi chạy thử lệnh ghi).
- Không sửa `test/contract.test.js`, `docs/contract.md`, `scripts/try.js` và `package.json`.
- Không cài thêm gói npm (không chạy `npm install`, không tạo `node_modules`).
- Không tự chạy `git add` hay `git commit`; hoàn thành từng phần rồi dừng để người làm tự kiểm tra diff và commit.
