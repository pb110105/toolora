export const locales = ['en','vi'] as const;
export type Locale = typeof locales[number];
export const isLocale = (v: string): v is Locale => v === 'en' || v === 'vi';
export const categories = [
 ['developer','Developer Tools','Lập trình','code'],
 ['pdf','PDF Tools','Công cụ PDF','file'],
 ['image','Image Tools','Hình ảnh','image'],
 ['text','Text Tools','Văn bản','text'],
 ['converter','Unit Converters','Đổi đơn vị','swap'],
 ['calculator','Calculators','Máy tính','calculator'],
 ['data','Data Tools','Dữ liệu','database'],
 ['gaming','Gaming Tools','Công cụ game','game'],
 ['office','Office & Excel','Văn phòng & Excel','file'],
 ['design','Design Tools','Thiết kế','image'],
 ['file','File Tools','Tệp tin','file'],
 ['audio','Audio Tools','Âm thanh','audio'],
 ['video','Video Tools','Video','video'],
 ['security','Security Utilities','Bảo mật','shield'],
 ['business','Business Tools','Kinh doanh','calculator'],
 ['game-dev','Game Developer Tools','Phát triển game','code'],
 ['web-games','Web Games','Trò chơi web','game'],
] as const;
export type Category = typeof categories[number];
export const tools = [
 {id:'DEV-001',slug:'json-formatter',category:'developer',mode:'format',en:{name:'JSON Formatter',desc:'Format and beautify JSON for readability.'},vi:{name:'Định dạng JSON',desc:'Định dạng JSON rõ ràng, dễ đọc.'}},
 {id:'DEV-002',slug:'json-minifier',category:'developer',mode:'minify',en:{name:'JSON Minifier',desc:'Remove unnecessary whitespace from JSON.'},vi:{name:'Nén JSON',desc:'Loại bỏ khoảng trắng không cần thiết.'}},
 {"id":"DEV-003","slug":"json-validator","category":"developer","mode":"utility","en":{"name":"JSON Validator","desc":"Validate JSON syntax."},"vi":{"name":"Kiểm tra JSON","desc":"Kiểm tra cú pháp JSON."}},
 {"id":"DEV-004","slug":"base64","category":"developer","mode":"utility","en":{"name":"Base64 Encoder Decoder","desc":"Encode or decode UTF-8 text as Base64."},"vi":{"name":"Mã hóa và giải mã Base64","desc":"Chuyển đổi văn bản UTF-8 và Base64."}},
 {"id":"DEV-005","slug":"url-encoder-decoder","category":"developer","mode":"utility","en":{"name":"URL Encoder Decoder","desc":"Encode or decode URL components."},"vi":{"name":"Mã hóa và giải mã URL","desc":"Mã hóa và giải mã thành phần URL."}},
 {"id":"DEV-006","slug":"uuid-generator","category":"developer","mode":"utility","en":{"name":"UUID Generator","desc":"Generate random UUID v4 identifiers."},"vi":{"name":"Tạo UUID","desc":"Tạo mã định danh UUID v4 ngẫu nhiên."}},
 {"id":"TXT-001","slug":"word-counter","category":"text","mode":"utility","en":{"name":"Word Counter","desc":"Count words, characters and lines."},"vi":{"name":"Đếm từ","desc":"Đếm từ, ký tự và dòng."}},
 {"id":"TXT-002","slug":"case-converter","category":"text","mode":"utility","en":{"name":"Case Converter","desc":"Convert uppercase, lowercase and more."},"vi":{"name":"Chuyển kiểu chữ","desc":"Chuyển chữ hoa, chữ thường và các kiểu khác."}},
 {"id":"TXT-003","slug":"remove-duplicate-lines","category":"text","mode":"utility","en":{"name":"Remove Duplicate Lines","desc":"Keep unique lines in their original order."},"vi":{"name":"Xóa dòng trùng","desc":"Giữ các dòng duy nhất theo thứ tự ban đầu."}},
 {"id":"TXT-004","slug":"text-sorter","category":"text","mode":"utility","en":{"name":"Text Sorter","desc":"Sort lines alphabetically or numerically."},"vi":{"name":"Sắp xếp văn bản","desc":"Sắp xếp dòng theo chữ cái hoặc số."}},
 {"id":"CAL-001","slug":"percentage-calculator","category":"calculator","mode":"utility","en":{"name":"Percentage Calculator","desc":"Calculate percentages and percentage change."},"vi":{"name":"Tính phần trăm","desc":"Tính tỷ lệ phần trăm và mức thay đổi."}},
 {"id":"CAL-002","slug":"ratio-calculator","category":"calculator","mode":"utility","en":{"name":"Ratio Calculator","desc":"Simplify integer ratios and solve proportions."},"vi":{"name":"Tính tỷ lệ","desc":"Rút gọn tỷ lệ nguyên và giải tỷ lệ."}},
 {"id":"CAL-003","slug":"date-difference","category":"calculator","mode":"utility","en":{"name":"Date Difference","desc":"Calculate the number of calendar days between dates."},"vi":{"name":"Khoảng cách ngày","desc":"Tính số ngày giữa hai ngày lịch."}},
 {"id":"CON-001","slug":"length-converter","category":"converter","mode":"utility","en":{"name":"Length Converter","desc":"Convert mm, cm, m, km, inch and ft."},"vi":{"name":"Đổi đơn vị chiều dài","desc":"Đổi mm, cm, m, km, inch và ft."}},
 {"id":"CON-002","slug":"mass-converter","category":"converter","mode":"utility","en":{"name":"Mass Converter","desc":"Convert g, kg, lb and oz."},"vi":{"name":"Đổi đơn vị khối lượng","desc":"Đổi g, kg, lb và oz."}},
 {"id":"IMG-001","slug":"image-resize","category":"image","mode":"media","en":{"name":"Image Resize","desc":"Resize raster images by pixels or percentage."},"vi":{"name":"Đổi kích thước ảnh","desc":"Đổi kích thước ảnh theo pixel hoặc tỷ lệ."}},
 {"id":"IMG-002","slug":"image-compressor","category":"image","mode":"media","en":{"name":"Image Compressor","desc":"Reduce JPEG or WebP size with quality control."},"vi":{"name":"Nén ảnh","desc":"Giảm dung lượng JPEG hoặc WebP theo chất lượng."}},
 {"id":"IMG-003","slug":"image-format-converter","category":"image","mode":"media","en":{"name":"Image Format Converter","desc":"Convert PNG, JPEG and WebP files."},"vi":{"name":"Đổi định dạng ảnh","desc":"Chuyển đổi PNG, JPEG và WebP."}},
 {"id":"IMG-004","slug":"image-crop","category":"image","mode":"media","en":{"name":"Image Crop","desc":"Crop a selected rectangular area."},"vi":{"name":"Cắt ảnh","desc":"Cắt vùng hình chữ nhật được chọn."}},
 {"id":"IMG-005","slug":"image-rotate-flip","category":"image","mode":"media","en":{"name":"Image Rotate & Flip","desc":"Rotate or mirror your image."},"vi":{"name":"Xoay và lật ảnh","desc":"Xoay hoặc lật ảnh của bạn."}},
 {"id":"DSN-001","slug":"color-converter","category":"design","mode":"studio","en":{"name":"Color Converter","desc":"Convert HEX, RGB and HSL color values."},"vi":{"name":"Đổi mã màu","desc":"Chuyển đổi HEX, RGB và HSL."}},
 {"id":"DSN-002","slug":"css-gradient-generator","category":"design","mode":"studio","en":{"name":"CSS Gradient Generator","desc":"Build a CSS gradient with live preview."},"vi":{"name":"Tạo gradient CSS","desc":"Tạo gradient CSS và xem trước."}},
 {"id":"DSN-003","slug":"css-box-shadow-generator","category":"design","mode":"studio","en":{"name":"CSS Box Shadow Generator","desc":"Customize and preview CSS box shadows."},"vi":{"name":"Tạo bóng CSS","desc":"Tùy chỉnh và xem trước bóng CSS."}},
 {"id":"FIL-001","slug":"bulk-file-renamer","category":"file","mode":"studio","en":{"name":"Bulk File Renamer","desc":"Rename copies of files and download a ZIP."},"vi":{"name":"Đổi tên hàng loạt","desc":"Đổi tên bản sao tệp và tải ZIP."}},
 {"id":"FIL-002","slug":"file-checksum","category":"file","mode":"studio","en":{"name":"File Checksum","desc":"Calculate a local SHA-256 file checksum."},"vi":{"name":"Checksum tệp","desc":"Tính mã SHA-256 của tệp trên thiết bị."}},
 {"id":"SEC-001","slug":"password-generator","category":"security","mode":"studio","en":{"name":"Password Generator","desc":"Generate passwords using secure randomness."},"vi":{"name":"Tạo mật khẩu","desc":"Tạo mật khẩu bằng số ngẫu nhiên an toàn."}},
 {"id":"BUS-001","slug":"qr-code-generator","category":"business","mode":"studio","en":{"name":"QR Code Generator","desc":"Generate downloadable QR codes locally."},"vi":{"name":"Tạo mã QR","desc":"Tạo và tải mã QR trên thiết bị."}},
 {"id":"PDF-001","slug":"pdf-merge","category":"pdf","mode":"document","en":{"name":"PDF Merge","desc":"Merge PDF files in the selected order."},"vi":{"name":"Gộp PDF","desc":"Gộp các tệp PDF theo thứ tự được chọn."}},
 {"id":"PDF-002","slug":"pdf-split","category":"pdf","mode":"document","en":{"name":"PDF Split","desc":"Extract pages or split a PDF into separate files."},"vi":{"name":"Tách PDF","desc":"Trích trang hoặc tách PDF thành các tệp riêng."}},
 {"id":"PDF-003","slug":"pdf-rotate","category":"pdf","mode":"document","en":{"name":"PDF Rotate","desc":"Rotate all or selected PDF pages."},"vi":{"name":"Xoay PDF","desc":"Xoay tất cả hoặc các trang PDF được chọn."}},
 {"id":"DAT-001","slug":"csv-viewer","category":"data","mode":"document","en":{"name":"CSV Viewer","desc":"Preview CSV rows and inferred column types."},"vi":{"name":"Xem CSV","desc":"Xem trước dữ liệu CSV và kiểu cột."}},
 {"id":"DAT-002","slug":"csv-to-json","category":"data","mode":"document","en":{"name":"CSV to JSON","desc":"Convert CSV rows to JSON objects."},"vi":{"name":"Chuyển CSV sang JSON","desc":"Chuyển dòng CSV thành đối tượng JSON."}},
 {"id":"DAT-003","slug":"json-to-csv","category":"data","mode":"document","en":{"name":"JSON to CSV","desc":"Convert flat JSON objects to a CSV table."},"vi":{"name":"Chuyển JSON sang CSV","desc":"Chuyển đối tượng JSON phẳng thành bảng CSV."}},
 {"id":"DAT-004","slug":"csv-duplicate-checker","category":"data","mode":"document","en":{"name":"CSV Duplicate Checker","desc":"Find duplicate rows by selected columns."},"vi":{"name":"Kiểm tra dòng trùng CSV","desc":"Phát hiện các dòng trùng theo cột được chọn."}},
 {"id":"OFF-001","slug":"excel-to-csv","category":"office","mode":"document","en":{"name":"Excel to CSV","desc":"Export a selected XLSX worksheet to CSV."},"vi":{"name":"Chuyển Excel sang CSV","desc":"Xuất sheet được chọn từ XLSX sang CSV."}},
 {"id":"OFF-002","slug":"csv-to-excel","category":"office","mode":"document","en":{"name":"CSV to Excel","desc":"Convert CSV rows to an XLSX workbook."},"vi":{"name":"Chuyển CSV sang Excel","desc":"Chuyển dữ liệu CSV thành tệp XLSX."}},
 {"id":"AUD-001","slug":"audio-metadata-viewer","category":"audio","mode":"document","en":{"name":"Audio Metadata Viewer","desc":"Read audio duration, format and file properties."},"vi":{"name":"Xem thông tin âm thanh","desc":"Đọc thời lượng, định dạng và thông tin tệp âm thanh."}},
{id:'AUD-002',slug:'audio-trimmer',category:'audio',mode:'audio',en:{name:'Audio Trimmer',desc:'Cut a clip and export WAV.'},vi:{name:'Cắt âm thanh',desc:'Cắt một đoạn âm thanh và xuất WAV.'}},
{id:'AUD-003',slug:'audio-converter',category:'audio',mode:'audio',en:{name:'Audio Converter',desc:'Convert supported audio to WAV.'},vi:{name:'Đổi định dạng âm thanh',desc:'Chuyển âm thanh được hỗ trợ sang WAV.'}},
{id:'AUD-004',slug:'audio-joiner',category:'audio',mode:'audio',en:{name:'Audio Joiner',desc:'Join audio clips in order.'},vi:{name:'Ghép âm thanh',desc:'Ghép các đoạn âm thanh theo thứ tự.'}},
{id:'AUD-005',slug:'audio-volume',category:'audio',mode:'audio',en:{name:'Audio Volume',desc:'Adjust audio gain.'},vi:{name:'Chỉnh âm lượng',desc:'Tăng hoặc giảm âm lượng.'}},
{id:'AUD-006',slug:'audio-normalize',category:'audio',mode:'audio',en:{name:'Audio Normalize',desc:'Normalize audio peak to a target.'},vi:{name:'Chuẩn hóa âm lượng',desc:'Chuẩn hóa mức đỉnh âm thanh.'}},
{id:'AUD-007',slug:'audio-fade',category:'audio',mode:'audio',en:{name:'Audio Fade',desc:'Apply fade in and fade out.'},vi:{name:'Fade In / Out',desc:'Tăng và giảm âm lượng từ từ.'}},
{id:'AUD-008',slug:'audio-speed',category:'audio',mode:'audio',en:{name:'Audio Speed',desc:'Change speed and pitch together.'},vi:{name:'Đổi tốc độ âm thanh',desc:'Thay đổi tốc độ và cao độ cùng lúc.'}},
{id:'AUD-010',slug:'audio-reverse',category:'audio',mode:'audio',en:{name:'Audio Reverse',desc:'Reverse audio samples.'},vi:{name:'Đảo ngược âm thanh',desc:'Đảo ngược chiều phát âm thanh.'}},

 {"id":"GAM-001","slug":"cps-test","category":"gaming","mode":"game","en":{"name":"CPS Test","desc":"Measure clicks per second in a timed test."},"vi":{"name":"Kiểm tra tốc độ click","desc":"Đo số lần click mỗi giây trong thời gian chọn."}},
 {"id":"GAM-002","slug":"reaction-time-test","category":"gaming","mode":"game","en":{"name":"Reaction Time Test","desc":"Measure response time to a random visual signal."},"vi":{"name":"Kiểm tra phản xạ","desc":"Đo thời gian phản xạ với tín hiệu ngẫu nhiên."}},
 {"id":"GDE-001","slug":"sprite-sheet-packer","category":"game-dev","mode":"game","en":{"name":"Sprite Sheet Packer","desc":"Pack your own images into a grid and export PNG plus JSON coordinates."},"vi":{"name":"Ghép sprite sheet","desc":"Ghép ảnh của bạn theo lưới, xuất PNG và tọa độ JSON."}},
] as const;
export type Tool = typeof tools[number];
export const href = (locale: Locale, path='') => '/'+locale+'/'+(path ? path.replace(/^\/+|\/+$/g,'')+'/' : '');
export const categoryName = (category: Category,locale:Locale)=>category[locale==='en'?1:2];
export const findTool=(slug:string)=>tools.find(t=>t.slug===slug);
export const findCategory=(id:string)=>categories.find(c=>c[0]===id);
export const fold=(v:string)=>v.normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase();
export const matchTool=(t:Tool,q:string)=>fold([t.slug,t.en.name,t.en.desc,t.vi.name,t.vi.desc].join(' ')).includes(fold(q.trim()));
