import { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { CSSProperties, DragEvent } from 'react';
import { FileText, LoaderCircle, Trash2, UploadCloud, X } from 'lucide-react';
import { Progress } from './Progress';
import { cn, useControllableState, useLatest } from './utils';

/* Click & drag-and-drop upload with a 6px dashed dropzone, Star River Blue drag highlight, status badges, progress and image thumbnails. */

export type MerachUploadStatus = 'uploading' | 'ready' | 'error';
export type MerachUploadListType = 'list' | 'picture-card';

export interface MerachUploadFile {
  uid: string;
  name: string;
  /** Size in bytes. */
  size: number;
  /** MIME type. */
  type?: string;
  /** Object URL (or custom URL) used for the thumbnail preview. */
  url?: string;
  /** @default "uploading" */
  status: MerachUploadStatus;
  /** 0–100 while uploading. */
  percent?: number;
  /** Reason shown for the `error` status. */
  error?: string;
}

export interface MerachUploadProps {
  fileList?: MerachUploadFile[];
  /** @default [] */
  defaultFileList?: MerachUploadFile[];
  onChange?: (fileList: MerachUploadFile[]) => void;
  /**
   * Custom upload handler. Resolve with a preview URL (or void) to mark the file `ready`; reject to mark it `error`.
   * When omitted, images get an object URL and a short simulated progress ends in `ready`.
   */
  onUpload?: (file: File) => Promise<string | void> | string | void;
  /** Comma-separated MIME types or extensions, e.g. "image/*,.pdf". */
  accept?: string;
  /** @default false */
  multiple?: boolean;
  /** Maximum number of files; the dropzone hides once reached. */
  maxCount?: number;
  /** Per-file size limit; larger files are listed with an `error` status. */
  maxSizeMB?: number;
  /**
   * `list` = rows with thumbnail, size, status and progress; `picture-card` = thumbnail grid.
   * @default "list"
   */
  listType?: MerachUploadListType;
  /** @default false */
  disabled?: boolean;
  /** Extra guidance rendered under the dropzone title. */
  hint?: string;
  className?: string;
  style?: CSSProperties;
}

const STATUS_META: Record<MerachUploadStatus, { label: string; className: string }> = {
  uploading: { label: '上传中', className: 'bg-[#14C3FF]/12 text-[#006B99] dark:text-[#14C3FF]' },
  ready: { label: '已完成', className: 'bg-[#08D994]/12 text-[#066A50] dark:text-[#08D994]' },
  error: { label: '失败', className: 'bg-[#D32F2F]/10 text-[#B71C1C] dark:text-[#FF6B66]' },
};

const isImage = (file: { type?: string }) => Boolean(file.type?.startsWith('image/'));

function createUid(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function formatSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const index = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const value = bytes / 1024 ** index;
  const rounded = index === 0 ? value : value < 10 ? value.toFixed(1) : Math.round(value);
  return `${rounded} ${units[index]}`;
}

function accepts(file: File, accept?: string): boolean {
  const patterns = accept?.toLowerCase().split(',').map((part) => part.trim()).filter(Boolean);
  if (!patterns?.length) return true;
  const filename = file.name.toLowerCase();
  const mime = file.type.toLowerCase();
  return patterns.some((pattern) => {
    if (pattern.startsWith('.')) return filename.endsWith(pattern);
    if (pattern.endsWith('/*')) return mime.startsWith(pattern.slice(0, -1));
    return mime === pattern;
  });
}

export const Upload: React.FC<MerachUploadProps> = ({
  fileList,
  defaultFileList,
  onChange,
  onUpload,
  accept,
  multiple = false,
  maxCount,
  maxSizeMB,
  listType = 'list',
  disabled = false,
  hint,
  className,
  style,
}) => {
  const [files, setFiles] = useControllableState<MerachUploadFile[]>({
    value: fileList,
    defaultValue: defaultFileList,
    finalValue: [],
    onChange,
  });
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const descriptionId = useId();
  const dragDepth = useRef(0);
  const objectUrls = useRef(new Set<string>());
  const jobs = useRef(new Map<string, { file: File; handler?: MerachUploadProps['onUpload']; stop?: () => void }>());
  const [inputVersion, setInputVersion] = useState(0);
  const filesRef = useLatest(files);
  const reachedMax = maxCount !== undefined && files.length >= maxCount;

  useEffect(() => () => {
    jobs.current.forEach((job) => job.stop?.());
    jobs.current.clear();
    objectUrls.current.forEach((url) => URL.revokeObjectURL(url));
    objectUrls.current.clear();
  }, []);

  const patch = useCallback(
    (uid: string, changes: Partial<MerachUploadFile>) => {
      setFiles((previous) => {
        const index = previous.findIndex((file) => file.uid === uid && file.status === 'uploading');
        if (index < 0) return previous;
        return previous.map((file, position) => position === index ? { ...file, ...changes } : file);
      });
    },
    [setFiles],
  );

  useEffect(() => {
    const urlsInUse = new Set(files.map((file) => file.url));
    for (const url of objectUrls.current) {
      if (!urlsInUse.has(url)) {
        URL.revokeObjectURL(url);
        objectUrls.current.delete(url);
      }
    }

    const uploads = new Set(files.filter((file) => file.status === 'uploading').map((file) => file.uid));
    for (const [uid, job] of jobs.current) {
      if (!uploads.has(uid)) {
        job.stop?.();
        jobs.current.delete(uid);
        continue;
      }
      if (job.stop) continue;

      if (job.handler) {
        const handler = job.handler;
        let active = true;
        job.stop = () => { active = false; };
        void (async () => {
          try {
            const result = await handler(job.file);
            if (active) patch(uid, {
              status: 'ready',
              percent: 100,
              ...(typeof result === 'string' ? { url: result } : {}),
            });
          } catch (error) {
            if (active) patch(uid, { status: 'error', error: error instanceof Error ? error.message : '上传失败' });
          }
        })();
      } else {
        const timer = window.setInterval(() => {
          const file = filesRef.current.find((entry) => entry.uid === uid && entry.status === 'uploading');
          if (!file) {
            window.clearInterval(timer);
            return;
          }
          const percent = Math.min(100, (file.percent ?? 0) + 20 + Math.round(Math.random() * 15));
          patch(uid, percent >= 100 ? { percent: 100, status: 'ready' } : { percent });
          if (percent >= 100) window.clearInterval(timer);
        }, 160);
        job.stop = () => window.clearInterval(timer);
      }
    }
  }, [files, filesRef, inputVersion, patch]);

  const processFiles = (list: FileList | null) => {
    if (disabled || !list) return;
    const slots = maxCount === undefined ? list.length : Math.max(0, maxCount - files.length);
    const added = Array.from(list)
      .filter((file) => accepts(file, accept))
      .slice(0, multiple ? slots : Math.min(1, slots))
      .map((file): MerachUploadFile => {
        const uid = createUid();
        const tooLarge = maxSizeMB !== undefined && file.size > maxSizeMB * 1024 * 1024;
        const url = !tooLarge && !onUpload && isImage(file) ? URL.createObjectURL(file) : undefined;
        if (url) objectUrls.current.add(url);
        if (!tooLarge) jobs.current.set(uid, { file, handler: onUpload });
        return {
          uid,
          name: file.name,
          size: file.size,
          type: file.type,
          url,
          percent: 0,
          status: tooLarge ? 'error' : 'uploading',
          error: tooLarge ? `超过 ${maxSizeMB}MB 大小限制` : undefined,
        };
      });
    if (added.length === 0) return;
    setFiles((previous) => [...previous, ...added]);
    // Reconcile resources even if a controlled owner rejects the proposed list.
    setInputVersion((previous) => previous + 1);
  };

  const remove = (entry: MerachUploadFile) => {
    setFiles((previous) => previous.filter((file) => file.uid !== entry.uid));
  };

  const openPicker = () => {
    if (!disabled && !reachedMax) inputRef.current?.click();
  };

  const onDragEnter = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (disabled || reachedMax) return;
    dragDepth.current += 1;
    setDragging(true);
  };

  const onDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = disabled || reachedMax ? 'none' : 'copy';
  };

  const onDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    dragDepth.current = Math.max(0, dragDepth.current - 1);
    if (dragDepth.current === 0) setDragging(false);
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    dragDepth.current = 0;
    setDragging(false);
    processFiles(event.dataTransfer.files);
  };

  const constraints = [
    accept && `支持 ${accept}`,
    maxSizeMB !== undefined && `单个文件不超过 ${maxSizeMB}MB`,
    maxCount !== undefined && `最多 ${maxCount} 个`,
    multiple && '可多选',
  ].filter(Boolean) as string[];
  const description = [hint, constraints.join(' · ')].filter(Boolean).join(' · ');
  const isCard = listType === 'picture-card';

  const dropzone = reachedMax ? null : (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled || undefined}
      aria-label="上传文件"
      aria-describedby={!isCard && description ? descriptionId : undefined}
      onClick={openPicker}
      onKeyDown={(event) => {
        if ((event.key === 'Enter' || event.key === ' ') && !disabled) {
          event.preventDefault();
          openPicker();
        }
      }}
      onDragEnter={onDragEnter}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={cn(
        'group flex flex-col items-center justify-center gap-1.5 rounded-[6px] border-2 border-dashed text-center transition-colors duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14C3FF]',
        dragging
          ? 'border-[#14C3FF] bg-[#14C3FF]/10'
          : 'border-[var(--merach-gray-3)] bg-[var(--surface)] hover:border-black/35 dark:hover:border-white/40',
        disabled && 'cursor-not-allowed opacity-40',
        isCard
          ? 'h-24 w-24 shrink-0 sm:h-28 sm:w-28'
          : 'cursor-pointer px-6 py-8',
      )}
    >
      <span
        className={cn(
          'flex shrink-0 items-center justify-center rounded-[6px] bg-[var(--merach-gray-1)] text-[var(--foreground)] transition-colors group-hover:bg-[var(--default-hover)]',
          isCard ? 'h-8 w-8' : 'h-10 w-10',
        )}
        aria-hidden
      >
        <UploadCloud className={isCard ? 'h-4 w-4' : 'h-5 w-5'} />
      </span>
      <span className={cn('font-medium text-[var(--foreground)]', isCard ? 'text-[12px]' : 'text-[14px]')}>
        {isCard ? '上传' : '点击或拖拽文件到此处上传'}
      </span>
      {!isCard && description && (
        <span id={descriptionId} className="text-[12px] tabular-nums text-[var(--muted)]">{description}</span>
      )}
    </div>
  );

  const removeButton = (file: MerachUploadFile, overlay: boolean) => (
    <button
      type="button"
      aria-label={`移除 ${file.name}`}
      disabled={disabled}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        remove(file);
      }}
      className={cn(
        'flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14C3FF] disabled:cursor-not-allowed',
        overlay
          ? 'absolute right-1 top-1 bg-black/65 text-white opacity-0 group-hover:opacity-100 focus-visible:opacity-100'
          : 'text-[var(--muted)] hover:bg-[var(--default)] hover:text-[#B71C1C] dark:hover:text-[#FF6B66]',
      )}
    >
      {overlay ? <X className="h-3.5 w-3.5" /> : <Trash2 className="h-4 w-4" />}
    </button>
  );

  const thumbnail = (file: MerachUploadFile, className: string) =>
    file.url ? (
      <a
        href={file.url}
        target="_blank"
        rel="noreferrer"
        aria-label={`预览 ${file.name}`}
        className={cn('block overflow-hidden bg-[var(--merach-gray-1)]', className)}
        onClick={(event) => event.stopPropagation()}
      >
        <img src={file.url} alt={file.name} className="h-full w-full object-cover" />
      </a>
    ) : (
      <span className={cn('flex items-center justify-center overflow-hidden bg-[var(--merach-gray-1)] text-[var(--muted)]', className)}>
        <FileText className="h-5 w-5" aria-hidden />
      </span>
    );

  return (
    <div className={cn('w-full', className)} style={style}>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        tabIndex={-1}
        aria-hidden
        className="sr-only"
        onChange={(event) => {
          processFiles(event.target.files);
          event.target.value = '';
        }}
      />
      {!isCard && dropzone}
      {isCard ? (
        <div role="list" aria-label="文件列表" className="mt-3 flex flex-wrap gap-3">
          {dropzone}
          {files.map((file) => (
            <div
              key={file.uid}
              role="listitem"
              className="group relative h-24 w-28 overflow-hidden rounded-[6px] border border-[var(--merach-gray-3)] bg-[var(--surface)] sm:h-28 sm:w-32"
            >
              {thumbnail(file, 'h-full w-full')}
              {!file.url && (
                <span className="absolute inset-x-0 bottom-0 truncate bg-white/90 px-1 text-center text-[11px] text-black dark:bg-black/75 dark:text-white">
                  {file.name}
                </span>
              )}
              {file.status === 'uploading' ? (
                <span
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(file.percent ?? 0)}
                  aria-label={`${file.name} 上传进度`}
                  className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-black/60 text-[12px] text-white"
                >
                  <LoaderCircle className="h-4 w-4 motion-safe:animate-spin" aria-hidden />
                  <span className="tabular-nums">{Math.round(file.percent ?? 0)}%</span>
                </span>
              ) : (
                <span className="absolute inset-x-0 bottom-0 bg-[var(--surface)]">
                  <span className={cn('block truncate px-1 py-0.5 text-center text-[11px] font-medium', STATUS_META[file.status].className)}>
                    {file.status === 'error' ? file.error ?? STATUS_META.error.label : STATUS_META.ready.label}
                  </span>
                </span>
              )}
              {removeButton(file, true)}
            </div>
          ))}
        </div>
      ) : (
        files.length > 0 && (
          <ul aria-label="文件列表" className="mt-3 space-y-2">
            {files.map((file) => (
              <li
                key={file.uid}
                className="flex items-center gap-3 rounded-[6px] border border-[var(--merach-gray-3)] bg-[var(--surface)] px-3 py-2"
              >
                {thumbnail(file, 'h-10 w-10 shrink-0 rounded-[4px]')}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <span className="truncate text-[14px] text-[var(--foreground)]">{file.name}</span>
                    <span className="shrink-0 text-[12px] tabular-nums text-[var(--muted)]">{formatSize(file.size)}</span>
                  </div>
                  {file.status === 'uploading' ? (
                    <Progress
                      percent={file.percent ?? 0}
                      strokeHeight={4}
                      ariaLabel={`${file.name} 上传进度`}
                      className="mt-1.5"
                    />
                  ) : (
                    file.error && (
                      <div className="mt-0.5 text-[12px] text-[#B71C1C] dark:text-[#FF6B66]">{file.error}</div>
                    )
                  )}
                </div>
                <span
                  className={cn(
                    'inline-flex h-6 shrink-0 items-center gap-1 rounded-[4px] px-2 text-[12px] font-medium',
                    STATUS_META[file.status].className,
                  )}
                >
                  {file.status === 'uploading' && (
                    <>
                      <LoaderCircle className="h-3 w-3 motion-safe:animate-spin" aria-hidden />
                      <span className="tabular-nums">{Math.round(file.percent ?? 0)}%</span>
                    </>
                  )}
                  {STATUS_META[file.status].label}
                </span>
                {removeButton(file, false)}
              </li>
            ))}
          </ul>
        )
      )}
    </div>
  );
};

Upload.displayName = 'Merach.Upload';
