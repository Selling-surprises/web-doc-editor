/**
 * 移动端「插入表格」独立界面
 * 由底部工具栏表格子面板的「插入表格」按钮打开：
 * 点按/拖选网格设定行列，或直接输入行列数，确认后插入到文档光标处
 */
import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus } from 'lucide-react';

const GRID_MAX = 10;

interface MobileTableInsertDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onInsertTable: (rows: number, cols: number) => void;
}

export function MobileTableInsertDialog({ open, onOpenChange, onInsertTable }: MobileTableInsertDialogProps) {
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(3);

  const insert = () => {
    const r = Math.min(GRID_MAX, Math.max(1, rows || 1));
    const c = Math.min(GRID_MAX, Math.max(1, cols || 1));
    onInsertTable(r, c);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[calc(100%-2rem)] sm:max-w-sm gap-4">
        <DialogHeader>
          <DialogTitle>插入表格</DialogTitle>
        </DialogHeader>

        {/* 点按/拖选网格（行优先高亮） */}
        <div style={{ userSelect: 'none' }} className="flex justify-center">
          <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${GRID_MAX}, 26px)` }}>
            {Array.from({ length: GRID_MAX * GRID_MAX }).map((_, i) => {
              const r = Math.floor(i / GRID_MAX);
              const c = i % GRID_MAX;
              const active = r < rows && c < cols;
              return (
                <button
                  key={i}
                  type="button"
                  aria-label={`${r + 1}行${c + 1}列`}
                  className={`h-[26px] w-[26px] rounded-[4px] border touch-target ${
                    active ? 'border-primary bg-primary/25' : 'border-border bg-muted/40'
                  }`}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    setRows(r + 1);
                    setCols(c + 1);
                  }}
                />
              );
            })}
          </div>
        </div>
        <div className="text-center text-xs text-muted-foreground">已选择 {rows} 行 × {cols} 列（点按网格设定）</div>

        {/* 直接输入行列数 */}
        <div className="flex items-center justify-center gap-2">
          <span className="text-sm text-muted-foreground">行</span>
          <Input
            type="number"
            min={1}
            max={GRID_MAX}
            value={rows}
            onChange={(e) => setRows(parseInt(e.target.value || '1', 10))}
            className="h-11 w-20"
            inputMode="numeric"
          />
          <span className="text-sm text-muted-foreground">列</span>
          <Input
            type="number"
            min={1}
            max={GRID_MAX}
            value={cols}
            onChange={(e) => setCols(parseInt(e.target.value || '1', 10))}
            className="h-11 w-20"
            inputMode="numeric"
          />
        </div>

        <Button
          className="mx-auto h-12 w-full gap-1 touch-target text-base sm:w-auto sm:px-8"
          onPointerDown={(e) => e.preventDefault()}
          onClick={insert}
        >
          <Plus className="h-4 w-4" /> 确认插入 {rows}×{cols}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
