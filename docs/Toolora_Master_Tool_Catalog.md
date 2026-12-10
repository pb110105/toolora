# TOOLORA — MASTER TOOL CATALOG & PRODUCT PLAN

**Version:** 0.1 · **Date:** 08/12/2026 · **Status:** Đề xuất Product Planning, chờ chốt trước khi triển khai  
**Brand:** Toolora · *One Place. Infinite Tools.* · Midnight Sapphire (logo mẫu 02)

## 1. Product direction

Toolora là nền tảng công cụ trực tuyến đa lĩnh vực, không sử dụng AI trong chức năng sản phẩm. Ưu tiên tiếng Anh và tiếng Việt, xử lý cục bộ trên trình duyệt, không bắt buộc tài khoản cho tác vụ cơ bản. Mục tiêu dài hạn là mở rộng theo nhu cầu đã kiểm chứng, có thể đạt 1.000+ công cụ; không đặt số lượng làm tiêu chí phát hành. Các mục hiện tại đều là backlog dự kiến, chưa triển khai.

**Đối thủ tham chiếu sơ bộ:** TakiKit (đã quan sát danh mục, giao diện và thử JSON Formatter), iLovePDF, 123apps, LazyTools. Không có dữ liệu lượng tìm kiếm, doanh thu hay thị phần đã kiểm chứng. Phân kỳ dưới đây là quyết định sản phẩm đề xuất dựa trên khả năng phát triển cá nhân và chi phí vận hành, không phải kết quả chấm điểm nhu cầu thị trường.

## 2. Tổng quan danh mục

| Mã | Nhóm công cụ | Tổng | MVP (P1) | P2 bổ sung | P3 bổ sung |
|---|---|---:|---:|---:|---:|
| PDF | PDF Tools | 20 | 3 | 7 | 10 |
| IMG | Image Tools | 20 | 5 | 5 | 10 |
| VID | Video Tools | 20 | 0 | 0 | 20 |
| AUD | Audio Tools | 20 | 1 | 9 | 10 |
| TXT | Text Tools | 20 | 4 | 6 | 10 |
| DAT | Data Tools | 20 | 4 | 6 | 10 |
| DEV | Developer Tools | 20 | 6 | 4 | 10 |
| OFF | Office & Excel Tools | 20 | 2 | 8 | 10 |
| DSN | Design Tools | 20 | 3 | 7 | 10 |
| FIL | File Tools | 20 | 2 | 8 | 10 |
| CAL | Calculators | 20 | 3 | 7 | 10 |
| CON | Unit Converters | 20 | 2 | 8 | 10 |
| GAM | Gaming Tools | 20 | 2 | 8 | 10 |
| GDE | Game Developer Tools | 20 | 1 | 9 | 10 |
| WEB | Web Games | 20 | 0 | 0 | 20 |
| SEC | Security Utilities | 20 | 1 | 9 | 10 |
| BUS | Business Tools | 20 | 1 | 9 | 10 |
| **Tổng** | **17 nhóm** | **340** | **40** | **110** | **190** |

### Ký hiệu phân kỳ

- **P1 — MVP (40 công cụ):** trực tiếp trên browser, không tài khoản, không phụ thuộc backend tính toán. Mỗi tool có tiêu chí nghiệm thu và ít nhất bộ test dữ liệu hợp lệ, lỗi, rỗng và biên.
- **P2 — Expansion (110 công cụ mới; 150 lũy kế):** mở rộng các bộ xử lý đã ổn định, batch và chức năng liên quan. Các công cụ phụ thuộc codec hoặc thư viện bên thứ ba chỉ phát hành sau benchmark và kiểm tra giấy phép.
- **P3 — Advanced (190 công cụ mới; 340 lũy kế):** video, web games, editor, mô phỏng, công cụ dữ liệu nặng; chia thành sprint nhỏ sau khi có phản hồi và số liệu sử dụng. Không cam kết ngày phát hành cố định.

## 3. Master Tool Catalog

Mã công cụ là định danh ổn định. Cột Phase thể hiện thứ tự dự kiến; mọi dòng có trạng thái **Backlog** tại thời điểm lập. Tên tiếng Anh là định danh hiển thị đề xuất; mô tả tiếng Việt quy định phạm vi chính. Mỗi nhóm có bộ xử lý dùng chung; mỗi công cụ vẫn có route, cấu hình, kiểm thử và tài liệu riêng.

### 3.1. PDF Tools (PDF)

**Bộ xử lý dùng chung:** PDF parser, PDF writer, canvas, ZIP.  
**Lưu ý:** Xử lý tại trình duyệt khi khả thi, kiểm tra kích thước đầu vào và lỗi rõ ràng.

| ID | Tool | Chức năng | Phase |
|---|---|---|---|
| PDF-001 | PDF Merge | Gộp nhiều PDF theo thứ tự | P1 |
| PDF-002 | PDF Split | Tách theo trang hoặc dải trang | P1 |
| PDF-003 | PDF Rotate | Xoay từng trang | P1 |
| PDF-004 | PDF Extract Pages | Trích riêng các trang chọn | P2 |
| PDF-005 | PDF Reorder | Sắp lại thứ tự trang kéo thả | P2 |
| PDF-006 | PDF Delete Pages | Xóa các trang chọn | P2 |
| PDF-007 | PDF Page Numbers | Đánh số trang theo vị trí | P2 |
| PDF-008 | PDF Watermark | Chèn chữ hoặc ảnh chìm | P2 |
| PDF-009 | PDF Metadata Editor | Chỉnh metadata tiêu đề và tác giả | P2 |
| PDF-010 | PDF Page Size | Đổi kích thước trang giấy | P2 |
| PDF-011 | PDF Crop | Cắt vùng hiển thị trang | P3 |
| PDF-012 | PDF to PNG | Render trang thành PNG | P3 |
| PDF-013 | PDF to JPG | Render trang thành JPG | P3 |
| PDF-014 | Images to PDF | Gộp ảnh thành PDF | P3 |
| PDF-015 | PDF Contact Sheet | Tạo trang tổng hợp ảnh thu nhỏ | P3 |
| PDF-016 | PDF Booklet | Sắp trang để in booklet | P3 |
| PDF-017 | PDF N-up | Ghép nhiều trang lên một tờ | P3 |
| PDF-018 | PDF Form Filler | Điền biểu mẫu AcroForm hỗ trợ | P3 |
| PDF-019 | PDF Compression | Giảm dung lượng bằng xử lý ảnh và tài nguyên; benchmark chất lượng | P3 |
| PDF-020 | PDF Text Extractor | Trích văn bản có lớp text, không OCR | P3 |

### 3.2. Image Tools (IMG)

**Bộ xử lý dùng chung:** Canvas, ImageBitmap, codec WebAssembly, ZIP.  
**Lưu ý:** Xử lý tại trình duyệt khi khả thi, kiểm tra kích thước đầu vào và lỗi rõ ràng.

| ID | Tool | Chức năng | Phase |
|---|---|---|---|
| IMG-001 | Image Resize | Đổi kích thước theo pixel hoặc tỷ lệ | P1 |
| IMG-002 | Image Compressor | Nén ảnh với xem trước dung lượng | P1 |
| IMG-003 | Image Format Converter | Đổi PNG, JPG, WebP theo codec hỗ trợ | P1 |
| IMG-004 | Image Crop | Cắt ảnh thủ công | P1 |
| IMG-005 | Image Rotate & Flip | Xoay và lật ảnh | P1 |
| IMG-006 | Bulk Image Resize | Đổi kích thước ảnh hàng loạt | P2 |
| IMG-007 | Bulk Image Converter | Chuyển nhiều ảnh và tải ZIP | P2 |
| IMG-008 | Image Watermark | Chèn chữ hoặc logo | P2 |
| IMG-009 | Image Border | Tạo viền và padding | P2 |
| IMG-010 | Image Color Adjuster | Chỉnh sáng, tương phản, bão hòa | P2 |
| IMG-011 | Image Filters | Áp dụng bộ lọc pixel truyền thống | P3 |
| IMG-012 | Image Blur | Làm mờ toàn ảnh hoặc vùng chọn | P3 |
| IMG-013 | Image Pixelate | Che vùng ảnh bằng pixel | P3 |
| IMG-014 | Image Sharpen | Tăng độ nét bằng convolution | P3 |
| IMG-015 | Image EXIF Viewer | Đọc metadata EXIF | P3 |
| IMG-016 | Image Metadata Remover | Tạo bản ảnh không metadata | P3 |
| IMG-017 | Image Contact Sheet | Tạo bảng ảnh thu nhỏ | P3 |
| IMG-018 | Image Collage | Ghép ảnh theo lưới tùy chỉnh | P3 |
| IMG-019 | Image Color Extractor | Trích bảng màu bằng lượng tử hóa màu | P3 |
| IMG-020 | Animated GIF Maker | Tạo GIF từ chuỗi ảnh | P3 |

### 3.3. Video Tools (VID)

**Bộ xử lý dùng chung:** WebCodecs/FFmpeg WASM; đo RAM, kích thước, trình duyệt.  
**Lưu ý:** Cần kiểm chứng hỗ trợ codec, hiệu năng và giới hạn file; không mặc định backend hoặc hỗ trợ mọi định dạng.

| ID | Tool | Chức năng | Phase |
|---|---|---|---|
| VID-001 | Video Trimmer | Cắt đoạn theo thời điểm | P3 |
| VID-002 | Video Converter | Đổi container/codec được hỗ trợ | P3 |
| VID-003 | Video Resize | Đổi độ phân giải | P3 |
| VID-004 | Video Compressor | Nén với tùy chọn bitrate | P3 |
| VID-005 | Video to GIF | Trích đoạn và tạo GIF | P3 |
| VID-006 | Video Audio Extractor | Tách âm thanh từ video | P3 |
| VID-007 | Video Frame Extractor | Xuất khung hình theo timestamp | P3 |
| VID-008 | Video Rotate & Flip | Xoay và lật video | P3 |
| VID-009 | Video Crop | Cắt vùng khung | P3 |
| VID-010 | Video Aspect Ratio | Chuyển khung 16:9, 9:16, 1:1 | P3 |
| VID-011 | Video Speed | Thay đổi tốc độ phát | P3 |
| VID-012 | Video Mute | Loại bỏ track âm thanh | P3 |
| VID-013 | Video Merge | Ghép clip tương thích | P3 |
| VID-014 | Video Watermark | Chèn logo trên video | P3 |
| VID-015 | Video Subtitles Burner | Gắn phụ đề SRT/ASS có sẵn | P3 |
| VID-016 | Video Poster Maker | Tạo ảnh thumbnail từ frame | P3 |
| VID-017 | Video Metadata Viewer | Đọc thông tin codec, duration | P3 |
| VID-018 | Video Loop Maker | Lặp đoạn video | P3 |
| VID-019 | Video Intro/Outro | Ghép đoạn đầu và cuối theo mẫu | P3 |
| VID-020 | Lyrics Video Studio | Render video từ nhạc, LRC và nền người dùng cung cấp; ưu tiên tác vụ ngắn | P3 |

### 3.4. Audio Tools (AUD)

**Bộ xử lý dùng chung:** Web Audio API, encoder/decoder WASM.  
**Lưu ý:** Cần kiểm chứng hỗ trợ codec, hiệu năng và giới hạn file; không mặc định backend hoặc hỗ trợ mọi định dạng.

| ID | Tool | Chức năng | Phase |
|---|---|---|---|
| AUD-001 | Audio Metadata Viewer | Đọc thời lượng và thông tin file | P1 |
| AUD-002 | Audio Trimmer | Cắt đoạn âm thanh | P2 |
| AUD-003 | Audio Converter | Chuyển định dạng được hỗ trợ | P2 |
| AUD-004 | Audio Joiner | Ghép các đoạn âm thanh | P2 |
| AUD-005 | Audio Volume | Điều chỉnh gain | P2 |
| AUD-006 | Audio Normalize | Chuẩn hóa mức peak theo mục tiêu | P2 |
| AUD-007 | Audio Fade | Tạo fade in/out | P2 |
| AUD-008 | Audio Speed | Đổi tốc độ phát | P2 |
| AUD-009 | Audio Pitch | Đổi cao độ bằng DSP | P2 |
| AUD-010 | Audio Reverse | Đảo chiều mẫu âm thanh | P2 |
| AUD-011 | Audio Silence Trimmer | Cắt im lặng theo ngưỡng | P3 |
| AUD-012 | Audio Silence Generator | Tạo đoạn im lặng với độ dài chọn | P3 |
| AUD-013 | Audio Stereo to Mono | Trộn kênh stereo về mono | P3 |
| AUD-014 | Audio Channel Splitter | Tách từng kênh | P3 |
| AUD-015 | Audio Waveform | Hiển thị dạng sóng và xuất ảnh | P3 |
| AUD-016 | Audio Spectrum | Phân tích phổ bằng FFT | P3 |
| AUD-017 | Tone Generator | Sinh sóng sin, vuông, tam giác | P3 |
| AUD-018 | Metronome | Phát nhịp BPM | P3 |
| AUD-019 | Audio Loop | Lặp và nối đoạn với tùy chọn crossfade | P3 |
| AUD-020 | LRC Editor | Gắn timestamp thủ công cho lời hợp pháp | P3 |

### 3.5. Text Tools (TXT)

**Bộ xử lý dùng chung:** Text transforms, Unicode, diff, regex.  
**Lưu ý:** Xử lý tại trình duyệt khi khả thi, kiểm tra kích thước đầu vào và lỗi rõ ràng.

| ID | Tool | Chức năng | Phase |
|---|---|---|---|
| TXT-001 | Word Counter | Đếm từ, ký tự và dòng | P1 |
| TXT-002 | Case Converter | Đổi kiểu chữ hoa/thường | P1 |
| TXT-003 | Remove Duplicate Lines | Loại bỏ dòng trùng | P1 |
| TXT-004 | Text Sorter | Sắp xếp dòng theo thứ tự | P1 |
| TXT-005 | Whitespace Cleaner | Chuẩn hóa khoảng trắng | P2 |
| TXT-006 | Text Diff | So sánh hai văn bản | P2 |
| TXT-007 | Find & Replace | Tìm và thay thế ký tự | P2 |
| TXT-008 | Text Reverser | Đảo chữ hoặc dòng | P2 |
| TXT-009 | Line Numberer | Đánh số dòng | P2 |
| TXT-010 | Text Prefix Suffix | Thêm tiền tố/hậu tố mỗi dòng | P2 |
| TXT-011 | Text Splitter | Tách theo dấu phân cách | P3 |
| TXT-012 | Text Joiner | Nối dòng bằng dấu tùy chọn | P3 |
| TXT-013 | Vietnamese Accent Remover | Bỏ dấu tiếng Việt | P3 |
| TXT-014 | Unicode Inspector | Hiển thị code point từng ký tự | P3 |
| TXT-015 | Unicode Normalizer | Chuẩn hóa NFC/NFD/NFKC/NFKD | P3 |
| TXT-016 | Text Slug Generator | Tạo slug từ tiêu đề | P3 |
| TXT-017 | Lorem Ipsum Generator | Sinh văn bản mẫu | P3 |
| TXT-018 | Markdown Preview | Xem trước Markdown đã làm sạch HTML | P3 |
| TXT-019 | Markdown Table Builder | Tạo bảng Markdown từ dữ liệu | P3 |
| TXT-020 | Reading Time Estimator | Ước lượng thời gian đọc theo tốc độ nhập | P3 |

### 3.6. Data Tools (DAT)

**Bộ xử lý dùng chung:** CSV/JSON/Parquet parsers, bảng dữ liệu, schema.  
**Lưu ý:** Xử lý tại trình duyệt khi khả thi, kiểm tra kích thước đầu vào và lỗi rõ ràng.

| ID | Tool | Chức năng | Phase |
|---|---|---|---|
| DAT-001 | CSV Viewer | Xem trước dữ liệu CSV và kiểu cột | P1 |
| DAT-002 | CSV to JSON | Chuyển bảng sang mảng JSON | P1 |
| DAT-003 | JSON to CSV | Chuyển JSON dạng bảng sang CSV | P1 |
| DAT-004 | CSV Duplicate Checker | Phát hiện dòng trùng theo khóa | P1 |
| DAT-005 | CSV Column Selector | Chọn và sắp thứ tự cột | P2 |
| DAT-006 | CSV Filter | Lọc dòng theo điều kiện | P2 |
| DAT-007 | CSV Sort | Sắp xếp theo nhiều cột | P2 |
| DAT-008 | CSV Merge | Nối bảng cùng cấu trúc | P2 |
| DAT-009 | CSV Join | Join bảng theo khóa và kiểu join | P2 |
| DAT-010 | CSV Split | Chia tệp theo số dòng | P2 |
| DAT-011 | CSV Delimiter Converter | Đổi dấu phân cách và quoting | P3 |
| DAT-012 | CSV Data Profiler | Thống kê null, unique và kiểu dữ liệu | P3 |
| DAT-013 | CSV Validation | Kiểm tra schema và quy tắc nhập | P3 |
| DAT-014 | CSV Pivot | Tổng hợp dữ liệu theo nhóm | P3 |
| DAT-015 | JSONPath Explorer | Truy vấn trường JSON | P3 |
| DAT-016 | Parquet Viewer | Xem schema và mẫu dữ liệu Parquet | P3 |
| DAT-017 | Parquet to CSV | Chuyển Parquet sang CSV với giới hạn RAM | P3 |
| DAT-018 | Mock Data Generator | Sinh dữ liệu thử nghiệm theo schema, seed | P3 |
| DAT-019 | Relational Mock Generator | Sinh bảng có khóa ngoại nhất quán | P3 |
| DAT-020 | Data Quality Studio | Ghép quy tắc kiểm tra và xuất báo cáo | P3 |

### 3.7. Developer Tools (DEV)

**Bộ xử lý dùng chung:** Parser, formatter, Web Crypto, sandbox preview.  
**Lưu ý:** Xử lý tại trình duyệt khi khả thi, kiểm tra kích thước đầu vào và lỗi rõ ràng.

| ID | Tool | Chức năng | Phase |
|---|---|---|---|
| DEV-001 | JSON Formatter | Định dạng và thụt lề JSON | P1 |
| DEV-002 | JSON Minifier | Rút gọn JSON | P1 |
| DEV-003 | JSON Validator | Kiểm tra cú pháp JSON | P1 |
| DEV-004 | Base64 Encoder Decoder | Mã hóa/giải mã Base64 | P1 |
| DEV-005 | URL Encoder Decoder | Mã hóa/giải mã URL | P1 |
| DEV-006 | UUID Generator | Tạo UUID v4 | P1 |
| DEV-007 | Regex Tester | Kiểm thử biểu thức và hiển thị match | P2 |
| DEV-008 | SQL Formatter | Định dạng truy vấn SQL | P2 |
| DEV-009 | HTML Formatter | Định dạng HTML | P2 |
| DEV-010 | CSS Minifier | Rút gọn CSS | P2 |
| DEV-011 | XML Formatter | Định dạng XML | P3 |
| DEV-012 | YAML to JSON | Chuyển YAML sang JSON | P3 |
| DEV-013 | JSON to YAML | Chuyển JSON sang YAML | P3 |
| DEV-014 | JSON to TypeScript | Sinh khai báo kiểu từ JSON mẫu | P3 |
| DEV-015 | JWT Inspector | Đọc header/payload và phân biệt chưa xác thực | P3 |
| DEV-016 | Unix Timestamp Converter | Chuyển timestamp với múi giờ | P3 |
| DEV-017 | Cron Builder | Tạo lịch cron và xem lượt chạy tiếp theo | P3 |
| DEV-018 | Gitignore Generator | Tạo mẫu gitignore theo stack | P3 |
| DEV-019 | cURL Builder | Sinh lệnh cURL từ cấu hình HTTP | P3 |
| DEV-020 | HTTP Status Reference | Tra cứu mã phản hồi HTTP | P3 |

### 3.8. Office & Excel Tools (OFF)

**Bộ xử lý dùng chung:** Spreadsheet parser/writer, document templates.  
**Lưu ý:** Không cam kết giữ nguyên mọi công thức, macro, định dạng và biểu đồ khi chuyển đổi.

| ID | Tool | Chức năng | Phase |
|---|---|---|---|
| OFF-001 | Excel to CSV | Xuất sheet chọn sang CSV | P1 |
| OFF-002 | CSV to Excel | Tạo workbook từ CSV | P1 |
| OFF-003 | Excel Sheet Merger | Gộp sheet theo cấu trúc | P2 |
| OFF-004 | Excel Duplicate Remover | Bỏ dòng trùng theo cột khóa | P2 |
| OFF-005 | Excel Column Extractor | Trích cột chọn | P2 |
| OFF-006 | Excel Workbook Split | Tạo file riêng cho mỗi sheet | P2 |
| OFF-007 | Excel Sheet Compare | So sánh hai sheet theo khóa | P2 |
| OFF-008 | Excel Data Validator | Kiểm tra bảng theo quy tắc | P2 |
| OFF-009 | Excel Row Filter | Lọc dữ liệu theo điều kiện | P2 |
| OFF-010 | Excel Text Cleaner | Làm sạch dữ liệu chữ trong cột | P2 |
| OFF-011 | Excel Date Formatter | Chuẩn hóa ngày với locale rõ ràng | P3 |
| OFF-012 | Excel Formula Viewer | Liệt kê công thức, không giả lập toàn bộ Excel | P3 |
| OFF-013 | Excel to JSON | Chuyển worksheet dạng bảng sang JSON | P3 |
| OFF-014 | Excel Template Generator | Tạo workbook mẫu từ schema | P3 |
| OFF-015 | Mail Merge Documents | Điền mẫu tài liệu từ bảng dữ liệu | P3 |
| OFF-016 | Certificate Generator | Tạo chứng chỉ từ danh sách | P3 |
| OFF-017 | Label Sheet Generator | Tạo nhãn theo kích thước giấy | P3 |
| OFF-018 | Document Metadata Viewer | Đọc metadata định dạng hỗ trợ | P3 |
| OFF-019 | DOCX Text Extractor | Trích chữ từ DOCX không render layout | P3 |
| OFF-020 | Document Comparison | So sánh chữ trong tài liệu; không cam kết layout | P3 |

### 3.9. Design Tools (DSN)

**Bộ xử lý dùng chung:** SVG, Canvas, CSS, font metrics.  
**Lưu ý:** Xử lý tại trình duyệt khi khả thi, kiểm tra kích thước đầu vào và lỗi rõ ràng.

| ID | Tool | Chức năng | Phase |
|---|---|---|---|
| DSN-001 | Color Converter | Chuyển HEX, RGB, HSL | P1 |
| DSN-002 | CSS Gradient Generator | Tạo và xem trước gradient | P1 |
| DSN-003 | CSS Box Shadow Generator | Thiết lập bóng và sao chép CSS | P1 |
| DSN-004 | Color Palette Builder | Tạo palette theo quy tắc hòa sắc | P2 |
| DSN-005 | Contrast Checker | Tính tỷ lệ tương phản màu | P2 |
| DSN-006 | CSS Border Radius | Thiết lập bo góc | P2 |
| DSN-007 | CSS Flexbox Playground | Thử flex và xuất CSS | P2 |
| DSN-008 | CSS Grid Playground | Thử grid và xuất CSS | P2 |
| DSN-009 | SVG Viewer | Xem SVG đã lọc mã nguy hiểm | P2 |
| DSN-010 | SVG Optimizer | Tối ưu SVG an toàn | P2 |
| DSN-011 | SVG to PNG | Raster hóa SVG đã làm sạch | P3 |
| DSN-012 | SVG Icon Composer | Tạo icon từ hình học cơ bản | P3 |
| DSN-013 | Favicon Generator | Xuất favicon nhiều kích thước | P3 |
| DSN-014 | Aspect Ratio Preview | Xem trước bố cục theo khung | P3 |
| DSN-015 | Font Pairing Workspace | So sánh font người dùng chọn, không AI | P3 |
| DSN-016 | Typography Scale | Tạo thang font size | P3 |
| DSN-017 | Spacing Scale | Sinh hệ spacing và CSS variables | P3 |
| DSN-018 | CSS Clip Path Builder | Vẽ đa giác clip-path | P3 |
| DSN-019 | CSS Pattern Generator | Sinh pattern hình học | P3 |
| DSN-020 | Design Token Exporter | Xuất bộ màu, spacing, typography dạng JSON/CSS | P3 |

### 3.10. File Tools (FIL)

**Bộ xử lý dùng chung:** File API, ZIP, streaming hash.  
**Lưu ý:** Xử lý tại trình duyệt khi khả thi, kiểm tra kích thước đầu vào và lỗi rõ ràng.

| ID | Tool | Chức năng | Phase |
|---|---|---|---|
| FIL-001 | Bulk File Renamer | Đổi tên file tải về theo mẫu | P1 |
| FIL-002 | File Checksum | Tính checksum SHA-256 | P1 |
| FIL-003 | ZIP Creator | Đóng gói nhiều file thành ZIP | P2 |
| FIL-004 | ZIP Extractor | Giải nén ZIP có kiểm tra đường dẫn | P2 |
| FIL-005 | Duplicate File Finder | Tìm file trùng bằng hash | P2 |
| FIL-006 | File Size Analyzer | Tổng hợp kích thước file chọn | P2 |
| FIL-007 | File Extension Inspector | So sánh phần mở rộng với signature | P2 |
| FIL-008 | File List Exporter | Xuất danh sách tên và dung lượng | P2 |
| FIL-009 | Filename Cleaner | Chuẩn hóa ký tự tên file | P2 |
| FIL-010 | Filename Sequence | Đặt số thứ tự cho file | P2 |
| FIL-011 | File Splitter | Chia file nhị phân thành phần | P3 |
| FIL-012 | File Joiner | Ghép phần file theo thứ tự | P3 |
| FIL-013 | File to Base64 | Mã hóa file thành Base64 | P3 |
| FIL-014 | Base64 to File | Khôi phục file từ Base64 | P3 |
| FIL-015 | Hex Viewer | Xem bytes dạng hex có phân trang | P3 |
| FIL-016 | UTF-8 Inspector | Phát hiện lỗi mã hóa UTF-8 | P3 |
| FIL-017 | Line Ending Converter | Đổi CRLF/LF cho file văn bản | P3 |
| FIL-018 | BOM Editor | Thêm hoặc xóa BOM UTF-8 | P3 |
| FIL-019 | File Header Inspector | Đọc signature đầu file | P3 |
| FIL-020 | Folder Manifest | Xuất cấu trúc thư mục đã cấp quyền | P3 |

### 3.11. Calculators (CAL)

**Bộ xử lý dùng chung:** Math functions, validation, locale number formatting.  
**Lưu ý:** Xử lý tại trình duyệt khi khả thi, kiểm tra kích thước đầu vào và lỗi rõ ràng.

| ID | Tool | Chức năng | Phase |
|---|---|---|---|
| CAL-001 | Percentage Calculator | Tính tỷ lệ và mức thay đổi | P1 |
| CAL-002 | Ratio Calculator | Rút gọn và giải tỷ lệ | P1 |
| CAL-003 | Date Difference | Tính khoảng cách giữa ngày | P1 |
| CAL-004 | Decimal Rounding | Làm tròn theo quy tắc | P2 |
| CAL-005 | Average Calculator | Tính trung bình và trung bình trọng số | P2 |
| CAL-006 | Statistics Calculator | Median, độ lệch chuẩn, phân vị | P2 |
| CAL-007 | Probability Calculator | Xác suất biến cố độc lập và đơn giản | P2 |
| CAL-008 | Fraction Calculator | Cộng trừ nhân chia phân số | P2 |
| CAL-009 | Scientific Calculator | Tính biểu thức số học | P2 |
| CAL-010 | Equation Solver | Giải phương trình tuyến tính/bậc hai | P2 |
| CAL-011 | Geometry Area | Tính diện tích hình phẳng | P3 |
| CAL-012 | Geometry Volume | Tính thể tích khối cơ bản | P3 |
| CAL-013 | Time Duration Calculator | Cộng trừ thời lượng | P3 |
| CAL-014 | Age Calculator | Tính tuổi theo ngày sinh | P3 |
| CAL-015 | Business Days | Đếm ngày làm việc theo lịch nhập | P3 |
| CAL-016 | Markup Calculator | Tính markup và margin | P3 |
| CAL-017 | Discount Calculator | Tính giá sau giảm | P3 |
| CAL-018 | Break-even Calculator | Tính sản lượng hòa vốn theo giả định | P3 |
| CAL-019 | Compound Interest Calculator | Mô phỏng lãi kép, không tư vấn đầu tư | P3 |
| CAL-020 | 3D Print Cost Calculator | Tính vật liệu, điện và thời gian theo đầu vào | P3 |

### 3.12. Unit Converters (CON)

**Bộ xử lý dùng chung:** Unit conversion registry; hệ số và nhiệt độ affine.  
**Lưu ý:** Xử lý tại trình duyệt khi khả thi, kiểm tra kích thước đầu vào và lỗi rõ ràng.

| ID | Tool | Chức năng | Phase |
|---|---|---|---|
| CON-001 | Length Converter | Đổi mm, cm, m, km, inch, ft | P1 |
| CON-002 | Mass Converter | Đổi g, kg, lb, oz | P1 |
| CON-003 | Temperature Converter | Đổi Celsius, Fahrenheit, Kelvin | P2 |
| CON-004 | Area Converter | Đổi m², ha, ft² | P2 |
| CON-005 | Volume Converter | Đổi L, mL, m³, gallon | P2 |
| CON-006 | Speed Converter | Đổi km/h, m/s, mph | P2 |
| CON-007 | Pressure Converter | Đổi Pa, kPa, bar, psi | P2 |
| CON-008 | Energy Converter | Đổi J, kWh, Wh | P2 |
| CON-009 | Power Converter | Đổi W, kW, MW | P2 |
| CON-010 | Data Size Converter | Đổi byte, KB, KiB, MB, MiB | P2 |
| CON-011 | Data Rate Converter | Đổi bps, Mbps, MB/s | P3 |
| CON-012 | Time Unit Converter | Đổi giây, phút, giờ, ngày | P3 |
| CON-013 | Angle Converter | Đổi độ, radian | P3 |
| CON-014 | Density Converter | Đổi kg/m³ và g/cm³ | P3 |
| CON-015 | Flow Rate Converter | Đổi L/s, L/min, m³/h | P3 |
| CON-016 | Torque Converter | Đổi N·m và lbf·ft | P3 |
| CON-017 | Force Converter | Đổi N, kN, lbf | P3 |
| CON-018 | Frequency Converter | Đổi Hz, kHz, MHz | P3 |
| CON-019 | Fuel Economy Converter | Đổi L/100km, km/L, MPG theo gallon chọn | P3 |
| CON-020 | Number Base Converter | Đổi hệ nhị phân, bát phân, thập phân, hex | P3 |

### 3.13. Gaming Tools (GAM)

**Bộ xử lý dùng chung:** Math, Canvas, input events; nguồn công thức game versioned.  
**Lưu ý:** Không hỗ trợ gian lận, tự động chơi, vượt anti-cheat; công thức theo phiên bản và dữ liệu đã xác minh.

| ID | Tool | Chức năng | Phase |
|---|---|---|---|
| GAM-001 | CPS Test | Đo số click mỗi giây | P1 |
| GAM-002 | Reaction Time Test | Đo thời gian phản ứng qua tín hiệu ngẫu nhiên | P1 |
| GAM-003 | Mouse Sensitivity Converter | Đổi sensitivity giữa game có hệ số đã kiểm chứng | P2 |
| GAM-004 | eDPI Calculator | Tính tích DPI và sensitivity | P2 |
| GAM-005 | cm/360 Calculator | Tính khoảng rê chuột một vòng khi biết yaw | P2 |
| GAM-006 | Crosshair Designer | Thiết kế tâm ngắm và xem trước | P2 |
| GAM-007 | Aim Trainer | Luyện bấm mục tiêu 2D độc lập | P2 |
| GAM-008 | Keyboard Tester | Kiểm tra phím và trạng thái giữ | P2 |
| GAM-009 | Mouse Double Click Test | Ghi nhận khoảng thời gian giữa click | P2 |
| GAM-010 | Mouse Polling Estimator | Ước lượng tần suất sự kiện, không cam kết phần cứng | P2 |
| GAM-011 | Random Team Generator | Chia đội từ danh sách | P3 |
| GAM-012 | Tournament Bracket | Tạo sơ đồ đấu loại trực tiếp | P3 |
| GAM-013 | Round Robin Scheduler | Lập lịch thi đấu vòng tròn | P3 |
| GAM-014 | KDA Calculator | Tính KDA theo định nghĩa chọn | P3 |
| GAM-015 | Win Rate Calculator | Tính tỷ lệ thắng và mục tiêu | P3 |
| GAM-016 | XP Progress Calculator | Tính tiến độ từ bảng XP người dùng nhập | P3 |
| GAM-017 | Resource Upgrade Planner | Tổng hợp nguyên liệu theo công thức nhập | P3 |
| GAM-018 | Damage Calculator | Tính sát thương theo công thức và dữ liệu nhập | P3 |
| GAM-019 | Loot Probability Calculator | Mô phỏng xác suất vật phẩm trong game không quy đổi tiền | P3 |
| GAM-020 | Game Session Planner | Quản lý lịch thi đấu hoặc chơi nhóm | P3 |

### 3.14. Game Developer Tools (GDE)

**Bộ xử lý dùng chung:** Canvas, geometry, seeded procedural generation, asset export.  
**Lưu ý:** Chỉ sử dụng tài sản thuộc quyền người dùng hoặc được cấp phép; định dạng xuất có phiên bản.

| ID | Tool | Chức năng | Phase |
|---|---|---|---|
| GDE-001 | Sprite Sheet Packer | Ghép sprite người dùng cung cấp theo lưới | P1 |
| GDE-002 | Sprite Sheet Slicer | Tách sprite theo ô hoặc vùng | P2 |
| GDE-003 | Animation Previewer | Xem animation theo frame và FPS | P2 |
| GDE-004 | Pixel Art Editor | Vẽ pixel với palette và xuất PNG | P2 |
| GDE-005 | Palette Quantizer | Giảm số màu texture bằng thuật toán | P2 |
| GDE-006 | Texture Atlas Packer | Đóng gói ảnh và xuất tọa độ JSON | P2 |
| GDE-007 | Tilemap Editor | Vẽ tilemap 2D và xuất JSON | P2 |
| GDE-008 | Dungeon Generator | Sinh phòng và hành lang thủ tục với seed | P2 |
| GDE-009 | Terrain Heightmap | Sinh ảnh độ cao bằng noise | P2 |
| GDE-010 | Hitbox Editor | Vẽ vùng va chạm lên sprite | P2 |
| GDE-011 | Collision Shape Editor | Tạo polygon/circle collision | P3 |
| GDE-012 | Bezier Path Editor | Vẽ đường chuyển động và tọa độ | P3 |
| GDE-013 | Easing Previewer | So sánh hàm easing animation | P3 |
| GDE-014 | XP Curve Designer | Thiết kế và xuất bảng XP | P3 |
| GDE-015 | Loot Table Designer | Thiết lập trọng số vật phẩm không quy đổi tiền | P3 |
| GDE-016 | Game Economy Simulator | Mô phỏng nguồn và sink tài nguyên ảo | P3 |
| GDE-017 | Dialogue Tree Editor | Tạo hội thoại phân nhánh | P3 |
| GDE-018 | Quest Builder | Tạo nhiệm vụ và điều kiện bằng cấu hình | P3 |
| GDE-019 | Sound Effect Synth | Sinh hiệu ứng âm thanh gốc bằng DSP | P3 |
| GDE-020 | Game Localization Table | Quản lý key đa ngôn ngữ và xuất CSV/JSON | P3 |

### 3.15. Web Games (WEB)

**Bộ xử lý dùng chung:** Game loop, Canvas, accessible input; original assets/rules implementations.  
**Lưu ý:** Game nguyên bản, không sao chép tài sản hoặc màn chơi của game cụ thể.

| ID | Tool | Chức năng | Phase |
|---|---|---|---|
| WEB-001 | Number Grid Puzzle | Giải đố lưới số theo quy tắc | P3 |
| WEB-002 | Word Match | Ghép cặp từ với nghĩa từ danh sách | P3 |
| WEB-003 | Memory Cards | Lật thẻ và tìm cặp hình tự tạo | P3 |
| WEB-004 | Typing Sprint | Luyện tốc độ gõ với văn bản hợp pháp | P3 |
| WEB-005 | Arithmetic Sprint | Trò chơi tính nhẩm | P3 |
| WEB-006 | Color Sequence | Ghi nhớ chuỗi màu | P3 |
| WEB-007 | Pattern Match | Nhận diện hình học | P3 |
| WEB-008 | Maze Explorer | Thoát mê cung sinh theo seed | P3 |
| WEB-009 | Tile Shift Puzzle | Xếp hình bằng cách trượt ô | P3 |
| WEB-010 | Line Connect Puzzle | Nối điểm theo quy tắc không giao nhau | P3 |
| WEB-011 | Dot Reaction Challenge | Bấm mục tiêu theo tín hiệu | P3 |
| WEB-012 | Word Scramble | Sắp xếp ký tự từ | P3 |
| WEB-013 | Vocabulary Flash Challenge | Ôn từ vựng tiếng Anh từ bộ từ tự tạo | P3 |
| WEB-014 | Block Stack | Xếp khối theo quy tắc nguyên bản | P3 |
| WEB-015 | Grid Strategy | Đấu chiến thuật trên bàn ô với luật riêng | P3 |
| WEB-016 | Space Dodger | Né vật cản với hình học tự tạo | P3 |
| WEB-017 | Orbit Timing | Canh thời điểm di chuyển trên quỹ đạo | P3 |
| WEB-018 | Shape Builder | Ghép hình từ mảnh đa giác | P3 |
| WEB-019 | Logic Switches | Giải câu đố trạng thái công tắc | P3 |
| WEB-020 | Daily Logic Challenge | Bài logic theo seed ngày, không cần tài khoản | P3 |

### 3.16. Security Utilities (SEC)

**Bộ xử lý dùng chung:** Web Crypto, CSPRNG, metadata; không gửi bí mật mặc định.  
**Lưu ý:** Chỉ xử lý dữ liệu do người dùng cung cấp; cần kiểm thử bảo mật và tránh ghi log nội dung nhạy cảm.

| ID | Tool | Chức năng | Phase |
|---|---|---|---|
| SEC-001 | Password Generator | Sinh mật khẩu bằng CSPRNG | P1 |
| SEC-002 | Passphrase Generator | Sinh cụm từ từ danh sách từ được cấp phép | P2 |
| SEC-003 | SHA Hash Generator | Tính SHA-256/384/512 | P2 |
| SEC-004 | HMAC Generator | Tạo HMAC cục bộ từ khóa người dùng | P2 |
| SEC-005 | HMAC Verifier | So sánh chữ ký HMAC theo thuật toán | P2 |
| SEC-006 | Random Token Generator | Sinh token ngẫu nhiên cục bộ | P2 |
| SEC-007 | Checksum Verifier | Đối chiếu checksum file | P2 |
| SEC-008 | Password Entropy Estimator | Ước lượng entropy theo mô hình cấu tạo, không gửi mật khẩu | P2 |
| SEC-009 | Secure Random Numbers | Sinh số ngẫu nhiên không thiên lệch | P2 |
| SEC-010 | AES File Encryptor | Mã hóa file AES-GCM với KDF phù hợp | P2 |
| SEC-011 | AES File Decryptor | Giải mã định dạng của Toolora và kiểm tra xác thực | P3 |
| SEC-012 | Certificate Viewer | Đọc chứng thư X.509 người dùng chọn | P3 |
| SEC-013 | PEM Inspector | Nhận diện loại và trường public metadata | P3 |
| SEC-014 | Public Key Fingerprint | Tính fingerprint khóa công khai | P3 |
| SEC-015 | URL Tracking Cleaner | Xóa tham số theo dõi thông dụng | P3 |
| SEC-016 | Secret Redactor | Che dữ liệu theo quy tắc regex cục bộ | P3 |
| SEC-017 | HAR Redactor | Che token/cookie trong HAR trước khi xuất | P3 |
| SEC-018 | Security Header Reference | Tra cứu thông tin header bảo mật | P3 |
| SEC-019 | File Signature Viewer | Hiển thị dấu hiệu chữ ký file, không bảo đảm an toàn | P3 |
| SEC-020 | CSP Builder | Soạn CSP theo cấu hình và cảnh báo quy tắc rộng | P3 |

### 3.17. Business Tools (BUS)

**Bộ xử lý dùng chung:** Templates, QR/barcode encoding, calculations.  
**Lưu ý:** Xử lý tại trình duyệt khi khả thi, kiểm tra kích thước đầu vào và lỗi rõ ràng.

| ID | Tool | Chức năng | Phase |
|---|---|---|---|
| BUS-001 | QR Code Generator | Tạo QR từ nội dung người dùng nhập | P1 |
| BUS-002 | Barcode Generator | Tạo mã vạch theo chuẩn hỗ trợ | P2 |
| BUS-003 | Bulk QR Code | Tạo QR từ danh sách CSV | P2 |
| BUS-004 | QR Label Sheet | Bố trí QR lên tờ in | P2 |
| BUS-005 | Product Label Maker | Tạo nhãn sản phẩm theo mẫu | P2 |
| BUS-006 | Product Catalog Maker | Tạo catalogue từ ảnh và dữ liệu | P2 |
| BUS-007 | Profit Calculator | Tính lợi nhuận theo chi phí và doanh thu nhập | P2 |
| BUS-008 | Marketplace Fee Calculator | Tính phí sàn theo tỷ lệ người dùng nhập | P2 |
| BUS-009 | Pricing Calculator | Tính giá mục tiêu từ chi phí và margin | P2 |
| BUS-010 | Invoice Template | Tạo phiếu thương mại mẫu, không thay hóa đơn thuế | P2 |
| BUS-011 | Quotation Builder | Tạo báo giá PDF | P3 |
| BUS-012 | Inventory Reorder Calculator | Tính điểm đặt lại theo giả định nhập | P3 |
| BUS-013 | Stock Count Sheet | Tạo biểu mẫu kiểm kho | P3 |
| BUS-014 | Order List Generator | Chuẩn hóa danh sách đơn hàng | P3 |
| BUS-015 | UTM Builder | Tạo URL tham số chiến dịch | P3 |
| BUS-016 | Social Image Size Guide | Xem khung kích thước do người dùng chọn | P3 |
| BUS-017 | Engagement Rate Calculator | Tính tỷ lệ tương tác theo mẫu số chọn | P3 |
| BUS-018 | CPM CPC Calculator | Tính chi phí quảng cáo từ số liệu nhập | P3 |
| BUS-019 | Campaign Link Batch | Tạo hàng loạt link theo cấu hình | P3 |
| BUS-020 | Business Report Builder | Tổng hợp dữ liệu thành báo cáo PDF/HTML | P3 |

## 4. MVP — kế hoạch triển khai chi tiết

Mỗi nhóm có mục MVP được chọn theo tính khả thi và khả năng tái sử dụng, không phải giả định công cụ có nhu cầu cao nhất. Đề xuất thứ tự triển khai theo phụ thuộc kỹ thuật:

| Sprint | Phạm vi | Số tool mới | Điều kiện hoàn thành |
|---|---|---:|---|
| Foundation | Registry, tool shell, tìm kiếm, i18n, routing, theme, validation, test harness | 0 | Có khung dùng chung, route mẫu, không tải tất cả thư viện ngay khi vào trang chủ |
| A | DEV, TXT, CAL, CON — Text Tools; Developer Tools; Calculators; Unit Converters | 15 | Tool hoạt động, kiểm thử lỗi/biên, trang EN & VI, không gửi nội dung đầu vào ngoài ý muốn |
| B | IMG, DSN, FIL, SEC, BUS — Image Tools; Design Tools; File Tools; Security Utilities; Business Tools | 12 | Tool hoạt động, kiểm thử lỗi/biên, trang EN & VI, không gửi nội dung đầu vào ngoài ý muốn |
| C | PDF, DAT, OFF, AUD — PDF Tools; Audio Tools; Data Tools; Office & Excel Tools | 10 | Tool hoạt động, kiểm thử lỗi/biên, trang EN & VI, không gửi nội dung đầu vào ngoài ý muốn |
| D | GAM, GDE — Gaming Tools; Game Developer Tools | 3 | Tool hoạt động, kiểm thử lỗi/biên, trang EN & VI, không gửi nội dung đầu vào ngoài ý muốn |
| Release | QA liên nhóm, đo hiệu năng, kiểm tra accessibility và SEO kỹ thuật | 0 | Không có lỗi chặn, tài liệu và chính sách riêng tư đầy đủ, khả năng rollback |
| **Tổng** | **MVP** | **40** | **Không yêu cầu đăng ký hoặc thanh toán** |

### Danh sách nghiệm thu MVP

**PDF Tools:** PDF-001 PDF Merge; PDF-002 PDF Split; PDF-003 PDF Rotate.

**Image Tools:** IMG-001 Image Resize; IMG-002 Image Compressor; IMG-003 Image Format Converter; IMG-004 Image Crop; IMG-005 Image Rotate & Flip.

**Audio Tools:** AUD-001 Audio Metadata Viewer.

**Text Tools:** TXT-001 Word Counter; TXT-002 Case Converter; TXT-003 Remove Duplicate Lines; TXT-004 Text Sorter.

**Data Tools:** DAT-001 CSV Viewer; DAT-002 CSV to JSON; DAT-003 JSON to CSV; DAT-004 CSV Duplicate Checker.

**Developer Tools:** DEV-001 JSON Formatter; DEV-002 JSON Minifier; DEV-003 JSON Validator; DEV-004 Base64 Encoder Decoder; DEV-005 URL Encoder Decoder; DEV-006 UUID Generator.

**Office & Excel Tools:** OFF-001 Excel to CSV; OFF-002 CSV to Excel.

**Design Tools:** DSN-001 Color Converter; DSN-002 CSS Gradient Generator; DSN-003 CSS Box Shadow Generator.

**File Tools:** FIL-001 Bulk File Renamer; FIL-002 File Checksum.

**Calculators:** CAL-001 Percentage Calculator; CAL-002 Ratio Calculator; CAL-003 Date Difference.

**Unit Converters:** CON-001 Length Converter; CON-002 Mass Converter.

**Gaming Tools:** GAM-001 CPS Test; GAM-002 Reaction Time Test.

**Game Developer Tools:** GDE-001 Sprite Sheet Packer.

**Security Utilities:** SEC-001 Password Generator.

**Business Tools:** BUS-001 QR Code Generator.

## 5. Tính năng cấp nền tảng (không tính vào 340 tool)

| Tính năng | P1 | P2 | P3 |
|---|---|---|---|
| Trang chủ / danh mục / tìm kiếm | Có | Cải thiện bộ lọc | Cá nhân hóa tùy chọn |
| Light/Dark mode và responsive mobile | Có | Hoàn thiện | — |
| English / Vietnamese | Có | Mở rộng bản dịch | Thêm ngôn ngữ khi cần |
| Favorites, Recent tools | Lưu cục bộ ID công cụ; không lưu nội dung | Workspace cấu hình cục bộ | Đồng bộ tài khoản nếu có nhu cầu |
| Xử lý file | Client-side mặc định | Worker, batch, ZIP, tiến độ | Backend tùy chọn chỉ khi cần |
| Toolora Workflow | Định nghĩa kiểu input/output trong registry | Pipeline đơn giản 2–3 bước | Visual editor, template lưu và chia sẻ cài đặt |
| Gaming và Game Dev | Công cụ nhẹ | Mở rộng nhóm | Editor, game độc lập |
| SEO | URL riêng, metadata, canonical, sitemap, liên kết nội bộ | Theo dõi Search Console và cải thiện nội dung | Tối ưu dựa trên kết quả thực tế |
| Tài khoản và thanh toán | Không | Khảo sát nhu cầu | Chỉ triển khai khi xác thực giá trị Premium |
| Phản hồi người dùng | Form liên hệ, không đính kèm dữ liệu nhạy cảm mặc định | Theo dõi lỗi và yêu cầu | Cộng đồng, template chọn lọc |

## 6. Mô hình kinh doanh đề xuất

| Phiên bản | Phạm vi | Cách triển khai |
|---|---|---|
| Free | Công cụ cơ bản, không bắt buộc đăng nhập; ưu tiên không giới hạn số lượt nếu xử lý cục bộ | MVP |
| Premium | Batch nâng cao, workflow lưu/chạy lại, template nâng cao, không quảng cáo nếu có | Sau khi kiểm chứng nhu cầu và chi phí |
| Business | Tính năng nhóm, cấu hình chung, triển khai riêng hoặc API chọn lọc | Chỉ khi có khách hàng yêu cầu; không cam kết |
| Advertising | Quảng cáo không che nút xử lý/tải và không đánh đổi quyền riêng tư | Sau khi đạt chất lượng và lưu lượng đủ; không đưa quảng cáo vào bước xử lý bí mật |

Chưa chốt giá, không tự giả định doanh thu; thử nghiệm willingness-to-pay trước. Không thu phí chỉ để xóa giới hạn nhân tạo cho các công cụ cơ bản nếu không mang lại giá trị thực.

## 7. Yêu cầu chức năng (FR)

| ID | Yêu cầu | Nghiệm thu |
|---|---|---|
| FR-01 | Danh mục và tìm kiếm | Tìm bằng tên/mô tả/từ khóa EN, VI; mở đúng tool |
| FR-02 | Tool registry | ID, slug, category, phase, status, input/output, engine, i18n và metadata có cấu trúc |
| FR-03 | Tool shell | Tiêu đề, hướng dẫn, input, tùy chọn, output, reset, lỗi, công cụ liên quan |
| FR-04 | Local processing | Mặc định không upload file; chỉ truyền nếu người dùng biết rõ mục đích và chọn cho phép |
| FR-05 | File export | Tải file đúng MIME, tên và định dạng; xử lý lỗi bộ nhớ hoặc codec rõ ràng |
| FR-06 | Accessibility | Dùng được bằng bàn phím, label rõ, focus nhìn thấy; thông báo xử lý/lỗi |
| FR-07 | Favorites và recent | Chỉ lưu ID và thiết lập không nhạy cảm cục bộ, có nút xóa |
| FR-08 | i18n | Nội dung công cụ và trợ giúp đầy đủ ở tiếng Anh và tiếng Việt |
| FR-09 | Workflow contracts | Kiểu input/output rõ để không phải thay lõi khi nối các tool |
| FR-10 | Kiểm thử | Mỗi tool có test unit, input lỗi, cảnh báo mất dữ liệu và kiểm thử tích hợp theo phạm vi |

## 8. Yêu cầu phi chức năng (NFR)

| ID | Mục tiêu | Kiểm chứng |
|---|---|---|
| NFR-01 | Tốc độ | Mục tiêu LCP ≤2,5 giây, INP ≤200 ms, CLS ≤0,1 ở phân vị 75 khi có dữ liệu thực; benchmark thiết bị trung bình |
| NFR-02 | Tài nguyên | Lazy-load theo tool; worker cho tác vụ nặng; giới hạn bộ nhớ/file theo benchmark và cho phép hủy |
| NFR-03 | Bảo mật | Không gửi clipboard/file/token vào analytics; CSP phù hợp; xử lý HTML/SVG không tin cậy, kiểm soát ZIP path và kích thước giải nén |
| NFR-04 | Quyền riêng tư | Analytics tối thiểu, chỉ sự kiện cấu trúc không chứa đầu vào; mô tả rõ nơi dữ liệu được xử lý |
| NFR-05 | Tương thích | Kiểm thử Chrome, Edge, Firefox, Safari phiên bản mục tiêu và mobile; fallback nếu tính năng không hỗ trợ |
| NFR-06 | Khả năng mở rộng | Registry và engine tách biệt; dùng chung UI/logic thay vì fork mã tool |
| NFR-07 | Chất lượng | CI chạy test, lint, type-check, build; không publish tool không có chức năng thật |
| NFR-08 | Giấy phép | Kiểm tra dependency, font, codec, mẫu và game asset trước khi thương mại hóa |
| NFR-09 | Chi phí | Ưu tiên static hosting hoặc CDN, đo chi phí thực trước khi bật tính toán server |
| NFR-10 | Phục hồi | Version release, rollback, changelog và cách báo lỗi |

## 9. Kiến trúc định hướng dùng chung

- **Tool Registry:** metadata có kiểu dữ liệu, nhóm, slug, locale, engine, trạng thái và phiên bản. Chỉ published tool mới hiển thị như đã hoạt động.
- **Tool Shell & Design System:** form, editor, preview, input/output, download, error state, navigation, theme Midnight Sapphire.
- **Core Engines:** text, conversions, JSON/CSV, PDF, media, gaming geometry, crypto, templates; tách lớp logic thuần khỏi UI.
- **Execution:** thao tác nhẹ trên main thread; nặng dùng Web Worker hoặc WASM khi phù hợp; lazy-load. Không giả định mọi WASM chạy tốt trên mobile.
- **Workflow:** xử lý bằng pipeline typed input/output (text, file, table, image); đăng ký adapter rõ luật chuyển đổi; cho phép hủy và buộc xác nhận nếu rời browser.
- **SEO:** route công cụ độc lập và route bản dịch; một bộ xử lý có thể phục vụ các intent khác nhau nếu nội dung và chức năng có giá trị riêng; tránh tạo hàng trăm trang chỉ khác tên.
- **Backend:** chỉ thêm cho use case có chứng cứ cần thiết (tài khoản, thanh toán, lưu cấu hình đồng bộ hoặc xử lý nặng opt-in). Không bắt buộc backend/DB trong MVP.

## 10. Quy tắc quản trị danh mục và phát hành

1. Mỗi tool có ID không tái sử dụng, mô tả, engine, input/output, phase, trạng thái và người phụ trách. Không đếm template, ngôn ngữ hoặc alias làm một tool mới.
2. Khi đề xuất công cụ mới, kiểm tra trùng lặp với catalog. Ví dụ Image Color Extractor phân tích ảnh, còn Color Palette Builder tạo palette; các công cụ dùng chung logic vẫn có thể phục vụ intent riêng.
3. Trạng thái: Backlog → Ready → In Progress → QA → Published → Maintenance / Retired. Chỉ đổi Published sau khi qua nghiệm thu.
4. Đánh giá trước khi xếp sprint: nhu cầu (30%), khả năng cạnh tranh SEO (20%), kiếm tiền (20%), dễ phát triển (15%), chi phí thấp (15%); điểm còn thiếu dữ liệu phải ghi chưa đánh giá, không tự gán số.
5. Sau khi ra mắt, theo dõi lượt mở tool, tỷ lệ xử lý thành công, thời gian xử lý, lượt quay lại, lỗi và phản hồi; không thu nội dung người dùng. Dùng dữ liệu Search Console để ưu tiên bổ sung.
6. Mở rộng đến 1.000+ chỉ theo cụm nhu cầu đã kiểm chứng; bổ sung ngách như kỹ thuật, học tập, thiết bị 3D và automation nếu có căn cứ, không sinh biến thể vô ích để đạt số lượng.

## 11. Definition of Done cho một tool

- [ ] ID, slug, category, phase và EN/VI đầy đủ.
- [ ] Input/output rõ ràng, demo dùng dữ liệu giả, báo lỗi có thể hiểu.
- [ ] Kiểm thử trường hợp bình thường, rỗng, sai cấu trúc, giới hạn dung lượng và trường hợp biên phù hợp.
- [ ] Output kiểm chứng được, không mất dữ liệu ngoài phạm vi đã cảnh báo.
- [ ] Truy cập bàn phím, mobile và trình duyệt mục tiêu hoạt động.
- [ ] Không gửi nội dung mặc định; xử lý dữ liệu không tin cậy an toàn.
- [ ] Tài liệu, metadata, công cụ liên quan, giấy phép dependency và CI đạt.
- [ ] Cập nhật trạng thái Published chỉ sau QA.

## 12. Bước tiếp theo

1. Chốt Product Planning v0.1 (340 backlog; 40 MVP; Free-first).
2. Phase 03 – System Architecture: chọn stack sau khi thử nghiệm PDF, ảnh, CSV và WASM; thiết kế registry + contracts + engine interface + test strategy.
3. Phase 04 – UI/UX: thiết kế homepage, category, search, tool shell và mobile riêng cho Toolora, không sao chép bố cục đối thủ.
4. Phase 05 – Web Foundation: khởi tạo repository `toolora`, CI, design tokens và trang công cụ mẫu.
5. Phase 06 – Core Tools Development: triển khai theo sprint A→D, QA trước release.

