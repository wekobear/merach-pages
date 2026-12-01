import React, { useEffect, useRef, useState } from 'react';
import { Search, FileText, Layers, Palette } from 'lucide-react';
import { ALL_SIDEBAR_ITEMS, LAYER_LABELS } from '../data/navigation';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (itemId: string) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({ open, onClose, onNavigate }) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  if (!open) return null;

  const filtered = ALL_SIDEBAR_ITEMS.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.label.toLowerCase().includes(q) ||
      (item.enName || '').toLowerCase().includes(q) ||
      (item.cnName || '').toLowerCase().includes(q) ||
      (item.subGroup || '').toLowerCase().includes(q) ||
      LAYER_LABELS[item.layer].toLowerCase().includes(q)
    );
  }).slice(0, 24);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/30 px-4 pt-[12vh] backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="hero-overlay w-full max-w-[560px] overflow-hidden rounded-[18px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[var(--separator)] px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-[var(--muted)]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索 78+ Merach 原子、分子、组织、模板或页面..."
            className="w-full bg-transparent text-[14px] text-[var(--foreground)] placeholder:text-[var(--muted-subtle)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-md bg-[var(--default)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--muted)] hover:text-[var(--foreground)]"
          >
            ESC
          </button>
        </div>

        <div className="max-h-[380px] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-[13.5px] text-[var(--muted)]">
              未找到匹配 “{query}” 的内容
            </div>
          ) : (
            filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onNavigate(item.id);
                  onClose();
                }}
                className="flex w-full cursor-pointer items-center justify-between rounded-[10px] px-3 py-2.5 text-left transition-colors hover:bg-[var(--default)]"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-[var(--background)] text-[var(--muted)]">
                    {item.layer === 'atoms' ? (
                      <Palette className="h-3.5 w-3.5" />
                    ) : item.layer === 'getting-started' ? (
                      <FileText className="h-3.5 w-3.5" />
                    ) : (
                      <Layers className="h-3.5 w-3.5" />
                    )}
                  </span>
                  <div>
                    <div className="text-[13.5px] font-medium text-[var(--foreground)]">
                      {item.label}
                    </div>
                    <div className="text-[11.5px] text-[var(--muted)]">
                      {LAYER_LABELS[item.layer]}
                      {item.subGroup ? ` · ${item.subGroup}` : ''}
                    </div>
                  </div>
                </div>
                <span className="text-[11px] text-[var(--muted-subtle)]">跳转 →</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
