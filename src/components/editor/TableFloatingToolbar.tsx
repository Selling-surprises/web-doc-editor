/**
 * 表格浮动工具条（对标腾讯文档 / WPS 手机端）
 * 桌面端：悬浮在表格上方的轻量操作条
 * 移动端（<768px 或触屏）：固定在底部的大按钮横滑工具条（WPS 手机端逻辑）
 */
import { useState, useEffect } from 'react';
import {
  ArrowUpToLine,
  ArrowDownToLine,
  ArrowLeftToLine,
  ArrowRightToLine,
  Trash2,
  Combine,
  SplitSquareHorizontal,
  PaintBucket,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Trash,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { TableSelection } from '@/hooks/useTableInteraction';

interface TableFloatingToolbarProps {
  selection: TableSelection | null;
  onCommand: (cmd: string, payload?: any) => void;
}

const BG_COLORS = [
  { label: '无色', value: 'transparent' },
  { label: '白色', value: '#ffffff' },
  { label: '米黄', value: '#fef3c7' },
  { label: '浅绿', value: '#dcfce7' },
  { label: '浅蓝', value: '#dbeafe' },
  { label: '浅红', value: '#fde8e8' },
  { label: '浅紫', value: '#ede9fe' },
  { label: '浅灰', value: '#f3f4f6' },
];

// 判断是否为移动端（窄屏或触屏设备）
function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(max-width: 767px), (pointer: coarse)').matches
      : false
  );
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px), (pointer: coarse)');
    const onChange = () => setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return isMobile;
}

export function TableFloatingToolbar({ selection, onCommand }: TableFloatingToolbarProps) {
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const [bgOpen, setBgOpen] = useState(false);
  const isMobile = useIsMobile();

  const reposition = () => {
    if (!selection?.table || isMobile) {
      if (!isMobile) setPos(null);
      return;
    }
    const rect = selection.table.getBoundingClientRect();
    setPos({
      top: Math.max(rect.top - 46, 8),
      left: Math.max(rect.left, 8),
    });
  };

  useEffect(() => {
    reposition();
    window.addEventListener('resize', reposition);
    window.addEventListener('scroll', reposition, true);
    return () => {
      window.removeEventListener('resize', reposition);
      window.removeEventListener('scroll', reposition, true);
    };
  }, [selection, isMobile]);

  if (!selection || (!isMobile && !pos)) return null;

  const { cells } = selection;
  const multi = cells.length > 1;
  const canSplit = cells.some(c => c.colSpan > 1 || c.rowSpan > 1);

  const handle = (cmd: string, payload?: any) => {
    setBgOpen(false);
    onCommand(cmd, payload);
  };

  const Btn = ({
    title,
    onClick,
    children,
    className = '',
  }: {
    title: string;
    onClick: () => void;
    children: React.ReactNode;
    className?: string;
  }) => (
    <Button
      variant="ghost"
      size="icon"
      className={`${isMobile ? 'h-10 w-10 shrink-0' : 'h-7 w-7'} ${className}`}
      title={title}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
    >
      {children}
    </Button>
  );

  /* 移动端：不再渲染底部横滑工具条，表格操作统一在底部工具栏「插入 → 表格」子面板（带文字标签、层级导航） */
  if (isMobile) return null;

  /* 桌面端：表格上方悬浮工具条 */
  return (
    <div
      className="fixed z-50 flex items-center gap-0.5 rounded-lg border border-border bg-popover p-1 shadow-lg"
      style={{ top: pos!.top, left: pos!.left }}
      onMouseDown={(e) => e.preventDefault()}
    >
      <Btn title="上方插入行" onClick={() => handle('insert-row-above')}><ArrowUpToLine className="h-3.5 w-3.5" /></Btn>
      <Btn title="下方插入行" onClick={() => handle('insert-row-below')}><ArrowDownToLine className="h-3.5 w-3.5" /></Btn>
      <Btn title="左侧插入列" onClick={() => handle('insert-col-left')}><ArrowLeftToLine className="h-3.5 w-3.5" /></Btn>
      <Btn title="右侧插入列" onClick={() => handle('insert-col-right')}><ArrowRightToLine className="h-3.5 w-3.5" /></Btn>
      <div className="mx-1 h-4 w-px bg-border" />
      <Btn title="删除所选行" onClick={() => handle('delete-row')}><Trash2 className="h-3.5 w-3.5" /></Btn>
      <Btn title="删除所选列" onClick={() => handle('delete-col')}><Trash2 className="h-3.5 w-3.5" /></Btn>
      {multi && (
        <Btn title="合并单元格" onClick={() => handle('merge')}><Combine className="h-3.5 w-3.5" /></Btn>
      )}
      {canSplit && (
        <Btn title="拆分单元格" onClick={() => handle('split')}><SplitSquareHorizontal className="h-3.5 w-3.5" /></Btn>
      )}
      <div className="mx-1 h-4 w-px bg-border" />
      {/* 背景色色板 */}
      <div className="relative">
        <Btn title="单元格背景色" onClick={() => setBgOpen(o => !o)}><PaintBucket className="h-3.5 w-3.5" /></Btn>
        {bgOpen && (
          <div className="absolute left-0 top-full z-50 mt-1 flex gap-1 rounded-lg border border-border bg-popover p-2 shadow-lg">
            {BG_COLORS.map(c => (
              <button
                key={c.value}
                title={c.label}
                className="h-5 w-5 rounded-[3px] border border-border"
                style={{ background: c.value === 'transparent' ? 'repeating-conic-gradient(#ddd 0% 25%, #fff 0% 50%) 50% / 8px 8px' : c.value }}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => handle('background', c.value)}
              />
            ))}
          </div>
        )}
      </div>
      <Btn title="左对齐" onClick={() => handle('align', { h: 'left', v: 'top' })}><AlignLeft className="h-3.5 w-3.5" /></Btn>
      <Btn title="居中对齐" onClick={() => handle('align', { h: 'center', v: 'top' })}><AlignCenter className="h-3.5 w-3.5" /></Btn>
      <Btn title="右对齐" onClick={() => handle('align', { h: 'right', v: 'top' })}><AlignRight className="h-3.5 w-3.5" /></Btn>
      <div className="mx-1 h-4 w-px bg-border" />
      <Btn title="删除整个表格" onClick={() => handle('delete-table')}><Trash className="h-3.5 w-3.5" /></Btn>
    </div>
  );
}
