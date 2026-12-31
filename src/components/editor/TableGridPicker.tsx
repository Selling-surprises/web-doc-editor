/**
 * 腾讯文档风格的插入表格网格选择器
 * 工具栏表格按钮 → Popover 内 10×8 网格，拖选行列即插入
 * 使用 Pointer 事件，鼠标与触屏均可拖选
 */
import { useState, useRef } from 'react';
import { Table2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

const MAX_COLS = 10;
const MAX_ROWS = 8;

interface TableGridPickerProps {
  onInsertTable: (rows: number, cols: number) => void;
}

export function TableGridPicker({ onInsertTable }: TableGridPickerProps) {
  const [hovered, setHovered] = useState<{ r: number; c: number } | null>(null);
  const [open, setOpen] = useState(false);
  const draggingRef = useRef(false);

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) {
      // 关闭时重置为默认 3×3 高亮
      draggingRef.current = false;
      setHovered({ r: 3, c: 3 });
    }
  };

  const handleEnter = (r: number, c: number) => {
    setHovered({ r, c });
  };

  const commit = (r: number, c: number) => {
    onInsertTable(r, c);
    setOpen(false);
  };

  // 通过坐标反查网格位置（触屏 move 时 target 不变，需按坐标计算）
  const posFromPoint = (x: number, y: number, el: HTMLElement) => {
    const rect = el.getBoundingClientRect();
    const col = Math.min(MAX_COLS, Math.max(0, Math.ceil((x - rect.left) / 20)));
    const row = Math.min(MAX_ROWS, Math.max(0, Math.ceil((y - rect.top) / 20)));
    return { r: row, c: col };
  };

  const activeR = hovered?.r ?? 0;
  const activeC = hovered?.c ?? 0;

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 touch-target"
          title="插入表格"
        >
          <Table2 className="h-4 w-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-3" onOpenAutoFocus={(e) => e.preventDefault()}>
        <div
          className="grid gap-[2px] select-none"
          style={{ gridTemplateColumns: `repeat(${MAX_COLS}, 20px)` }}
          onPointerDown={(e) => {
            e.preventDefault();
            draggingRef.current = true;
            const { r, c } = posFromPoint(e.clientX, e.clientY, e.currentTarget);
            if (r > 0 && c > 0) setHovered({ r, c });
          }}
          onPointerMove={(e) => {
            if (!draggingRef.current) return;
            const { r, c } = posFromPoint(e.clientX, e.clientY, e.currentTarget);
            if (r > 0 && c > 0) setHovered({ r, c });
          }}
          onPointerUp={(e) => {
            if (!draggingRef.current) return;
            const { r, c } = posFromPoint(e.clientX, e.clientY, e.currentTarget);
            if (r > 0 && c > 0) commit(r, c);
            draggingRef.current = false;
          }}
          onPointerLeave={() => {
            draggingRef.current = false;
          }}
        >
          {Array.from({ length: MAX_ROWS }).map((_, ri) =>
            Array.from({ length: MAX_COLS }).map((_, ci) => {
              const r = ri + 1;
              const c = ci + 1;
              const active = r <= activeR && c <= activeC;
              return (
                <div
                  key={`${ri}-${ci}`}
                  className={`h-[18px] w-[18px] rounded-[2px] border transition-colors ${
                    active ? 'border-primary bg-primary' : 'border-border bg-transparent'
                  }`}
                />
              );
            })
          )}
        </div>
        <div className="mt-2 text-center text-xs text-muted-foreground">
          {activeR > 0 ? `${activeR} 行 × ${activeC} 列` : '拖选行列插入表格'}
        </div>
      </PopoverContent>
    </Popover>
  );
}
