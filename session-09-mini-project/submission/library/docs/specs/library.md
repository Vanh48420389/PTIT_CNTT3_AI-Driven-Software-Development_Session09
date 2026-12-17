# Đặc tả ứng dụng quản lý thư viện sách

Người duyệt: Vanh48420389 · Trạng thái: đã duyệt

## User story

Là chị Ngọc (người phụ trách thư viện câu lạc bộ Đọc sách), mình muốn dùng một chương trình dòng lệnh để xem danh sách sách, ghi mượn trả, tra cứu phiếu quá hạn theo đúng quy định câu lạc bộ và tìm nhanh sách theo tên hoặc tác giả không cần gõ dấu kèm tình trạng còn hay hết bản, để thay sổ tay và trả lời ngay khi các bạn nhắn hỏi.

## Các cách đã cân nhắc

- Cách 1 (đã chọn): Giữ nguyên 4 lệnh hợp đồng (`books`, `borrow`, `return`, `overdue`) và bổ sung lệnh mới `search <từ khóa>`. Lệnh `search` ghép các tham số sau tên lệnh thành từ khóa, chuẩn hóa bỏ dấu tiếng Việt (kể cả `đ`/`Đ` thành `d`) và viết thường, so chuỗi con trên cả tên sách (`name`) và tác giả (`author`), giữ nguyên thứ tự trong `books.json`, in mỗi kết quả theo dạng `<mã> | <tên> | <tác giả> | còn <số bản còn>/<số bản> | còn` (hoặc `| hết` khi số bản còn bằng 0). Cách này đáp ứng trực tiếp mong muốn của chị Ngọc ("gõ một chữ là ra", "gõ không dấu, gõ chữ thường", biết ngay còn hay hết, không phân trang hay sắp xếp) và không đụng vào hợp đồng của lệnh `books`.
- Cách 2 (không chọn): Thêm tham số lọc trực tiếp vào lệnh `books <từ khóa>`. Không chọn vì có thể gây nhầm lẫn với hợp đồng cố định của lệnh `books` trong `docs/contract.md`.
- Cách 3 (không chọn): Thêm nhiều cờ tùy chọn như `--author`, `--topic`, `--available`. Không chọn vì thao tác dài dòng, trái với yêu cầu gõ một chữ là ra của chị Ngọc.

## Tiêu chí chấp nhận

### Lệnh hợp đồng

1. Liệt kê toàn bộ sách theo thứ tự trong dữ liệu cùng số bản còn trên tổng số bản: `node scripts/try.js books` → `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`, `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2`, `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1`, `S06 | Git cho người mới | Vũ Đức Anh | còn 1/2`, `S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1`, `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2` → mã thoát 0.
2. Mượn sách hợp lệ (bạn đọc BD05 có phiếu hạn đúng hôm nay 18/12/2026 nên chưa quá hạn, mã phiếu mới tăng lên PM010, hạn trả sau 14 ngày): `node scripts/try.js borrow S03 BD05` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0.
3. Mượn sách thành công được lưu vào dữ liệu và làm giảm số bản còn của sách đi 1: `node scripts/try.js borrow S03 BD05 + books` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3` → mã thoát 0.
4. Mượn sách bằng mã viết thường vẫn hợp lệ và câu in ra dùng mã viết hoa theo dữ liệu: `node scripts/try.js borrow s03 bd05` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0.
5. Lỗi mượn sách do thiếu tham số (thứ tự kiểm 1): `node scripts/try.js borrow S01` → `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` → mã thoát 1.
6. Lỗi mượn sách do không có mã sách, in lại đúng chữ người dùng gõ đã bỏ khoảng trắng (thứ tự kiểm 2): `node scripts/try.js borrow s99 BD01` → `Không có sách s99` → mã thoát 1.
7. Lỗi mượn sách do không có mã bạn đọc, in lại đúng chữ người dùng gõ đã bỏ khoảng trắng (thứ tự kiểm 3): `node scripts/try.js borrow S01 bd09` → `Không có bạn đọc bd09` → mã thoát 1.
8. Lỗi mượn sách do bạn đọc có phiếu quá hạn, được kiểm trước lỗi sách hết bản (thứ tự kiểm 4 trước 6): `node scripts/try.js borrow S02 BD04` → `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1.
9. Lỗi mượn sách do bạn đọc đang giữ đủ 3 cuốn chưa trả, được kiểm trước lỗi sách hết bản (thứ tự kiểm 5 trước 6): `node scripts/try.js borrow S02 BD03` → `BD03 đang mượn 3 cuốn, không mượn thêm được` → mã thoát 1.
10. Lỗi mượn sách do sách không còn bản (thứ tự kiểm 6): `node scripts/try.js borrow S02 BD05` → `Sách S02 đã hết bản` → mã thoát 1.
11. Khi lệnh mượn báo lỗi thì dữ liệu giữ nguyên và số bản còn không đổi: `node scripts/try.js borrow S02 BD05 + books` → `Sách S02 đã hết bản` và `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` → mã thoát 0.
12. Trả sách đúng hạn với mã phiếu viết thường, câu in ra dùng mã viết hoa theo dữ liệu: `node scripts/try.js return pm004` → `Đã trả phiếu PM004: S03 của BD03` → mã thoát 0.
13. Trả sách sau hạn in thêm số ngày trễ tính từ hạn trả tới hôm nay: `node scripts/try.js return PM003` → `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` → mã thoát 0.
14. Lỗi trả sách do thiếu mã phiếu (thứ tự kiểm 1): `node scripts/try.js return` → `Cách dùng: node src/app.js return <mã phiếu>` → mã thoát 1.
15. Lỗi trả sách do không có mã phiếu (thứ tự kiểm 2): `node scripts/try.js return PM999` → `Không có phiếu PM999` → mã thoát 1.
16. Lỗi trả sách do phiếu đã trả trước đó (thứ tự kiểm 3): `node scripts/try.js return PM001` → `Phiếu PM001 đã trả ngày 02/12/2026` → mã thoát 1.
17. Liệt kê các phiếu quá hạn theo hạn sớm trước (cùng hạn thì theo mã phiếu), không gồm phiếu có hạn đúng hôm nay: `node scripts/try.js overdue` → `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày` → mã thoát 0.
18. Khi đã trả hết mọi phiếu quá hạn thì báo không có phiếu quá hạn: `node scripts/try.js return PM003 + return PM009 + overdue` → `Không có phiếu quá hạn` → mã thoát 0.
19. Gõ lệnh không tồn tại thì in khối cách dùng ra lỗi chuẩn: `node scripts/try.js unknown` → `Cách dùng:` → mã thoát 1.

### Lệnh mới (phần mở): `search <từ khóa>`

20. Tìm sách theo chủ đề trong tên sách bằng chữ thường không dấu, in kèm trạng thái còn bản: `node scripts/try.js search mang` → `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3 | còn` → mã thoát 0.
21. Tìm sách theo tên tác giả bằng chữ thường không dấu: `node scripts/try.js search hung` → `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2 | còn` → mã thoát 0.
22. Tìm sách theo tên tác giả có chữ đ khi người dùng gõ chữ d không dấu nhiều từ không ngoặc kép: `node scripts/try.js search do hoang` → `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1 | còn` → mã thoát 0.
23. Tìm sách theo từ khóa nhiều từ khớp nhiều cuốn (gồm cả sách hết bản và còn bản) theo đúng thứ tự trong dữ liệu: `node scripts/try.js search "du lieu"` → `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1 | hết` và `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2 | còn` → mã thoát 0.
24. Tìm sách khi không có đầu sách nào khớp từ khóa thì thông báo không tìm thấy (không phải lỗi cú pháp): `node scripts/try.js search python` → `Không tìm thấy sách với từ khóa "python"` → mã thoát 0.
25. Lỗi lệnh tìm sách khi thiếu từ khóa: `node scripts/try.js search` → `Cách dùng: node src/app.js search <từ khóa>` → mã thoát 1.

## Ngoài phạm vi

- Không làm lệnh thêm sách mới, sửa tên sách hay quản lý bạn đọc (chị Ngọc tự sửa tệp JSON khi cần theo tin nhắn).
- Không phân trang, sắp xếp tùy chỉnh, lọc theo cờ riêng hay tìm gần đúng (fuzzy) cho lệnh `search` (thư viện chỉ có vài chục cuốn).
- Không xây dựng giao diện web, cơ sở dữ liệu ngoài hay chức năng tự động gửi tin nhắn nhắc hạn.
- Không sửa hợp đồng `docs/contract.md`, bộ test `test/contract.test.js` và dữ liệu gốc trong `data/`.
