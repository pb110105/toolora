
'use client';

import {useEffect, useState, useRef} from 'react';
import {type Locale, type Tool, href, tools} from '@/catalog/registry';
import {Icon} from '@/components/Icon';
import {ToolCard} from '@/components/Directory';
import {useWorkspace} from '@/components/AppShell';
import {audioMetadata, AUDIO_LIMIT} from './files';

const MAX_SECONDS = 180;
const MAX_FILES = 5;

type Settings = {
  start: string;
  end: string;
  volume: string;
  peak: string;
  fadeIn: string;
  fadeOut: string;
  speed: string;
};

const defaults: Settings = {
  start: '0',
  end: '',
  volume: '100',
  peak: '-1',
  fadeIn: '1',
  fadeOut: '1',
  speed: '1'
};

// ==================== VALIDATION ====================

function number(value: string, min: number, max: number) {
  const n = Number(value);

  if (
    !value.trim() ||
    !Number.isFinite(n) ||
    n < min ||
    n > max
  ) {
    throw Error('settings');
  }

  return n;
}

// ==================== WAV ENCODER ====================

export function encodeWav(
  buffer: Pick<
    AudioBuffer,
    'length' | 'numberOfChannels' |
    'sampleRate' | 'getChannelData'
  >
) {
  const channels = buffer.numberOfChannels;
  const size = buffer.length * channels * 2;

  const bytes = new ArrayBuffer(44 + size);
  const view = new DataView(bytes);

  const tag = (offset: number, name: string) =>
    [...name].forEach((c, i) =>
      view.setUint8(offset + i, c.charCodeAt(0))
    );

  tag(0, 'RIFF');
  view.setUint32(4, 36 + size, true);
  tag(8, 'WAVE');
  tag(12, 'fmt ');

  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, channels, true);
  view.setUint32(24, buffer.sampleRate, true);
  view.setUint32(28, buffer.sampleRate * channels * 2, true);
  view.setUint16(32, channels * 2, true);
  view.setUint16(34, 16, true);

  tag(36, 'data');
  view.setUint32(40, size, true);

  const data = Array.from(
    {length: channels},
    (_, c) => buffer.getChannelData(c)
  );

  let clipped = false;

  for (let i = 0; i < buffer.length; i++) {
    for (let c = 0; c < channels; c++) {
      const value = data[c][i];

      if (Math.abs(value) > 1) clipped = true;

      const x = Math.max(
        -1,
        Math.min(1, Number.isFinite(value) ? value : 0)
      );

      view.setInt16(
        44 + (i * channels + c) * 2,
        Math.round(x < 0 ? x * 32768 : x * 32767),
        true
      );
    }
  }

  return {
    blob: new Blob([bytes], {type: 'audio/wav'}),
    clipped
  };
}

// ==================== AUDIO PROCESSOR ====================

async function processAudio(
  id: string,
  files: File[],
  settings: Settings
) {
  if (
    !files.length ||
    files.length > (id === 'AUD-004' ? MAX_FILES : 1) ||
    files.some(f => !f.size) ||
    files.reduce((n, f) => n + f.size, 0) > AUDIO_LIMIT
  ) {
    throw Error('limit');
  }

  let total = 0;

  for (const file of files) {
    total += (await audioMetadata(file)).duration;

    if (total > MAX_SECONDS) {
      throw Error('limit');
    }
  }

  const context = new AudioContext({
    sampleRate: 44100
  });

  const buffers: AudioBuffer[] = [];

  try {
    total = 0;

    for (const file of files) {
      const buffer = await context.decodeAudioData(
        await file.arrayBuffer()
      );

      total += buffer.duration;

      if (
        total > MAX_SECONDS ||
        buffer.numberOfChannels > 2 ||
        !buffer.length
      ) {
        throw Error('limit');
      }

      buffers.push(buffer);
    }

    const rate = context.sampleRate;
    const first = buffers[0];

    const channels = Math.max(
      ...buffers.map(b => b.numberOfChannels)
    );

    let start = 0;
    let duration = total;
    let speed = 1;
    let gain = 1;
    let fadeIn = 0;
    let fadeOut = 0;

    // Cut audio
    if (id === 'AUD-002') {
      start = number(
        settings.start, 0, first.duration
      );

      const end = settings.end.trim()
        ? number(settings.end, 0, first.duration)
        : first.duration;

      if (end <= start) {
        throw Error('settings');
      }

      duration = end - start;
    }

    // Volume
    if (id === 'AUD-005') {
      gain = number(settings.volume, 0, 200) / 100;
    }

    // Peak normalization
    if (id === 'AUD-006') {
      const target =
        10 ** (number(settings.peak, -24, 0) / 20);

      let peak = 0;

      for (let c = 0; c < first.numberOfChannels; c++) {
        for (const value of first.getChannelData(c)) {
          peak = Math.max(peak, Math.abs(value));
        }
      }

      gain = peak > 0 ? target / peak : 1;
    }

    // Fade in / out
    if (id === 'AUD-007') {
      fadeIn = number(settings.fadeIn, 0, duration);
      fadeOut = number(settings.fadeOut, 0, duration);

      if (fadeIn + fadeOut > duration) {
        throw Error('settings');
      }
    }

    // Speed
    if (id === 'AUD-008') {
      speed = number(settings.speed, 0.5, 2);
    }

    // Reverse
    if (id === 'AUD-010') {
      for (let c = 0; c < first.numberOfChannels; c++) {
        first.getChannelData(c).reverse();
      }
    }

    const outputDuration = duration / speed;

    if (outputDuration > MAX_SECONDS) {
      throw Error('limit');
    }

    const frames = Math.round(outputDuration * rate);

    if (frames < 1) {
      throw Error('settings');
    }

    const offline = new OfflineAudioContext(
      channels,
      frames,
      rate
    );

    let position = 0;

    for (const buffer of buffers) {
      const source = offline.createBufferSource();
      const level = offline.createGain();

      source.buffer = buffer;
      source.playbackRate.value = speed;

      source.connect(level);
      level.connect(offline.destination);

      level.gain.value = gain;

      if (fadeIn > 0) {
        level.gain.setValueAtTime(0, 0);
        level.gain.linearRampToValueAtTime(
          gain,
          fadeIn
        );
      }

      if (fadeOut > 0) {
        level.gain.setValueAtTime(
          gain,
          outputDuration - fadeOut
        );

        level.gain.linearRampToValueAtTime(
          0,
          outputDuration
        );
      }

      if (id === 'AUD-002') {
        source.start(0, start, duration);
      } else {
        source.start(position);
      }

      position += buffer.duration / speed;
    }

    const rendered = await offline.startRendering();

    return {
      ...encodeWav(rendered),
      duration: rendered.duration,
      channels: rendered.numberOfChannels,
      rate
    };
  } finally {
    await context.close();
  }
}

// ==================== AUDIO EDITOR UI ====================

export function AudioEditor({
  tool,
  locale
}: {
  tool: Tool;
  locale: Locale;
}) {
  const t = (en: string, vi: string) =>
    locale === 'vi' ? vi : en;

  const id = tool.id;
  const merge = id === 'AUD-004';

  const [files, setFiles] = useState<File[]>([]);
  const [settings, setSettings] = useState(defaults);
  const [busy, setBusy] = useState(false);

  const [result, setResult] = useState<
    Awaited<ReturnType<typeof processAudio>> | null
  >(null);

  const [url, setUrl] = useState('');
  const [error, setError] = useState('');

  const fileRef = useRef<HTMLInputElement>(null);

  const {
    record,
    favorites,
    toggleFavorite
  } = useWorkspace();

  useEffect(() => {
    if (!result) {
      setUrl('');
      return;
    }

    const next = URL.createObjectURL(result.blob);

    setUrl(next);

    return () => URL.revokeObjectURL(next);
  }, [result]);

  function change(
    key: keyof Settings,
    value: string
  ) {
    setSettings(s => ({
      ...s,
      [key]: value
    }));

    setResult(null);
    setError('');
  }

  function field(
    key: keyof Settings,
    label: string,
    placeholder = ''
  ) {
    return (
      <div className="utility-field">
        <label htmlFor={'audio-' + key}>
          {label}
        </label>

        <input
          id={'audio-' + key}
          type="number"
          step="any"
          value={settings[key]}
          placeholder={placeholder}
          onChange={e => change(key, e.target.value)}
          disabled={busy}
        />
      </div>
    );
  }

  function move(i: number, delta: number) {
    setFiles(old => {
      const next = [...old];
      const j = i + delta;

      if (j >= 0 && j < next.length) {
        [next[i], next[j]] = [next[j], next[i]];
      }

      return next;
    });

    setResult(null);
    setError('');
  }

  async function run() {
    setResult(null);
    setError('');
    setBusy(true);

    try {
      const output = await processAudio(
        id,
        files,
        settings
      );

      setResult(output);
      record(id);
    } catch (e) {
      const code = e instanceof Error
        ? e.message
        : '';

      setError(
        code === 'limit'
          ? t(
              'Limits exceeded (30 MiB total, 180 seconds, mono/stereo).',
              'Vượt giới hạn (tổng 30 MiB, 180 giây, mono/stereo).'
            )
          : code === 'settings'
          ? t(
              'Please check the settings and audio duration.',
              'Kiểm tra thông số và thời lượng âm thanh.'
            )
          : t(
              'This audio could not be decoded or processed.',
              'Không thể giải mã hoặc xử lý tệp âm thanh này.'
            )
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <nav className="breadcrumb">
        <a href={href(locale, 'tools')}>
          {t('All tools', 'Tất cả công cụ')}
        </a>
        {' / '}
        <a href={href(locale, 'categories/audio')}>
          {t('Audio', 'Âm thanh')}
        </a>
        {' / '}
        {tool[locale].name}
      </nav>

      <div className="page-title tool-title">
        <span className="tool-icon">
          <Icon name="audio" size={30}/>
        </span>

        <div>
          <h1>{tool[locale].name}</h1>
          <p>{tool[locale].desc}</p>
        </div>

        <button
          type="button"
          className={
            'icon-btn ' +
            (favorites.includes(id) ? 'selected' : '')
          }
          aria-label={t('Favorite', 'Yêu thích')}
          aria-pressed={favorites.includes(id)}
          onClick={() => toggleFavorite(id)}
        >
          <Icon
            name="star"
            filled={favorites.includes(id)}
          />
        </button>
      </div>

      <section className="panel editor-panel">
        <form
          onSubmit={e => {
            e.preventDefault();
            void run();
          }}
        >
          <div className="editor-grid">

            <div className="utility-fields">

              <div className="utility-field">
                <label htmlFor="audio-file">
                  {t('Choose audio', 'Chọn âm thanh')}
                </label>

                <input
                  id="audio-file"
                  ref={fileRef}
                  type="file"
                  accept="audio/*,.mp3,.wav,.m4a,.ogg,.flac"
                  multiple={merge}
                  disabled={busy}
                  onChange={e => {
                    setFiles(
                      Array.from(e.target.files ?? [])
                    );
                    setResult(null);
                    setError('');
                  }}
                />

                <small>
                  {t(
                    '30 MiB total · 180 seconds total · max 5 files for merge',
                    'Tổng 30 MiB · tổng 180 giây · tối đa 5 tệp khi ghép'
                  )}
                </small>
              </div>

              {files.length > 0 && (
                <ol className="doc-files">
                  {files.map((f, i) => (
                    <li key={i}>
                      <span>{i + 1}. {f.name}</span>

                      {merge && (
                        <div>
                          <button
                            type="button"
                            aria-label={t('Move up', 'Lên')}
                            disabled={busy || i === 0}
                            onClick={() => move(i, -1)}
                          >
                            ↑
                          </button>

                          <button
                            type="button"
                            aria-label={t('Move down', 'Xuống')}
                            disabled={
                              busy || i === files.length - 1
                            }
                            onClick={() => move(i, 1)}
                          >
                            ↓
                          </button>
                        </div>
                      )}
                    </li>
                  ))}
                </ol>
              )}

              {id === 'AUD-002' && (
                <>
                  {field(
                    'start',
                    t('Start (seconds)', 'Bắt đầu (giây)')
                  )}

                  {field(
                    'end',
                    t(
                      'End (seconds, blank = end)',
                      'Kết thúc (giây, bỏ trống = hết)'
                    ),
                    t('End of file', 'Hết tệp')
                  )}
                </>
              )}

              {id === 'AUD-005' && field(
                'volume',
                t(
                  'Volume (0–200%)',
                  'Âm lượng (0–200%)'
                )
              )}

              {id === 'AUD-006' && field(
                'peak',
                t(
                  'Peak target (−24 to 0 dBFS)',
                  'Mức đỉnh mục tiêu (−24 đến 0 dBFS)'
                )
              )}

              {id === 'AUD-007' && (
                <>
                  {field(
                    'fadeIn',
                    t('Fade in (seconds)', 'Fade in (giây)')
                  )}

                  {field(
                    'fadeOut',
                    t('Fade out (seconds)', 'Fade out (giây)')
                  )}
                </>
              )}

              {id === 'AUD-008' && (
                <>
                  {field(
                    'speed',
                    t(
                      'Speed (0.5–2×)',
                      'Tốc độ (0,5–2×)'
                    )
                  )}

                  <small>
                    {t(
                      'Pitch also changes.',
                      'Cao độ cũng thay đổi.'
                    )}
                  </small>
                </>
              )}

              <small>
                {t(
                  'Output: WAV PCM 16-bit.',
                  'Đầu ra: WAV PCM 16-bit.'
                )}
              </small>

            </div>

            <div className="utility-fields">
              <strong>{t('Result', 'Kết quả')}</strong>

              {result && url ? (
                <>
                  <audio
                    controls
                    src={url}
                    style={{width: '100%'}}
                  />

                  <p>
                    {result.duration.toFixed(2)} s
                    {' · '}
                    {result.rate} Hz
                    {' · '}
                    {result.channels === 1 ? 'Mono' : 'Stereo'}
                    {' · '}
                    {(result.blob.size / 1048576).toFixed(2)} MiB
                  </p>

                  {result.clipped && (
                    <p role="alert" className="error">
                      {t(
                        'Clipping detected. Lower the gain for better sound.',
                        'Phát hiện vỡ tiếng do vượt mức đỉnh. Hãy giảm âm lượng.'
                      )}
                    </p>
                  )}

                  <a
                    className="secondary"
                    href={url}
                    download={'toolora-' + tool.slug + '.wav'}
                  >
                    {t('Download WAV', 'Tải WAV')}
                  </a>
                </>
              ) : (
                <p className="muted">
                  {t(
                    'Select audio and process it.',
                    'Chọn âm thanh và thực hiện xử lý.'
                  )}
                </p>
              )}

              {error && (
                <p role="alert" className="error">
                  {error}
                </p>
              )}
            </div>
          </div>

          <div className="actions">
            <button
              className="primary"
              type="submit"
              disabled={busy || !files.length}
            >
              {busy
                ? t('Processing…', 'Đang xử lý…')
                : t('Process', 'Xử lý')}
            </button>

            <button
              className="secondary"
              type="button"
              disabled={busy}
              onClick={() => {
                setFiles([]);
                setSettings(defaults);
                setResult(null);
                setError('');

                if (fileRef.current) {
                  fileRef.current.value = '';
                }
              }}
            >
              {t('Reset', 'Đặt lại')}
            </button>
          </div>
        </form>
      </section>

      <p className="muted">
        {t(
          'Audio is processed locally. Supported input formats depend on your browser.',
          'Âm thanh được xử lý trên thiết bị. Định dạng đầu vào tùy trình duyệt hỗ trợ.'
        )}
      </p>

      <h2>
        {t('Related tools', 'Công cụ liên quan')}
      </h2>

      <div className="tool-grid">
        {tools
          .filter(x =>
            x.category === 'audio' && x.id !== id
          )
          .map(x => (
            <ToolCard
              key={x.id}
              tool={x}
              locale={locale}
            />
          ))}
      </div>
    </>
  );
}
