'use client';

import {useEffect, useRef, useState} from 'react';
import type {Locale} from '@/catalog/registry';
import {bounded, dimensions, integer} from './logic';
import {loadBitmap, processImage, MAX_IMAGE} from './media';

type Settings = {
  mode: 'fit' | 'pixels' | 'percent';
  width: string;
  height: string;
  percent: string;
};

const DEFAULT: Settings = {
  mode: 'fit',
  width: '1080',
  height: '1080',
  percent: '50',
};

const KEY = 'toolora:image-resize:preset:v1';
const MAX_FILES = 30;
const MAX_TOTAL = 60 * 1024 * 1024;

function validate(s: Settings) {
  if (
    !s ||
    !['fit', 'pixels', 'percent'].includes(s.mode) ||
    ![s.width, s.height, s.percent].every(
      x => typeof x === 'string' && x.length <= 20
    )
  ) throw Error('range');

  if (s.mode === 'percent') {
    bounded(s.percent, 1, 400);
  } else {
    const w = integer(s.width, 1, 8192);
    const h = integer(s.height, 1, 8192);

    if (s.mode === 'pixels') dimensions(w, h);
  }
}

export function BatchResize({locale}: {locale: Locale}) {

  const tr = (en: string, vi: string) =>
    locale === 'vi' ? vi : en;

  const [settings, setSettings] =
    useState<Settings>({...DEFAULT});

  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(0);
  const [lines, setLines] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const [archive, setArchive] = useState<Blob | null>(null);
  const [url, setUrl] = useState('');

  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!archive) {
      setUrl('');
      return;
    }

    const u = URL.createObjectURL(archive);
    setUrl(u);

    return () => URL.revokeObjectURL(u);
  }, [archive]);

  function clearResult() {
    setArchive(null);
    setLines([]);
    setDone(0);
    setMessage('');
  }

  function update<K extends keyof Settings>(
    key: K,
    value: Settings[K]
  ) {
    setSettings(s => ({...s, [key]: value}));
    clearResult();
  }

  function choose(list: FileList | null) {
    clearResult();
    setFiles([]);

    const selected = Array.from(list ?? []);

    if (
      selected.length > MAX_FILES ||
      selected.some(f => !f.size || f.size > MAX_IMAGE) ||
      selected.reduce(
        (sum, f) => sum + f.size, 0
      ) > MAX_TOTAL
    ) {
      if (input.current) input.current.value = '';

      setMessage(tr(
        'Maximum 30 images, 15 MiB each, 60 MiB total.',
        'Tối đa 30 ảnh, 15 MiB mỗi ảnh, tổng 60 MiB.'
      ));

      return;
    }

    setFiles(selected);
  }

  function savePreset() {
    try {
      validate(settings);

      localStorage.setItem(
        KEY,
        JSON.stringify(settings)
      );

      setMessage(tr(
        'Configuration saved.',
        'Đã lưu cấu hình.'
      ));

    } catch {
      setMessage(tr(
        'Cannot save. Check settings or browser storage.',
        'Không thể lưu. Kiểm tra thông số hoặc bộ nhớ trình duyệt.'
      ));
    }
  }

  function loadPreset() {
    try {
      const raw = localStorage.getItem(KEY);

      if (!raw) {
        setMessage(tr(
          'No saved configuration.',
          'Chưa có cấu hình đã lưu.'
        ));
        return;
      }

      const next = JSON.parse(raw) as Settings;

      validate(next);

      setSettings({
        mode: next.mode,
        width: next.width,
        height: next.height,
        percent: next.percent
      });

      clearResult();

      setMessage(tr(
        'Configuration loaded.',
        'Đã áp dụng cấu hình.'
      ));

    } catch {
      setMessage(tr(
        'Cannot load configuration.',
        'Không thể tải cấu hình.'
      ));
    }
  }

  async function run() {

    if (busy || !files.length) return;

    clearResult();

    try {
      validate(settings);
    } catch {
      setMessage(tr(
        'Check the resize settings.',
        'Kiểm tra thông số kích thước.'
      ));

      return;
    }

    setBusy(true);

    const entries: Record<string, Uint8Array> =
      Object.create(null);

    let total = 0;
    let success = 0;

    try {
      for (let i = 0; i < files.length; i++) {

        const f = files[i];

        try {
          let w = settings.width;
          let h = settings.height;

          if (settings.mode === 'fit') {

            const {bitmap} = await loadBitmap(f);

            try {
              const ratio = Math.min(
                Number(w) / bitmap.width,
                Number(h) / bitmap.height
              );

              w = String(Math.max(
                1, Math.round(bitmap.width * ratio)
              ));

              h = String(Math.max(
                1, Math.round(bitmap.height * ratio)
              ));

            } finally {
              bitmap.close();
            }
          }

          const r = await processImage(
            'IMG-001',
            f,
            {
              sizeMode: settings.mode === 'percent'
                ? 'percent'
                : 'pixels',

              width: w,
              height: h,
              percent: settings.percent,
            }
          );

          if (total + r.blob.size > MAX_TOTAL) {
            throw Error('range');
          }

          const bytes = new Uint8Array(
            await r.blob.arrayBuffer()
          );

          const stem = f.name
            .replace(/\.[^.]+$/, '')
            .replace(/[^\p{L}\p{N}_-]+/gu, '_')
            .slice(0, 80) || 'image';

          const name =
            String(i + 1).padStart(3, '0') +
            '_' + stem + '.' + r.extension;

          entries[name] = bytes;

          total += bytes.length;
          success++;

          setLines(old => [
            ...old,
            f.name + ' → ' +
            r.width + ' × ' + r.height + ' px'
          ]);

        } catch {
          setLines(old => [
            ...old,
            f.name + ' — ' + tr(
              'Skipped: invalid or exceeds limits.',
              'Bỏ qua: ảnh lỗi hoặc vượt giới hạn.'
            )
          ]);
        }

        setDone(i + 1);
      }

      if (success) {

        const {zipSync} = await import('fflate');

        const bytes = zipSync(
          entries,
          {level: 0}
        );

        setArchive(new Blob(
          [new Uint8Array(bytes)],
          {type: 'application/zip'}
        ));
      }

      setMessage(tr(
        'Completed: ' + success + '/' + files.length + ' images.',
        'Hoàn thành: ' + success + '/' + files.length + ' ảnh.'
      ));

    } catch {
      setMessage(tr(
        'Cannot create ZIP. Try fewer images.',
        'Không thể tạo ZIP. Hãy thử ít ảnh hơn.'
      ));

    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setSettings({...DEFAULT});
    setFiles([]);
    clearResult();

    if (input.current) {
      input.current.value = '';
    }
  }

  function numberField(
    key: 'width' | 'height' | 'percent',
    label: string,
    max: number
  ) {
    return (
      <div className="utility-field">

        <label htmlFor={'batch-' + key}>
          {label}
        </label>

        <input
          id={'batch-' + key}
          type="number"
          min="1"
          max={max}
          step={key === 'percent' ? 'any' : '1'}
          value={settings[key]}
          disabled={busy}
          onChange={e => update(key, e.target.value)}
        />

      </div>
    );
  }

  return (
    <section
      className="panel editor-panel"
      style={{marginTop: 18}}
    >

      <div className="section-heading">

        <h3>
          {tr(
            'Batch Image Resize',
            'Đổi kích thước ảnh hàng loạt'
          )}
        </h3>

        <small>
          {tr(
            'Pro feature · Free trial',
            'Tính năng Pro · Đang dùng thử miễn phí'
          )}
        </small>

      </div>

      <p
        className="muted"
        style={{margin: '8px 0 16px'}}
      >
        {tr(
          'Resize multiple images with the same configuration.',
          'Đổi kích thước nhiều ảnh theo cùng một cấu hình.'
        )}
      </p>

      <div className="editor-grid">

        <div className="utility-fields">

          <div className="utility-field">

            <label htmlFor="batch-file">
              {tr('Choose images', 'Chọn nhiều ảnh')}
            </label>

            <input
              id="batch-file"
              ref={input}
              type="file"
              multiple
              accept="image/png,image/jpeg,image/webp"
              disabled={busy}
              onChange={e => choose(e.target.files)}
            />

            <small>
              {files.length} / {MAX_FILES}
              {' '}
              {tr('images', 'ảnh')}
              {' · PNG/JPEG/WebP'}
            </small>

            <small>
              {tr(
                '15 MiB / 20 MP per image; 60 MiB total input or output.',
                '15 MiB / 20 MP mỗi ảnh; tổng đầu vào hoặc đầu ra tối đa 60 MiB.'
              )}
            </small>

          </div>

          <div className="utility-field">

            <label htmlFor="batch-mode">
              {tr('Resize mode', 'Chế độ resize')}
            </label>

            <select
              id="batch-mode"
              value={settings.mode}
              disabled={busy}
              onChange={e => update(
                'mode',
                e.target.value as Settings['mode']
              )}
            >

              <option value="fit">
                {tr(
                  'Fit within box (keep aspect ratio)',
                  'Vừa khung (giữ tỷ lệ ảnh)'
                )}
              </option>

              <option value="pixels">
                {tr(
                  'Exact dimensions (may stretch)',
                  'Kích thước chính xác (có thể méo ảnh)'
                )}
              </option>

              <option value="percent">
                {tr(
                  'Percentage',
                  'Tỷ lệ phần trăm'
                )}
              </option>

            </select>

          </div>

          {settings.mode === 'percent'

            ? numberField('percent', '%', 400)

            : (
              <div className="studio-two">

                {numberField(
                  'width',
                  tr('Width (px)', 'Rộng (px)'),
                  8192
                )}

                {numberField(
                  'height',
                  tr('Height (px)', 'Cao (px)'),
                  8192
                )}

              </div>
            )
          }

          <div
            className="actions"
            style={{marginTop: 0}}
          >

            <button
              type="button"
              className="secondary"
              disabled={busy}
              onClick={savePreset}
            >
              {tr(
                'Save configuration',
                'Lưu cấu hình'
              )}
            </button>

            <button
              type="button"
              className="secondary"
              disabled={busy}
              onClick={loadPreset}
            >
              {tr(
                'Load configuration',
                'Dùng cấu hình đã lưu'
              )}
            </button>

          </div>

          <small>
            {tr(
              'One configuration is saved on this browser; images are not saved.',
              'Lưu một cấu hình trên trình duyệt này; không lưu ảnh.'
            )}
          </small>

        </div>

        <div className="utility-fields">

          <div className="section-heading">

            <label htmlFor="batch-result">
              {tr(
                'Batch result',
                'Kết quả hàng loạt'
              )}
            </label>

            <small>
              {done}/{files.length}
            </small>

          </div>

          <progress
            aria-label={tr(
              'Processing progress',
              'Tiến độ xử lý'
            )}
            value={done}
            max={Math.max(1, files.length)}
            style={{width: '100%'}}
          />

          <textarea
            id="batch-result"
            className="studio-output"
            readOnly
            value={lines.join('\n')}
            placeholder={tr(
              'Results will appear here…',
              'Kết quả sẽ xuất hiện tại đây…'
            )}
          />

          {url && archive && (

            <a
              className="secondary studio-download"
              href={url}
              download="toolora-resized-images.zip"
            >
              {tr(
                'Download ZIP',
                'Tải ZIP chứa tất cả ảnh'
              )}
            </a>

          )}

        </div>

      </div>

      <div className="actions">

        <button
          type="button"
          className="primary"
          disabled={busy || !files.length}
          onClick={() => void run()}
        >
          {busy
            ? tr('Processing…', 'Đang xử lý…')
            : tr(
              'Resize all images',
              'Resize tất cả ảnh'
            )
          }
        </button>

        <button
          type="button"
          className="secondary"
          disabled={busy}
          onClick={reset}
        >
          {tr('Reset batch', 'Đặt lại hàng loạt')}
        </button>

      </div>

      <p
        aria-live="polite"
        className="status"
      >
        {message}
      </p>

    </section>
  );
}