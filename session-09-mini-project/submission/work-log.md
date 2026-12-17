# Nhật ký Mini project 1

Đề đã chọn (`library`, `expenses` hoặc `room-booking`): library
Bản Antigravity: Antigravity IDE
Mô hình agent đã dùng: Gemini 4 Neon (High)
Preset quyền (Settings > General > Global Permissions > Permission preset): Request Review
Hết hạn mức (nếu có, ghi từ lượt nào, phần nào tự làm): Không

## 1. Nhật ký làm việc với agent (AI-2)

Mỗi lượt gửi cho agent một dòng, đánh số 1, 2, 3... theo thứ tự gửi. Cột Bước ghi `Brainstorm`, `Plan` hoặc `Task k` (ví dụ `Task 3`). Lượt Brainstorm là các lượt hỏi đáp tới khi agent ghi spec; lượt Plan và lượt đầu của mỗi task gửi ở một hội thoại mới. Cột "Agent đáp" tóm tắt câu agent hỏi (giữ dấu ?), điều agent đề xuất, hoặc việc agent đã làm (tệp nào, lệnh nào, kết quả agent báo). Cột "Quyết định chốt" ghi điều đã chốt sau lượt đó (để trống nếu chưa chốt gì).

| Lượt | Bước | Mình gửi gì (tóm tắt) | Agent đáp: hỏi gì, đề xuất gì, làm gì | Quyết định chốt |
|---|---|---|---|---|
| 1 | Brainstorm | Gửi nguyên văn lời giao mở hỏi đáp đề `library` | Agent đọc `docs/contract.md`, `AGENTS.md`, `data/` và hỏi câu 1: Chị Ngọc muốn tìm sách theo tên sách, tên tác giả hay cả hai, và có cần tìm không dấu, không phân biệt hoa thường không? (Khuyên tìm cả tên và tác giả, không dấu, không phân biệt hoa thường) | |
| 2 | Brainstorm | Chọn tìm trên cả tên sách và tác giả, không dấu (kể cả đ/Đ), không phân biệt hoa thường | Agent hỏi câu 2: Kết quả tìm cần hiển thị gì để biết còn hay hết bản, và khi không có sách khớp hoặc thiếu từ khóa thì in ra thế nào? (Khuyên giữ định dạng giống `books` kèm `\| còn` hoặc `\| hết`, không khớp in thông báo mã thoát 0, thiếu từ khóa báo cách dùng mã thoát 1) | Tìm chuỗi con không dấu (kể cả `đ`/`Đ` thành `d`), chữ thường trên cả `name` và `author` |
| 3 | Brainstorm | Đồng ý định dạng hiển thị có `còn`/`hết`, không khớp báo mã thoát 0, thiếu từ khóa báo cách dùng mã thoát 1 | Agent hỏi câu 3: Có cần phân trang, sắp xếp kết quả hay bổ sung lệnh thêm/sửa sách không? (Khuyên giữ thứ tự `books.json`, không phân trang/sắp xếp, không làm lệnh thêm/sửa sách) | In `<mã> \| <tên> \| <tác giả> \| còn <còn>/<tổng> \| còn` (hoặc `hết`); không khớp in thông báo mã thoát 0; thiếu từ khóa mã thoát 1 |
| 4 | Brainstorm | Xác nhận không cần phân trang, sắp xếp hay thêm/sửa sách theo tin nhắn chị Ngọc | Agent nêu 3 cách làm (1: lệnh `search <từ khóa>` riêng; 2: thêm tham số cho `books`; 3: thêm cờ `--author`/`--topic`), đề xuất cách 1, trình bày lại toàn bộ thiết kế và hỏi: "Điều gì sai hoặc còn thiếu?" | Giữ nguyên thứ tự `books.json`, không phân trang/sắp xếp, đưa thêm/sửa sách vào Ngoài phạm vi |
| 5 | Brainstorm | Xác nhận chọn cách 1 và yêu cầu ghi spec vào `docs/specs/library.md` | Agent ghi `docs/specs/library.md` với trạng thái chờ duyệt, User story, Các cách đã cân nhắc, Tiêu chí chấp nhận và Ngoài phạm vi rồi dừng, không sửa tệp khác | Chốt lệnh mới `search <từ khóa>` theo cách 1 và lưu nháp `docs/specs/library.md` để tự duyệt |
| 6 | Plan | Gửi nguyên văn câu lập plan cho `docs/specs/library.md` ở hội thoại mới | Agent đọc `docs/specs/library.md`, `docs/contract.md`, `AGENTS.md`, ghi `docs/plans/library.md` gồm 6 task tuần tự kèm Files, Interfaces, Run/Expected rồi dừng | Chốt khung kế hoạch 6 task nhỏ trong `docs/plans/library.md` để tự duyệt |
| 7 | Task 1 | Giao làm Task 1 trong `docs/plans/library.md` (hội thoại mới) | Agent tạo `src/helpers.js` (`normalizeCode`, `availableCopies`, `formatBookLine`), sửa `src/app.js` thêm `handleBooks`, chạy `node scripts/try.js books` (8 dòng, mã thoát 0) và `node scripts/try.js unknown` (mã thoát 1) | Hoàn thành Task 1 |
| 8 | Task 2 | Giao làm Task 2 trong `docs/plans/library.md` (hội thoại mới) | Agent thêm `nextLoanCode` vào `src/helpers.js` và `handleBorrow` (kiểm bước 1–3, tạo phiếu hạn 14 ngày) vào `src/app.js`, chạy đủ 6 lệnh `Run:` đều khớp Expected | Hoàn thành Task 2 |
| 9 | Task 3 | Giao làm Task 3 trong `docs/plans/library.md` (hội thoại mới) | Agent thêm `activeLoansOfReader`, `getOverdueLoans` vào `src/helpers.js` và bổ sung 3 quy định kiểm tra quá hạn, tối đa 3 cuốn, hết bản theo thứ tự 4→5→6 vào `handleBorrow`, chạy đủ 4 lệnh `Run:` đều đạt | Hoàn thành Task 3 |
| 10 | Task 4 | Giao làm Task 4 trong `docs/plans/library.md` (hội thoại mới) | Agent thêm `handleReturn` vào `src/app.js` xử lý trả đúng hạn, trả trễ hạn và 3 lỗi theo thứ tự 1→2→3, chạy đủ 5 lệnh `Run:` đều khớp Expected | Hoàn thành Task 4 |
| 11 | Task 5 | Giao làm Task 5 trong `docs/plans/library.md` (hội thoại mới) | Agent thêm `handleOverdue` vào `src/app.js` dùng `getOverdueLoans`, sắp xếp theo `due_date` rồi `code`, chạy `overdue`, chuỗi trả hết phiếu quá hạn và `npm test` báo 18/18 ca qua | Hoàn thành Task 5 |
| 12 | Task 6 | Giao làm Task 6 trong `docs/plans/library.md` (hội thoại mới) | Agent thêm `normalizeSearchText` vào `src/helpers.js`, `handleSearch` và dòng `search` vào `USAGE` của `src/app.js`, cập nhật `AGENTS.md`, chạy 6 lệnh `search` và `npm test` (18/18 qua) | Hoàn thành Task 6 |

## 2. Duyệt spec và plan (AI-0)

Mỗi chỗ đã đọc kỹ khi duyệt là một dòng: chỗ giữ nguyên vì đúng, chỗ tự sửa hoặc thêm. Cột Tài liệu ghi `Spec` hoặc `Plan`. Quyết định ghi `Giữ`, `Sửa` hoặc `Loại bỏ`. Lý do dẫn hợp đồng, dữ liệu hoặc lệnh đã chạy.

| STT | Tài liệu | Chỗ | Quyết định | Lý do |
|---|---|---|---|---|
| 1 | Spec | Tiêu chí 2 và 17 (phiếu hạn đúng hôm nay `2026-12-18`) | Giữ | Đối chiếu `data/loans.json` (`PM008` của `BD05` có `due_date: 2026-12-18`) và mục 2 `docs/contract.md` quy định hạn trả đúng hôm nay chưa quá hạn, nên `BD05` vẫn mượn được `S03` và `overdue` không in `PM008`. |
| 2 | Spec | Tiêu chí 6, 7, 8, 9 (thứ tự kiểm lỗi `borrow` và giữ chữ người dùng gõ) | Sửa | Bổ sung kiểm tra `borrow s99 BD01` (`Không có sách s99`), `borrow S01 bd09` (`Không có bạn đọc bd09`), `borrow S02 BD04` (quá hạn trước hết bản) và `borrow S02 BD03` (3 cuốn trước hết bản) để phủ đủ thứ tự 1→6 trong mục 1 và 3.2 `docs/contract.md`. |
| 3 | Spec | Tiêu chí 22 và đầu tệp spec (`search do hoang`, trạng thái duyệt) | Sửa | Thêm tiêu chí `node scripts/try.js search do hoang` kiểm chuẩn hóa `đ`/`Đ` thành `d` với tác giả `Đỗ Hoàng Yến` (`S05` trong `data/books.json`) và cập nhật đầu tệp thành `Người duyệt: Vanh48420389 · Trạng thái: đã duyệt`. |
| 4 | Plan | Mục `Interfaces` và thứ tự Task 1 → Task 6 | Giữ | Kiểm tra mọi hàm `Consumes` của từng task chỉ tham chiếu tệp sẵn có (`src/store.js`, `src/dates.js`) hoặc hàm do task đứng trước tạo (`normalizeCode`, `availableCopies`, `getOverdueLoans`), không phụ thuộc ngược. |
| 5 | Plan | Bước cuối của 6 task trong `docs/plans/library.md` | Sửa | Sửa cụm từ kiểm tra chung chung thành "đọc `git diff` và `git status --short`" để tránh câu kiểm mơ hồ và bám đúng quy ước dừng trước commit trong `AGENTS.md`. |
| 6 | Plan | Danh sách lệnh `Run:` / `Expected:` ở Task 1–6 | Giữ | Rà soát đối chiếu thấy đủ 25/25 tiêu chí trong `docs/specs/library.md` đều có lệnh kiểm cụ thể kèm kết quả và mã thoát ở đúng task, không có bước sửa `data/` hay cài gói npm. |

## 3. Kiểm từng task (AI-0)

Mỗi task của plan một dòng, ghi sau khi đã tự chạy lệnh kiểm và đọc diff, trước khi commit task đó. Cột Commit ghi 7 ký tự đầu mã commit `Task k` (`git log --oneline`). Cột Ai làm ghi `Agent` hoặc `Tự làm` (khi hết hạn mức). Cột Lệnh kiểm ghi lệnh đã chạy trong dấu `` ` ``. Quyết định ghi `Giữ` (nhận bản agent), `Sửa` (sửa tay hoặc gửi một lượt `Còn lỗi:`) hoặc `Loại bỏ` (bỏ phần agent làm thừa hoặc sai). Ghi chú nói đã sửa gì, bỏ gì, vì sao.

| Task | Commit | Ai làm | Lệnh kiểm đã chạy | Kết quả | Quyết định | Ghi chú |
|---|---|---|---|---|---|---|
| Task 1 | `d091562` | Agent | `node scripts/try.js books` và `node scripts/try.js unknown` | In đủ 8 sách đúng số bản còn (mã thoát 0); `unknown` in `Cách dùng:` (mã thoát 1) | Giữ | Đọc `git diff` và `git status --short`: chỉ tạo `src/helpers.js` và sửa `src/app.js`, không chạm `data/`, đúng phạm vi Task 1. |
| Task 2 | `fec84d4` | Agent | `node scripts/try.js borrow S03 BD05`, `node scripts/try.js borrow S03 BD05 + books`, `node scripts/try.js borrow s03 bd05`, `node scripts/try.js borrow S01`, `node scripts/try.js borrow s99 BD01`, `node scripts/try.js borrow S01 bd09` | Tạo `PM010` hạn `01/01/2027`, giảm `S03` xuống `1/3` (mã thoát 0); 3 ca lỗi đúng từng chữ và mã thoát 1 | Giữ | Đọc diff thấy `handleBorrow` dùng đúng `readData`/`writeData`, `today`/`addDays`/`formatDate`, giữ nguyên chữ `s99`, `bd09` khi báo không tìm thấy. |
| Task 3 | `6ca3d1d` | Agent | `node scripts/try.js borrow S02 BD04`, `node scripts/try.js borrow S02 BD03`, `node scripts/try.js borrow S02 BD05`, `node scripts/try.js borrow S02 BD05 + books` | Đúng thứ tự lỗi 4→5→6 (mã thoát 1); `S02` vẫn giữ `còn 0/1` sau khi báo lỗi | Sửa | Khi đọc diff kiểm tra lại điều kiện quá hạn `loan.due_date < currentDate` (đảm bảo ngày hạn đúng hôm nay không bị tính quá hạn) và xác nhận kiểm tra nằm trước `writeData` nên không ghi dữ liệu khi lỗi. |
| Task 4 | `260cf66` | Agent | `node scripts/try.js return pm004`, `node scripts/try.js return PM003`, `node scripts/try.js return`, `node scripts/try.js return PM999`, `node scripts/try.js return PM001` | Trả đúng hạn và trễ 8 ngày đúng câu chữ (mã thoát 0); 3 ca lỗi đúng thứ tự 1→2→3 (mã thoát 1) | Giữ | Đọc diff `src/app.js`: `handleReturn` tính số ngày trễ bằng `daysBetween`, chỉ gắn `(trễ N ngày)` khi `lateDays > 0`, không sửa tệp ngoài `src/`. |
| Task 5 | `daa7b22` | Agent | `node scripts/try.js overdue`, `node scripts/try.js return PM003 + return PM009 + overdue`, `npm test` | In `PM003` (trễ 8 ngày) trước `PM009` (trễ 3 ngày); trả hết in `Không có phiếu quá hạn`; `npm test` qua 18/18 ca | Giữ | Đọc diff `src/app.js`: tái sử dụng `getOverdueLoans` từ Task 3, sắp xếp trên bản sao mảng theo `due_date` rồi `code` để tránh sửa mảng gốc. |
| Task 6 | `e0dd740` | Agent | `node scripts/try.js search mang`, `node scripts/try.js search hung`, `node scripts/try.js search do hoang`, `node scripts/try.js search "du lieu"`, `node scripts/try.js search python`, `node scripts/try.js search`, `npm test` | 5 ca tìm kiếm trả đúng định dạng `\| còn` / `\| hết` hoặc thông báo không tìm thấy (mã thoát 0); thiếu từ khóa mã thoát 1; `npm test` qua 18/18 | Giữ | Đọc diff: `normalizeSearchText` chuẩn hóa `NFD` và đổi `đ`/`Đ` thành `d`, `USAGE` và `AGENTS.md` đã thêm lệnh `search`, `data/` nguyên vẹn. |

## 4. Yêu cầu đã gửi

### Lượt 1

```text
Mình muốn hỏi đáp trước khi làm, chưa viết code. Repo đã có hợp đồng 4 lệnh trong docs/contract.md (giữ nguyên, không đổi) và file quy ước AGENTS.md. Yêu cầu của chị Ngọc: "Thư viện câu lạc bộ đang ghi mượn trả bằng sổ tay, cuối tuần chị dò sổ mới biết ai giữ sách quá hạn. Em làm giúp chị chương trình mượn, trả sách theo quy định của câu lạc bộ. À, các bạn hay nhắn hỏi thư viện có sách về chủ đề này chủ đề kia không, chị toàn phải mở sổ dò từng dòng."
Hãy đọc dự án rồi hỏi mình từng câu một về phần chưa rõ, mỗi câu kèm vài phương án và phương án bạn khuyên. Dừng lại chờ mình trả lời; mình trả lời ngắn.
Khi đã đủ, nêu các cách làm kèm đề xuất để mình chọn, rồi trình bày lại thiết kế; cuối phần trình bày hỏi "Điều gì sai hoặc còn thiếu?".
Chỉ khi mình xác nhận mới ghi spec vào docs/specs/library.md. Dưới tiêu đề ghi một dòng "Người duyệt: (chờ) · Trạng thái: chờ duyệt". Ba mục: User story ("Là ..., mình muốn ..., để ..."); Tiêu chí chấp nhận (đánh số; mỗi tiêu chí ghi lệnh node scripts/try.js trong dấu backtick → kết quả in ra đúng từng chữ trong dấu backtick → mã thoát; có cả trường hợp lỗi); Ngoài phạm vi.
Không sửa tệp nào khác, không commit. Ghi spec xong thì dừng, chưa lập plan.
```

### Lượt 2

```text
Tìm trên cả tên sách và tác giả, không dấu (kể cả chữ đ/Đ thành d) và không phân biệt hoa thường, chỉ cần gõ một từ là ra.
```

### Lượt 3

```text
Đồng ý in giống định dạng lệnh books kèm `| còn` hoặc `| hết` ở cuối. Không tìm thấy thì in `Không tìm thấy sách với từ khóa "<từ khóa>"` mã thoát 0; thiếu từ khóa thì báo cách dùng mã thoát 1.
```

### Lượt 4

```text
Giữ nguyên thứ tự trong books.json, không cần phân trang hay sắp xếp. Thêm hoặc sửa sách chị Ngọc tự sửa tệp nên không làm lệnh.
```

### Lượt 5

```text
Đúng rồi, chọn cách 1 dùng lệnh search riêng, không thiếu gì. Ghi spec vào docs/specs/library.md theo đúng các mục đã dặn.
```

### Lượt 6

```text
Lập plan cho spec đã duyệt docs/specs/library.md (mình đã sửa trực tiếp trong tệp và đã commit). Đọc lại spec, docs/contract.md và AGENTS.md rồi lưu plan vào docs/plans/library.md.
Đầu plan ghi một dòng **Spec:** `docs/specs/library.md`. Chia thành các task nhỏ, mỗi task có tiêu đề "### Task N: tên", mục **Files:** (Create hoặc Modify từng tệp), mục **Interfaces:** (Consumes chỉ nhắc task đứng trước; Produces), rồi các bước. Task nào cũng có dòng Run: với lệnh trong dấu backtick và dòng Expected: với kết quả cụ thể; không viết "chạy ổn", "đảm bảo...". Mỗi tiêu chí của spec phải có lệnh kiểm ở một task nào đó. Bước cuối của mỗi task là dừng để mình đọc diff, không có bước commit.
Không viết mã, không sửa tệp nào khác, không commit. Viết plan xong thì dừng, chưa làm theo plan.
```

### Lượt 7

```text
Làm Task 1 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
```

### Lượt 8

```text
Làm Task 2 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
```

### Lượt 9

```text
Làm Task 3 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
```

### Lượt 10

```text
Làm Task 4 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
```

### Lượt 11

```text
Làm Task 5 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
```

### Lượt 12

```text
Làm Task 6 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
```
