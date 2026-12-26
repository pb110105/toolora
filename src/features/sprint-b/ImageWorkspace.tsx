'use client';

import {useEffect, useRef, useState} from 'react';
import {tools, type Locale} from '@/catalog/registry';
import {useWorkspace} from '@/components/AppShell';
import {loadBitmap, processImage, MAX_IMAGE} from './media';
import {BatchResize} from './BatchResize';
import './image-workspace.css';

type Frame = {
  file: File;
  width: number;
  height: number;
};

type Settings = Record<string, string>;

const imageTools = tools.filter(t => t.category === 'image');

const defaults = (f?: Frame): Settings => ({
  sizeMode: 'pixels',
  percent: '50',
  width: String(f?.width ?? 1),
  height: String(f?.height ?? 1),
  x: '0',
  y: '0',
  format: 'image/jpeg',
  quality: '75',
  angle: '90',
  flipX: 'false',
  flipY: 'false'
});

const formats = [
  ['image/png', 'PNG'],
  ['image/jpeg', 'JPEG'],
  ['image/webp', 'WebP']
];

export function ImageWorkspace({
  locale,
  initialTool = 'IMG-001'
}: {
  locale: Locale;
  initialTool?: string;
}) {
  const tr = (en: string, vi: string) =>
    locale === 'vi' ? vi : en;

  const {record} = useWorkspace();

  const [mode, setMode] = useState('single');
  const [tool, setTool] = useState(initialTool);
  const [query, setQuery] = useState('');
  const [history, setHistory] = useState<Frame[]>([]);
  const [cursor, setCursor] = useState(0);
  const [v, setV] = useState<Settings>(defaults());
  const [collapsed, setCollapsed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [before, setBefore] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [url, setUrl] = useState('');

  const [area, setArea] = useState({
    width: 0,
    height: 0
  });

  const canvas = useRef<HTMLDivElement>(null);

  const current = history[cursor];
  const shown = before ? history[0] : current;

  // Quản lý URL hiển thị ảnh
  useEffect(() => {
    if (!shown) {
      setUrl('');
      return;
    }

    const u = URL.createObjectURL(shown.file);

    setUrl(u);

    return () => URL.revokeObjectURL(u);
  }, [shown]);

  // Tự động điều chỉnh kích thước khung xem ảnh
  useEffect(() => {
    const el = canvas.current;

    if (!el) return;

    const observer = new ResizeObserver(() => {
      setArea({
        width: el.clientWidth,
        height: el.clientHeight
      });
    });

    observer.observe(el);

    return () => observer.disconnect();
  }, [mode]);

  function update(k: string, value: string) {
    setV(old => ({
      ...old,
      [k]: value
    }));

    setMessage('');
  }

  // Chuyển công cụ nhưng không làm mất ảnh
  function selectTool(id: string) {
    setTool(id);
    setV(defaults(current));
    setMessage('');

    record(id);
  }

  // Đọc ảnh người dùng chọn
  async function choose(file?: File) {
    if (!file || busy) return;

    setBusy(true);
    setMessage('');

    try {
      const {bitmap, mime} = await loadBitmap(file);

      const frame = {
        file: new File(
          [file],
          file.name,
          {type: mime}
        ),
        width: bitmap.width,
        height: bitmap.height
      };

      bitmap.close();

      setHistory([frame]);
      setCursor(0);
      setV(defaults(frame));
      setBefore(false);
      setZoom(1);

    } catch {
      setMessage(
        tr(
          'Invalid image or unsupported format.',
          'Ảnh không hợp lệ hoặc vượt giới hạn 15 MiB / 20 MP.'
        )
      );
    } finally {
      setBusy(false);
    }
  }

  // Lưu kết quả vào lịch sử chỉnh sửa
  function commit(frame: Frame) {
    const next = [
      ...history.slice(0, cursor + 1),
      frame
    ];

    // Giữ ảnh gốc và giới hạn bộ nhớ lịch sử
    while (
      next.length > 12 ||
      next.reduce(
        (sum, item) => sum + item.file.size,
        0
      ) > 60 * 1024 * 1024
    ) {
      if (next.length <= 2) break;

      next.splice(1, 1);
    }

    setHistory(next);
    setCursor(next.length - 1);
    setV(defaults(frame));
    setBefore(false);
  }

  // Áp dụng công cụ lên ảnh hiện tại
  async function apply() {
    if (!current || busy) return;

    setBusy(true);
    setMessage('');

    try {
      const result = await processImage(
        tool,
        current.file,
        v
      );

      if (result.blob.size > MAX_IMAGE) {
        throw Error('range');
      }

      const name =
        history[0].file.name.replace(/\.[^.]+$/, '') +
        '.' +
        result.extension;

      commit({
        file: new File(
          [result.blob],
          name,
          {type: result.blob.type}
        ),
        width: result.width,
        height: result.height
      });

      record(tool);

      setMessage(
        tr(
          'Processed successfully.',
          'Đã áp dụng thành công.'
        )
      );

    } catch {
      setMessage(
        tr(
          'Invalid settings or output exceeds 15 MiB.',
          'Thông số không hợp lệ hoặc ảnh đầu ra vượt 15 MiB.'
        )
      );
    } finally {
      setBusy(false);
    }
  }

  // Undo / Redo
  function move(index: number) {
    setCursor(index);
    setV(defaults(history[index]));
    setBefore(false);
    setMessage('');
  }

  function field(k: string, label: string) {
    return (
      <label className="iw-field">
        {label}

        <input
          id={'studio-' + k}
          type="number"
          value={v[k]}
          disabled={!current || busy}
          onChange={e => update(k, e.target.value)}
        />
      </label>
    );
  }

  function select(
    k: string,
    label: string,
    options: string[][]
  ) {
    return (
      <label className="iw-field">
        {label}

        <select
          id={'studio-' + k}
          value={v[k]}
          disabled={!current || busy}
          onChange={e => update(k, e.target.value)}
        >
          {options.map(([value, title]) => (
            <option key={value} value={value}>
              {title}
            </option>
          ))}
        </select>
      </label>
    );
  }

  const fit = shown
    ? Math.max(
        0.001,
        Math.min(
          1,
          (area.width - 32) / shown.width,
          (area.height - 32) / shown.height
        )
      )
    : 1;

  const matches = imageTools.filter(t =>
    t[locale].name
      .toLowerCase()
      .includes(query.trim().toLowerCase()) ||
    t.id === tool
  );

  return (
    <section className="iw">

      {/* Tiêu đề và chế độ làm việc */}
      <div className="iw-head">
        <h1>{tr('Image workspace', 'Hình ảnh')}</h1>

        <label className="iw-mode">
          {tr('Mode', 'Chế độ')}

          <select
            value={mode}
            disabled={busy}
            onChange={e => setMode(e.target.value)}
          >
            <option value="single">
              {tr('Single · Free', 'Đơn lẻ · Free')}
            </option>

            <option value="batch">
              {tr(
                'Batch resize · Pro trial',
                'Hàng loạt · Pro dùng thử'
              )}
            </option>
          </select>
        </label>
      </div>

      {/* Không gian chỉnh sửa từng ảnh */}
      <div
        className="iw-grid"
        hidden={mode !== 'single'}
      >
        <div className="iw-preview">

          {/* Thanh công cụ */}
          <div className="iw-bar">

            <label className="secondary iw-upload">
              {tr('Choose image', 'Chọn ảnh')}

              <input
                id="studio-file"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                disabled={busy}
                onChange={e => {
                  const file = e.target.files?.[0];

                  e.target.value = '';

                  void choose(file);
                }}
              />
            </label>

            <button
              className="secondary"
              disabled={busy || cursor === 0}
              onClick={() => move(cursor - 1)}
            >
              {tr('Undo', 'Hoàn tác')}
            </button>

            <button
              className="secondary"
              disabled={
                busy ||
                cursor >= history.length - 1
              }
              onClick={() => move(cursor + 1)}
            >
              {tr('Redo', 'Làm lại')}
            </button>

            <button
              className="secondary"
              disabled={busy || !current || cursor === 0}
              onClick={() => commit(history[0])}
            >
              {tr('Reset', 'Về ảnh gốc')}
            </button>

            <button
              className="secondary"
              disabled={!current}
              aria-pressed={before}
              onClick={() => setBefore(!before)}
            >
              {before
                ? tr('Show result', 'Xem kết quả')
                : tr('Show original', 'Xem ảnh gốc')}
            </button>

            <button
              className="secondary"
              disabled={!current}
              aria-label={tr('Zoom out', 'Thu nhỏ')}
              onClick={() =>
                setZoom(z => Math.max(0.25, z / 1.25))
              }
            >
              −
            </button>

            <button
              className="secondary"
              disabled={!current}
              onClick={() => setZoom(1)}
            >
              {tr('Fit', 'Vừa khung')} ·{' '}
              {Math.round(fit * zoom * 100)}%
            </button>

            <button
              className="secondary"
              disabled={!current}
              aria-label={tr('Zoom in', 'Phóng to')}
              onClick={() =>
                setZoom(z => Math.min(8, z * 1.25))
              }
            >
              +
            </button>

            <button
              className="secondary"
              aria-expanded={!collapsed}
              onClick={() => setCollapsed(x => !x)}
            >
              {collapsed
                ? tr('Settings', 'Thiết lập')
                : tr('Hide panel', 'Thu gọn')}
            </button>
          </div>

          {/* Khung hiển thị hình ảnh */}
          <div className="iw-canvas" ref={canvas}>

            {shown && url ? (
              <div className="iw-stage">

                <img
                  src={url}
                  alt={
                    before || cursor === 0
                      ? tr('Original image', 'Ảnh gốc')
                      : tr('Generated result', 'Ảnh kết quả')
                  }
                  style={{
                    width: shown.width * fit * zoom,
                    height: shown.height * fit * zoom
                  }}
                />

              </div>
            ) : (
              <div className="iw-empty">

                <strong>
                  {tr(
                    'Choose an image to start',
                    'Chọn ảnh để bắt đầu'
                  )}
                </strong>

                <small>
                  PNG · JPEG · WebP · 15 MiB / 20 MP
                </small>

              </div>
            )}

          </div>

          {/* Thông tin ảnh và nút tải xuống */}
          <div className="iw-bar iw-meta">

            <span id="studio-output">
              {shown
                ? `${shown.width} × ${shown.height} px · ${
                    shown.file.type
                      .split('/')[1]
                      .toUpperCase()
                  } · ${
                    (shown.file.size / 1024).toFixed(1)
                  } KiB`
                : tr('No image', 'Chưa có ảnh')}
            </span>

            {current && url && !before && (
              <a
                className="primary"
                href={url}
                download={'toolora-' + current.file.name}
              >
                {tr('Download', 'Tải xuống')}
              </a>
            )}

          </div>
        </div>

        {/* Bảng điều khiển bên phải */}
        {!collapsed && (
          <aside className="iw-panel">
            <div className="iw-controls">

              {/* Tìm kiếm công cụ */}
              <label className="iw-field">
                {tr('Search tools', 'Tìm công cụ')}

                <input
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder={tr(
                    'Search image tools...',
                    'Tìm công cụ ảnh...'
                  )}
                />
              </label>

              {/* Danh sách công cụ thả xuống */}
              <label className="iw-field">
                {tr('Tool', 'Công cụ')}

                <select
                  value={tool}
                  disabled={busy}
                  onChange={e =>
                    selectTool(e.target.value)
                  }
                >
                  {matches.map(t => (
                    <option key={t.id} value={t.id}>
                      {t[locale].name}
                    </option>
                  ))}
                </select>
              </label>

              <h2>{tr('Settings', 'Thông số')}</h2>

              {/* IMG-001: Đổi kích thước ảnh */}
              {tool === 'IMG-001' && (
                <>
                  {select(
                    'sizeMode',
                    tr('Resize mode', 'Kiểu đổi kích thước'),
                    [
                      ['pixels', tr('Exact pixels', 'Pixel chính xác')],
                      ['percent', tr('Percentage', 'Phần trăm')]
                    ]
                  )}

                  {v.sizeMode === 'percent'
                    ? field('percent', '%')
                    : (
                      <div className="iw-two">
                        {field('width', tr('Width (px)', 'Rộng (px)'))}
                        {field('height', tr('Height (px)', 'Cao (px)'))}
                      </div>
                    )}
                </>
              )}

              {/* IMG-004: Cắt ảnh */}
              {tool === 'IMG-004' && (
                <>
                  <div className="iw-two">
                    {field('x', 'X (px)')}
                    {field('y', 'Y (px)')}
                    {field('width', tr('Width (px)', 'Rộng (px)'))}
                    {field('height', tr('Height (px)', 'Cao (px)'))}
                  </div>

                  <small>
                    {tr(
                      'Coordinates from top-left.',
                      'Tọa độ tính từ góc trên trái.'
                    )}
                  </small>
                </>
              )}

              {/* IMG-005: Xoay và lật ảnh */}
              {tool === 'IMG-005' && (
                <>
                  {select(
                    'angle',
                    tr('Rotation', 'Góc xoay'),
                    ['0', '90', '180', '270'].map(
                      a => [a, a + '°']
                    )
                  )}

                  {['flipX', 'flipY'].map((k, i) => (
                    <label
                      key={k}
                      className="studio-check"
                    >
                      <input
                        type="checkbox"
                        checked={v[k] === 'true'}
                        disabled={busy || !current}
                        onChange={e =>
                          update(k, String(e.target.checked))
                        }
                      />

                      {i
                        ? tr('Flip vertical', 'Lật dọc')
                        : tr('Flip horizontal', 'Lật ngang')}
                    </label>
                  ))}
                </>
              )}

              {/* IMG-002 và IMG-003 */}
              {(tool === 'IMG-002' ||
                tool === 'IMG-003') &&
                select(
                  'format',
                  tr('Output format', 'Định dạng đầu ra'),
                  tool === 'IMG-002'
                    ? formats.slice(1)
                    : formats
                )}

              {/* IMG-002: Chất lượng nén */}
              {tool === 'IMG-002' &&
                field(
                  'quality',
                  tr('Quality (1–100)', 'Chất lượng (1–100)')
                )}

              <small>
                {tr(
                  'Changes apply to the current image. Original stays unchanged.',
                  'Thao tác áp dụng lên ảnh hiện tại. Ảnh gốc không đổi.'
                )}
              </small>

              <small>
                {tr(
                  'Local processing. Animation and metadata removed; JPEG uses white background.',
                  'Xử lý trên thiết bị. Bỏ hoạt ảnh và metadata; JPEG sử dụng nền trắng.'
                )}
              </small>

            </div>

            {/* Nút áp dụng */}
            <div className="iw-apply">
              <p role="status">{message}</p>

              <button
                className="primary"
                disabled={busy || !current}
                onClick={() => void apply()}
              >
                {busy
                  ? tr('Processing...', 'Đang xử lý...')
                  : tr('Apply', 'Áp dụng')}
              </button>
            </div>
          </aside>
        )}
      </div>

      {/* Chế độ hàng loạt */}
      <div
        className="iw-batch"
        hidden={mode !== 'batch'}
      >
        <BatchResize locale={locale}/>
      </div>

    </section>
  );
}