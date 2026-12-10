import type {Values} from './logic';
type Pair=[string,string];
export type Option={value:string,label:Pair};
export type Field={key:string,label:Pair,type:'textarea'|'text'|'date'|'select',options?:Option[]};
export type Config={fields:Field[],defaults:Values,example:Values,note:Pair};
const option=(value:string,en:string,vi:string):Option=>({value,label:[en,vi]});
const field=(key:string,en:string,vi:string,type:Field['type']='text',options?:Option[]):Field=>({key,label:[en,vi],type,options});
const mode=(...options:Option[])=>field('mode','Operation','Chế độ','select',options);
const input=field('input','Input','Đầu vào','textarea');
const a=field('a','A','A'),b=field('b','B','B'),c=field('c','C','C');
const textTool=(example:string,note:Pair,selector?:Field):Config=>({fields:[...(selector?[selector]:[]),input],defaults:{input:'',...(selector?{mode:selector.options![0].value}:{})},example:{input:example},note});
const encode=mode(option('encode','Encode','Mã hóa'),option('decode','Decode','Giải mã'));
const converter=(kind:'length'|'mass'):Config=>{
 const opts=(kind==='length'?['mm','cm','m','km','in','ft']:['g','kg','lb','oz']).map(x=>option(x,x,x));
 const from=kind==='length'?'m':'kg',to=kind==='length'?'ft':'lb';
 return {fields:[field('a','Value','Giá trị'),field('from','From','Từ','select',opts),field('to','To','Sang','select',opts)],defaults:{a:'',from,to},example:{a:'10'},note:['Uses standard exact conversion factors; results rounded to 14 significant digits.','Dùng hệ số quy đổi chuẩn; kết quả làm tròn đến 14 chữ số có nghĩa.']};
};
export const configs:Record<string,Config>={
 'DEV-003':textTool('{"name":"Toolora","ready":true}',['Checks JSON syntax only, not a schema. Limits: 1 million characters, 128 non-empty nesting levels.','Chỉ kiểm tra cú pháp JSON, không kiểm tra schema. Giới hạn: 1 triệu ký tự, 128 cấp lồng không rỗng.']),
 'DEV-004':textTool('Xin chào Toolora!',['Standard Base64 with UTF-8 text. Not encryption. Decode accepts ASCII whitespace and requires standard padding.','Base64 chuẩn cho văn bản UTF-8, không phải mã hóa bảo mật. Giải mã chấp nhận khoảng trắng ASCII và yêu cầu padding chuẩn.'],encode),
 'DEV-005':textTool('Xin chào? a=1&b=2',['Encodes one URL component, not an entire URL. Plus signs are literal, not form-urlencoded spaces.','Mã hóa một thành phần URL, không phải toàn bộ URL. Dấu cộng giữ nguyên ý nghĩa ký tự khi giải mã.'],encode),
 'DEV-006':{fields:[field('count','Number of UUIDs (1–100)','Số UUID (1–100)')],defaults:{count:'1'},example:{count:'5'},note:['UUID v4 uses cryptographically secure browser randomness. Maximum 100 per run.','UUID v4 dùng bộ sinh số ngẫu nhiên an toàn của trình duyệt. Tối đa 100 mã mỗi lượt.']},
 'TXT-001':textTool('Xin chào Toolora!\nHello world.',['Words are whitespace-separated; characters are Unicode code points, not grapheme clusters. Empty input has zero lines.','Từ được tách theo khoảng trắng; ký tự tính theo điểm mã Unicode, không phải cụm ký tự hiển thị. Văn bản rỗng có 0 dòng.']),
 'TXT-002':textTool('Xin chào Toolora! hello world.',['Title and sentence casing use simple Unicode rules, not language-specific editorial conventions.','Kiểu tiêu đề và câu dùng quy tắc Unicode đơn giản, không theo quy chuẩn biên tập riêng.'],mode(option('upper','UPPER CASE','CHỮ HOA'),option('lower','lower case','chữ thường'),option('title','Title Case','Viết Hoa Đầu Từ'),option('sentence','Sentence case','Viết hoa đầu câu'))),
 'TXT-003':textTool('Apple\nBanana\nApple\napple',['Keeps the first occurrence, including empty lines; normalizes line endings to LF.','Giữ dòng xuất hiện đầu tiên, kể cả dòng trống; chuẩn hóa xuống dòng thành LF.'],mode(option('exact','Case sensitive','Phân biệt hoa thường'),option('ignore-case','Ignore case','Không phân biệt hoa thường'))),
 'TXT-004':textTool('Item 10\nItem 2\nItem 1',['Uses the selected language’s collation; natural ordering sorts embedded numbers numerically.','Sắp xếp theo ngôn ngữ đang chọn; chế độ tự nhiên sắp xếp số trong văn bản theo giá trị.'],mode(option('asc','A → Z','A → Z'),option('desc','Z → A','Z → A'),option('natural','Natural numeric order','Thứ tự số tự nhiên'))),
 'CAL-001':{fields:[mode(option('of','A% of B','A% của B'),option('share','A is what % of B?','A bằng bao nhiêu % của B?'),option('change','Change from A to B (%)','Thay đổi từ A sang B (%)')),a,b],defaults:{mode:'of',a:'',b:''},example:{a:'20',b:'250'},note:['Change = (B − A) / |A| × 100. Division by zero is undefined. Use a dot for decimals.','Mức thay đổi = (B − A) / |A| × 100. Không chia cho 0. Dùng dấu chấm cho số thập phân.']},
 'CAL-002':{fields:[mode(option('simplify','Simplify A : B','Rút gọn A : B'),option('solve','Solve A : B = C : X','Giải A : B = C : X')),a,b,c],defaults:{mode:'simplify',a:'',b:'',c:''},example:{a:'12',b:'18',c:'24'},note:['Simplification uses positive safe integers; solving accepts positive decimal numbers.','Rút gọn dùng số nguyên dương trong miền an toàn; giải tỷ lệ cho phép số thập phân dương.']},
 'CAL-003':{fields:[field('start','Start date','Ngày bắt đầu','date'),field('end','End date','Ngày kết thúc','date'),mode(option('exclusive','Difference (exclude start)','Khoảng cách (không tính ngày đầu)'),option('inclusive','Inclusive (count both dates)','Tính cả hai ngày'))],defaults:{start:'',end:'',mode:'exclusive'},example:{start:'2026-12-01',end:'2026-12-09'},note:['Absolute calendar day difference (UTC); unaffected by daylight saving time.','Khoảng cách ngày lịch tuyệt đối (UTC), không phụ thuộc giờ mùa hè.']},
 'CON-001':converter('length'),
 'CON-002':converter('mass'),
};
