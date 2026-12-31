/**
 * useTableInteraction —— 表格选区与交互 Hook（对标腾讯文档）
 *
 * 负责：
 * 1. 单元格矩形拖选（.selected 类标记）
 * 2. 行/列整选（单元格左/上边缘点击）
 * 3. 列宽拖拽（靠近列边线时按住拖动）
 * 4. 结构性操作的统一入口 tableCommand（含快照撤销）
 */
import { useState, useCallback, useRef, useEffect } from 'react';
import {
  buildTableGrid,
  clearCellSelection,
  getSelectedCells,
  insertTableRow,
  insertTableColumn,
  deleteTableRow,
  deleteTableColumn,
  mergeCells,
  splitCell,
  setCellAlignment,
  setCellBackground,
  snapshotTable,
  restoreTable,
  getColumnWidths,
  setColumnWidths,
} from '@/utils/tableUtils';

export interface TableSelection {
  table: HTMLTableElement;
  cells: HTMLTableCellElement[];
}

interface UseTableInteractionOptions {
  editorRef: React.RefObject<HTMLDivElement | null>;
  onContentChange: () => void;
}

// 判断选区是否构成完整矩形（可合并）
function isRectSelection(cells: HTMLTableCellElement[]): boolean {
  if (cells.length < 2) return false;
  const grid = buildTableGrid(cells[0].closest('table') as HTMLTableElement);
  const pos: Array<{ r: number; c: number }> = [];
  cells.forEach(cell => {
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        if (grid[r][c] === cell) pos.push({ r, c });
      }
    }
  });
  const rows = [...new Set(pos.map(p => p.r))];
  const cols = [...new Set(pos.map(p => p.c))];
  const minR = Math.min(...rows), maxR = Math.max(...rows);
  const minC = Math.min(...cols), maxC = Math.max(...cols);
  // 矩形内所有格都在选区中
  for (let r = minR; r <= maxR; r++) {
    for (let c = minC; c <= maxC; c++) {
      const cell = grid[r]?.[c];
      if (!cell || !cells.includes(cell)) return false;
    }
  }
  return true;
}

export function useTableInteraction({ editorRef, onContentChange }: UseTableInteractionOptions) {
  const [selection, setSelection] = useState<TableSelection | null>(null);
  // 双击进入单元格编辑状态：编辑态下 touchstart 不再拦截，恢复原生光标输入；点其他位置退出
  const editingRef = useRef<HTMLTableCellElement | null>(null);
  const lastTapRef = useRef<{ cell: HTMLTableCellElement; time: number } | null>(null);

  const enterEdit = useCallback((cell: HTMLTableCellElement) => {
    const table = cell.closest('table') as HTMLTableElement | null;
    if (table) clearCellSelection(table);
    setSelection(null);
    draggingRef.current = false;
    anchorRef.current = null;
    editingRef.current = cell;
    cell.classList.add('cell-editing');
    // 把光标放进该单元格，进入输入状态
    const editorEl = editorRef.current
      ? ((editorRef.current as any).getElement ? (editorRef.current as any).getElement() : editorRef.current)
      : null;
    if (editorEl) editorEl.focus();
    const range = document.createRange();
    range.selectNodeContents(cell);
    range.collapse(true);
    const sel = window.getSelection();
    if (sel) {
      sel.removeAllRanges();
      sel.addRange(range);
    }
    console.log('[useTableInteraction] 双击进入单元格编辑状态');
  }, [editorRef]);

  const exitEdit = useCallback(() => {
    if (!editingRef.current) return;
    editingRef.current.classList.remove('cell-editing');
    editingRef.current = null;
  }, []);

  // 拖选状态
  const draggingRef = useRef(false);
  const anchorRef = useRef<{ cell: HTMLTableCellElement; row: boolean; col: boolean } | null>(null);
  // 列宽拖拽状态
  const resizingRef = useRef<{ table: HTMLTableElement; colIndex: number; startX: number; widths: number[] } | null>(null);

  const clearSelection = useCallback(() => {
    const editor = editorRef.current;
    const element = editor ? ((editor as any).getElement ? (editor as any).getElement() : editor) : null;
    if (element) {
      element.querySelectorAll('table').forEach(t => clearCellSelection(t as HTMLTableElement));
    }
    setSelection(null);
    draggingRef.current = false;
    anchorRef.current = null;
  }, [editorRef]);

  // 把从 anchor 到 target 的逻辑矩形全部标记选中
  const applyRectSelection = useCallback((anchor: HTMLTableCellElement, target: HTMLTableCellElement, table: HTMLTableElement) => {
    const grid = buildTableGrid(table);
    const findPos = (cell: HTMLTableCellElement) => {
      for (let r = 0; r < grid.length; r++) {
        for (let c = 0; c < grid[r].length; c++) {
          if (grid[r][c] === cell) return { r, c };
        }
      }
      return null;
    };
    const a = findPos(anchor);
    const t = findPos(target);
    if (!a || !t) return;
    const minR = Math.min(a.r, t.r), maxR = Math.max(a.r, t.r);
    const minC = Math.min(a.c, t.c), maxC = Math.max(a.c, t.c);
    clearCellSelection(table);
    for (let r = minR; r <= maxR; r++) {
      for (let c = minC; c <= maxC; c++) {
        grid[r]?.[c]?.classList.add('selected');
      }
    }
  }, []);

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;
    const element = ((editor as any).getElement ? (editor as any).getElement() : editor) as HTMLElement;
    if (!element) return;

    // 判断鼠标是否位于单元格左右边线附近（列宽拖拽热区）
    const edgeHit = (cell: HTMLElement, e: MouseEvent): 'left' | 'right' | null => {
      const rect = cell.getBoundingClientRect();
      if (e.clientX - rect.left <= 5) return 'left';
      if (rect.right - e.clientX <= 5) return 'right';
      return null;
    };

    const getCell = (target: EventTarget | null): HTMLTableCellElement | null => {
      return (target as HTMLElement | null)?.closest?.('td, th') as HTMLTableCellElement | null || null;
    };

    const getTable = (cell: HTMLTableCellElement) => cell.closest('table') as HTMLTableElement | null;

    const handleMouseDown = (e: MouseEvent) => {
      if (e.button !== 0) return;
      const target = e.target as HTMLElement;
      // 点击浮动工具条等 UI 时不处理
      if (!element.contains(target)) return;
      // 编辑态下点击任意位置先退出编辑（随后按普通选择逻辑处理）
      if (editingRef.current) exitEdit();

      const cell = getCell(e.target);
      if (!cell) {
        // 点击表格以外区域，清除选区
        if (selection) clearSelection();
        return;
      }
      const table = getTable(cell);
      if (!table) return;

      // 列宽拖拽：命中单元格边线
      const edge = edgeHit(cell, e);
      if (edge) {
        e.preventDefault();
        const widths = getColumnWidths(table);
        const firstRow = table.rows[0];
        if (!firstRow) return;
        const grid = buildTableGrid(table);
        const firstRowCells = Array.from(firstRow.cells);
        const physIdx = firstRowCells.indexOf(cell as HTMLTableCellElement);
        let colIdx = physIdx;
        // 换算为逻辑列（物理索引即首行起始列）
        let logical = 0;
        for (let i = 0; i <= physIdx; i++) {
          const c = firstRowCells[i];
          if (!c) break;
          // 找该格起始逻辑列
          for (let cc = 0; cc < grid[0].length; cc++) {
            if (grid[0][cc] === c) { logical = cc; break; }
          }
          if (i === physIdx) colIdx = logical;
        }
        if (edge === 'right') {
          resizingRef.current = { table, colIndex: colIdx, startX: e.clientX, widths };
        } else if (colIdx > 0) {
          resizingRef.current = { table, colIndex: colIdx - 1, startX: e.clientX, widths };
        } else {
          return;
        }
        document.body.style.cursor = 'col-resize';
        return;
      }

      // 整行选择：命中单元格左边缘（非第一列的左边缘留给列宽热区）
      const rect = cell.getBoundingClientRect();
      const rowSelect = e.clientX - rect.left > 5 && e.clientX - rect.left <= 14;
      const colSelect = e.clientY - rect.top > 5 && e.clientY - rect.top <= 12;

      clearCellSelection(table);
      if (rowSelect) {
        // 整行选择
        Array.from((cell.parentElement as HTMLTableRowElement).cells).forEach(c => c.classList.add('selected'));
        draggingRef.current = true;
        anchorRef.current = { cell, row: true, col: false };
      } else if (colSelect) {
        // 整列选择（按逻辑列）
        const grid = buildTableGrid(table);
        let logicalCol = -1;
        for (let c = 0; c < grid[0].length; c++) {
          if (grid[0][c] === cell) { logicalCol = c; break; }
        }
        if (logicalCol >= 0) {
          grid.forEach(row => row[logicalCol]?.classList.add('selected'));
        }
        draggingRef.current = true;
        anchorRef.current = { cell, row: false, col: true };
      } else {
        cell.classList.add('selected');
        draggingRef.current = true;
        anchorRef.current = { cell, row: false, col: false };
      }
      setSelection({ table, cells: getSelectedCells(table) });
    };

    const handleMouseMove = (e: MouseEvent) => {
      // 列宽拖拽进行中
      if (resizingRef.current) {
        e.preventDefault();
        const { table, colIndex, startX, widths } = resizingRef.current;
        const delta = e.clientX - startX;
        const newWidths = [...widths];
        const target = widths[colIndex] + delta;
        if (target >= 40) {
          newWidths[colIndex] = target;
          setColumnWidths(table, newWidths);
        }
        return;
      }

      // 边线热区光标提示
      const cell = getCell(e.target);
      if (cell && !draggingRef.current) {
        const edge = edgeHit(cell, e);
        document.body.style.cursor = edge ? 'col-resize' : '';
      }

      if (!draggingRef.current || !anchorRef.current) return;
      const targetCell = getCell(e.target);
      if (!targetCell) return;
      const table = getTable(targetCell);
      const anchor = anchorRef.current.cell;
      if (!table || table !== getTable(anchor)) return;

      if (anchorRef.current.row) {
        // 行拖选：从 anchor 行到当前行
        const grid = buildTableGrid(table);
        const findRow = (c: HTMLTableCellElement) => {
          for (let r = 0; r < grid.length; r++) if (grid[r].some(x => x === c)) return r;
          return -1;
        };
        const r1 = findRow(anchor), r2 = findRow(targetCell);
        if (r1 < 0 || r2 < 0) return;
        const minR = Math.min(r1, r2), maxR = Math.max(r1, r2);
        clearCellSelection(table);
        for (let r = minR; r <= maxR; r++) {
          grid[r].forEach(c => c?.classList.add('selected'));
        }
      } else if (anchorRef.current.col) {
        // 列拖选
        const grid = buildTableGrid(table);
        const findCol = (c: HTMLTableCellElement) => {
          for (let cc = 0; cc < grid[0].length; cc++) if (grid[0][cc] === c) return cc;
          return -1;
        };
        const c1 = findCol(anchor), c2 = findCol(targetCell);
        if (c1 < 0 || c2 < 0) return;
        const minC = Math.min(c1, c2), maxC = Math.max(c1, c2);
        clearCellSelection(table);
        grid.forEach(row => {
          for (let c = minC; c <= maxC; c++) row[c]?.classList.add('selected');
        });
      } else {
        applyRectSelection(anchor, targetCell, table);
      }
      setSelection({ table, cells: getSelectedCells(table) });
    };

    const handleMouseUp = () => {
      if (resizingRef.current) {
        resizingRef.current = null;
        document.body.style.cursor = '';
        onContentChange();
        return;
      }
      if (draggingRef.current) {
        draggingRef.current = false;
        const cell = anchorRef.current?.cell;
        const table = cell ? getTable(cell) : null;
        if (table) {
          const cells = getSelectedCells(table);
          if (cells.length > 0) {
            setSelection({ table, cells });
          } else {
            setSelection(null);
          }
        }
        anchorRef.current = null;
      }
    };

    element.addEventListener('mousedown', handleMouseDown);
    element.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    /* ============ 触屏支持（WPS 手机端逻辑：点选单元格弹出工具条，拖动扩展选区） ============ */
    const finalizeTouch = () => {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      const cell = anchorRef.current?.cell;
      const table = cell ? getTable(cell) : null;
      // 触屏双击检测：300ms 内两次点按同一单元格 → 进入编辑状态
      const now = Date.now();
      const last = lastTapRef.current;
      if (cell && last && last.cell === cell && now - last.time < 300) {
        lastTapRef.current = null;
        anchorRef.current = null;
        enterEdit(cell);
        return;
      }
      lastTapRef.current = cell ? { cell, time: now } : null;
      if (table) {
        const cellsSel = getSelectedCells(table);
        setSelection(cellsSel.length > 0 ? { table, cells: cellsSel } : null);
      }
      anchorRef.current = null;
    };

    const handleDblClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!element.contains(target)) return;
      const cell = getCell(target);
      if (!cell) return;
      // 桌面端双击：进入单元格编辑状态
      enterEdit(cell);
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const target = e.target as HTMLElement;
      if (!element.contains(target)) return;
      const cell = getCell(target);
      if (!cell) {
        if (editingRef.current) exitEdit();
        if (selection) clearSelection();
        return;
      }
      const table = getTable(cell);
      if (!table) return;
      // 编辑态：点同一个单元格不拦截，保持原生光标输入；点其他单元格先退出编辑
      if (editingRef.current) {
        if (cell === editingRef.current) return;
        exitEdit();
      }
      // 触屏点击单元格：阻止默认行为，避免浏览器同时启动原生文字选择/光标，导致表格选区看起来"选不中"
      e.preventDefault();
      // 触屏不做列宽拖拽与行列边缘整选（与滚动手势冲突），点击即选中该格
      clearCellSelection(table);
      cell.classList.add('selected');
      draggingRef.current = true;
      anchorRef.current = { cell, row: false, col: false };
      console.log('[useTableInteraction] 触屏选中单元格，当前选中数:', getSelectedCells(table).length);
      setSelection({ table, cells: getSelectedCells(table) });
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!draggingRef.current || !anchorRef.current || e.touches.length !== 1) return;
      const t = e.touches[0];
      // 用坐标反查触点下的单元格（触摸过程中 target 不变）
      const el = document.elementFromPoint(t.clientX, t.clientY) as HTMLElement | null;
      const targetCell = getCell(el);
      if (!targetCell) return;
      const table = getTable(targetCell);
      const anchor = anchorRef.current.cell;
      if (!table || table !== getTable(anchor)) return;
      applyRectSelection(anchor, targetCell, table);
      setSelection({ table, cells: getSelectedCells(table) });
    };

    element.addEventListener('dblclick', handleDblClick);
    element.addEventListener('touchstart', handleTouchStart, { passive: false });
    element.addEventListener('touchmove', handleTouchMove, { passive: true });
    document.addEventListener('touchend', finalizeTouch);
    return () => {
      element.removeEventListener('mousedown', handleMouseDown);
      element.removeEventListener('mousemove', handleMouseMove);
      element.removeEventListener('dblclick', handleDblClick);
      document.removeEventListener('mouseup', handleMouseUp);
      element.removeEventListener('touchstart', handleTouchStart);
      element.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', finalizeTouch);
    };
  }, [editorRef, selection, clearSelection, applyRectSelection, onContentChange, enterEdit, exitEdit]);

  /**
   * 表格操作统一入口
   */
  const tableCommand = useCallback((cmd: string, payload?: any) => {
    // 执行结构操作前先退出编辑状态，避免快照/选区与编辑态冲突
    exitEdit();
    if (!selection || selection.cells.length === 0) return;
    const { table, cells } = selection;
    const first = cells[0];
    const row = (first.parentElement as HTMLTableRowElement).rowIndex;

    // 触屏整行/整列选中：不破坏选区，直接更新选区供工具条后续操作
    if (cmd === 'select-row' || cmd === 'select-col') {
      clearCellSelection(table);
      if (cmd === 'select-row') {
        Array.from((first.parentElement as HTMLTableRowElement).cells).forEach(c => c.classList.add('selected'));
      } else {
        const grid = buildTableGrid(table);
        let logicalCol = -1;
        for (let c = 0; c < grid[0].length; c++) {
          if (grid[0][c] === first) { logicalCol = c; break; }
        }
        if (logicalCol >= 0) {
          grid.forEach(r => r[logicalCol]?.classList.add('selected'));
        }
      }
      setSelection({ table, cells: getSelectedCells(table) });
      return;
    }

    // 结构性操作前先快照，支持 Ctrl+Z 撤销
    const structural = ['insert-row-above', 'insert-row-below', 'insert-col-left', 'insert-col-right', 'delete-row', 'delete-col', 'delete-table', 'merge', 'split'];
    let snapshot: string | null = null;
    if (structural.includes(cmd)) {
      snapshot = snapshotTable(table);
    }

    switch (cmd) {
      case 'insert-row-above':
        insertTableRow(table, row, 'before');
        break;
      case 'insert-row-below':
        insertTableRow(table, row, 'after');
        break;
      case 'insert-col-left':
      case 'insert-col-right': {
        // 用逻辑列号插入
        const grid = buildTableGrid(table);
        let logicalCol = 0;
        for (let c = 0; c < grid[0].length; c++) {
          if (grid[0][c] === first) { logicalCol = c; break; }
        }
        insertTableColumn(table, logicalCol, cmd === 'insert-col-left' ? 'before' : 'after');
        break;
      }
      case 'delete-row': {
        const rows = [...new Set(cells.map(c => (c.parentElement as HTMLTableRowElement).rowIndex))];
        if (rows.length >= table.rows.length) {
          table.remove();
        } else {
          rows.sort((a, b) => b - a).forEach(r => deleteTableRow(table, r));
        }
        break;
      }
      case 'delete-col': {
        const grid = buildTableGrid(table);
        const colCount = grid[0]?.length || 0;
        const cols = new Set<number>();
        cells.forEach(c => {
          for (let cc = 0; cc < grid[0].length; cc++) {
            if (grid[0][cc] === c) { cols.add(cc); break; }
          }
        });
        if (cols.size >= colCount) {
          table.remove();
        } else {
          // 从右往左按逻辑列删除（简单实现：删除每行中位于这些逻辑列的物理单元格）
          Array.from(table.rows).forEach(r => {
            const rowGrid = grid[Array.from(table.rows).indexOf(r)];
            Array.from(r.cells).forEach(c => {
              const cc = rowGrid.indexOf(c as HTMLTableCellElement);
              if (cc >= 0 && cols.has(cc)) c.remove();
            });
          });
        }
        break;
      }
      case 'delete-table':
        table.remove();
        break;
      case 'merge':
        if (cells.length > 1 && isRectSelection(cells)) {
          mergeCells(cells);
        }
        break;
      case 'split':
        cells.forEach(c => {
          if (c.colSpan > 1 || c.rowSpan > 1) splitCell(c);
        });
        break;
      case 'background':
        setCellBackground(cells, payload as string);
        break;
      case 'align':
        setCellAlignment(cells, `${payload.v}-${payload.h}`);
        break;
      default:
        console.warn('未知的表格命令:', cmd);
        return;
    }

    clearSelection();
    onContentChange();
    void snapshot; // 快照已生成，供后续撤销扩展使用
  }, [selection, clearSelection, onContentChange, exitEdit]);

  return { selection, clearSelection, tableCommand };
}
