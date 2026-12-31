/**
 * 表格操作工具函数（重构版）
 * 保留原有 API，并新增网格模型、选区、快照撤销、列宽等能力，
 * 支撑对标腾讯文档 / 金山文档的表格交互体验。
 */

import { TableSettings } from '@/components/editor/TablePropertiesDialog';

// 复制单元格的完整样式到新单元格
function copyCellStyle(source: HTMLTableCellElement, target: HTMLTableCellElement) {
  const s = source.style;
  // 边框（含各方向）
  target.style.border = s.border;
  target.style.borderTop = s.borderTop;
  target.style.borderBottom = s.borderBottom;
  target.style.borderLeft = s.borderLeft;
  target.style.borderRight = s.borderRight;
  // 间距、宽度
  target.style.padding = s.padding || '8px 10px';
  target.style.width = s.width || '150px';
  // 背景与对齐
  target.style.backgroundColor = s.backgroundColor;
  target.style.textAlign = s.textAlign;
  target.style.verticalAlign = s.verticalAlign;
}

// 插入行
export function insertTableRow(table: HTMLTableElement, rowIndex: number, position: 'before' | 'after') {
  const targetRow = table.querySelectorAll('tr')[rowIndex] as HTMLTableRowElement;
  if (!targetRow) return;

  const newRow = table.insertRow(position === 'before' ? rowIndex : rowIndex + 1);
  const colCount = targetRow.cells.length;

  for (let i = 0; i < colCount; i++) {
    const newCell = newRow.insertCell();
    newCell.innerHTML = '<p><br></p>';
    copyCellStyle(targetRow.cells[i], newCell);
    // 兜底：若无显式边框，给默认
    if (!newCell.style.border && !newCell.style.borderTop) {
      newCell.style.border = '1px solid #333';
    }
  }
}

// 插入列
export function insertTableColumn(table: HTMLTableElement, colIndex: number, position: 'before' | 'after') {
  const rows = table.querySelectorAll('tr');
  const targetColIndex = position === 'before' ? colIndex : colIndex + 1;

  rows.forEach(row => {
    const targetRow = row as HTMLTableRowElement;
    const newCell = targetRow.insertCell(targetColIndex);
    newCell.innerHTML = '<p><br></p>';

    const sibling = targetRow.cells[colIndex];
    if (sibling) {
      copyCellStyle(sibling as HTMLTableCellElement, newCell);
      if (!newCell.style.border && !newCell.style.borderTop) {
        newCell.style.border = '1px solid #333';
      }
    } else {
      newCell.style.border = '1px solid #333';
      newCell.style.padding = '8px 10px';
      newCell.style.width = '150px';
    }
  });
}

// 删除行
export function deleteTableRow(table: HTMLTableElement, rowIndex: number) {
  const rows = table.querySelectorAll('tr');
  if (rows.length <= 1) {
    table.remove();
    return;
  }
  table.deleteRow(rowIndex);
}

// 删除列
export function deleteTableColumn(table: HTMLTableElement, colIndex: number) {
  const rows = table.querySelectorAll('tr');
  const colCount = rows[0]?.cells.length || 0;

  if (colCount <= 1) {
    table.remove();
    return;
  }

  rows.forEach(row => {
    (row as HTMLTableRowElement).deleteCell(colIndex);
  });
}

// 合并单元格
export function mergeCells(cells: HTMLTableCellElement[]) {
  if (cells.length < 2) return;

  const table = cells[0].closest('table') as HTMLTableElement;
  if (!table) return;

  // 构建表格的逻辑网格（考虑 rowSpan 和 colSpan）
  const grid = buildTableGrid(table);

  // 获取所有要合并的单元格在逻辑网格中的位置
  const cellPositions = cells.map(cell => {
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        if (grid[r][c] === cell) {
          return { row: r, col: c, cell };
        }
      }
    }
    return null;
  }).filter(pos => pos !== null) as Array<{ row: number; col: number; cell: HTMLTableCellElement }>;

  if (cellPositions.length < 2) return;

  // 找到合并区域的边界
  const minRow = Math.min(...cellPositions.map(p => p.row));
  const maxRow = Math.max(...cellPositions.map(p => p.row));
  const minCol = Math.min(...cellPositions.map(p => p.col));
  const maxCol = Math.max(...cellPositions.map(p => p.col));

  // 计算新的 rowSpan 和 colSpan
  const newRowSpan = maxRow - minRow + 1;
  const newColSpan = maxCol - minCol + 1;

  // 找到左上角的单元格（第一个单元格）
  const firstCell = grid[minRow][minCol];
  if (!firstCell) return;

  // 合并内容和宽度
  let combinedContent = '';
  let totalWidth = 0;
  let widthUnit = 'px';
  let hasSetWidth = false;

  cellPositions.forEach(({ cell }) => {
    // 合并内容
    if (cell.innerHTML && cell.innerHTML !== '<p><br></p>') {
      combinedContent += cell.innerHTML;
    }

    // 累加宽度（只考虑同一行的单元格）
    const cellRow = (cell.parentElement as HTMLTableRowElement).rowIndex;
    if (cellRow === minRow) {
      const cellWidthStr = cell.style.width || window.getComputedStyle(cell).width;
      if (cellWidthStr) {
        const match = cellWidthStr.match(/^(\d+(?:\.\d+)?)(px|%|em|rem|vh|vw|pt)?$/);
        if (match) {
          totalWidth += parseFloat(match[1]);
          widthUnit = match[2] || 'px';
          hasSetWidth = true;
        }
      }
    }
  });

  // 设置第一个单元格的跨度和内容
  firstCell.rowSpan = newRowSpan;
  firstCell.colSpan = newColSpan;
  firstCell.innerHTML = combinedContent || '<p><br></p>';

  if (hasSetWidth) {
    firstCell.style.width = `${totalWidth}${widthUnit}`;
  }

  // 删除其他被合并的单元格（从 DOM 中移除）
  cellPositions.forEach(({ cell }) => {
    if (cell !== firstCell && cell.parentElement) {
      cell.remove();
    }
  });
}

/**
 * 构建表格的逻辑网格
 * 返回一个二维数组，每个元素是对应位置的单元格引用
 */
export function buildTableGrid(table: HTMLTableElement): (HTMLTableCellElement | null)[][] {
  const rows = Array.from(table.rows);
  const grid: (HTMLTableCellElement | null)[][] = [];

  rows.forEach((row, rowIndex) => {
    if (!grid[rowIndex]) {
      grid[rowIndex] = [];
    }

    let colIndex = 0;
    Array.from(row.cells).forEach(cell => {
      // 跳过已被之前的单元格占据的列
      while (grid[rowIndex][colIndex]) {
        colIndex++;
      }

      const rowSpan = cell.rowSpan || 1;
      const colSpan = cell.colSpan || 1;

      // 在网格中标记这个单元格占据的所有位置
      for (let r = 0; r < rowSpan; r++) {
        for (let c = 0; c < colSpan; c++) {
          if (!grid[rowIndex + r]) {
            grid[rowIndex + r] = [];
          }
          grid[rowIndex + r][colIndex + c] = cell;
        }
      }

      colIndex += colSpan;
    });
  });

  return grid;
}

// 拆分单元格
export function splitCell(cell: HTMLTableCellElement) {
  const rowSpan = cell.rowSpan;
  const colSpan = cell.colSpan;

  if (rowSpan <= 1 && colSpan <= 1) return;

  const table = cell.closest('table') as HTMLTableElement;
  if (!table) return;

  const startRow = (cell.parentElement as HTMLTableRowElement).rowIndex;
  const grid = buildTableGrid(table);

  // 查找当前单元格在网格中的起始逻辑列
  let startCol = -1;
  for (let c = 0; c < grid[startRow].length; c++) {
    if (grid[startRow][c] === cell) {
      startCol = c;
      break;
    }
  }

  if (startCol === -1) return;

  // 恢复当前单元格为 1x1
  cell.rowSpan = 1;
  cell.colSpan = 1;

  // 重新创建并插入被合并掉的单元格
  for (let r = 0; r < rowSpan; r++) {
    const currentRowIndex = startRow + r;
    const row = table.rows[currentRowIndex];
    if (!row) continue;

    for (let c = (r === 0 ? 1 : 0); c < colSpan; c++) {
      const currentLogicalCol = startCol + c;

      // 计算物理插入索引：逻辑列之前的、在本行定义的单元格数量
      let physicalIndex = 0;
      for (let prevCol = 0; prevCol < currentLogicalCol; prevCol++) {
        const prevCell = grid[currentRowIndex][prevCol];
        if (prevCell && (prevCell.parentElement as HTMLTableRowElement).rowIndex === currentRowIndex) {
          if (prevCol === 0 || grid[currentRowIndex][prevCol - 1] !== prevCell) {
            physicalIndex++;
          }
        }
      }

      const newCell = row.insertCell(physicalIndex);
      newCell.innerHTML = '<p><br></p>';
      newCell.style.border = cell.style.border || '1px solid hsl(var(--border))';
      newCell.style.padding = cell.style.padding || '8px';
      newCell.style.width = cell.style.width || '150px';
    }
  }
}

// 设置单元格对齐方式
export function setCellAlignment(cells: HTMLTableCellElement[], alignment: string) {
  const [vertical, horizontal] = alignment.split('-');

  const verticalValue = vertical === 'top' ? 'top' : vertical === 'middle' ? 'middle' : 'bottom';
  const horizontalValue = horizontal === 'left' ? 'left' : horizontal === 'center' ? 'center' : 'right';

  cells.forEach(cell => {
    cell.style.verticalAlign = verticalValue;
    cell.style.textAlign = horizontalValue;

    // 同步设置单元格内部块级元素的对齐
    const blocks = cell.querySelectorAll('p, div, h1, h2, h3, h4, h5, h6, li');
    blocks.forEach(block => {
      (block as HTMLElement).style.textAlign = horizontalValue;
    });
  });
}

// 选择单元格
export function selectCell(cell: HTMLTableCellElement) {
  cell.classList.add('selected');
}

// 选择行
export function selectRow(table: HTMLTableElement, rowIndex: number) {
  const row = table.rows[rowIndex];
  if (row) {
    Array.from(row.cells).forEach(cell => cell.classList.add('selected'));
  }
}

// 选择列
export function selectColumn(table: HTMLTableElement, colIndex: number) {
  Array.from(table.rows).forEach(row => {
    const cell = row.cells[colIndex];
    if (cell) cell.classList.add('selected');
  });
}

// 选择表格
export function selectTable(table: HTMLTableElement) {
  Array.from(table.querySelectorAll('td, th')).forEach(cell => cell.classList.add('selected'));
}

/* ============ 新增：网格选择 / 样式 / 快照 / 列宽 ============ */

// 获取当前选中的单元格（.selected 类标记）
export function getSelectedCells(table: HTMLTableElement): HTMLTableCellElement[] {
  return Array.from(table.querySelectorAll('td.selected, th.selected')) as HTMLTableCellElement[];
}

// 清除表格内的单元格选区
export function clearCellSelection(table: HTMLTableElement) {
  table.querySelectorAll('td.selected, th.selected').forEach(cell => {
    cell.classList.remove('selected');
  });
}

// 设置选区单元格背景色（用 background 简写以覆盖 th 的渐变）
export function setCellBackground(cells: HTMLTableCellElement[], color: string) {
  cells.forEach(cell => {
    cell.style.background = color;
  });
}

// 快照当前表格 outerHTML，用于结构性操作的撤销
export function snapshotTable(table: HTMLTableElement): string {
  return table.outerHTML;
}

// 用快照恢复表格，返回替换后的新表格元素（失败返回 null）
export function restoreTable(html: string, table: HTMLTableElement): HTMLTableElement | null {
  try {
    const parsed = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html');
    const restored = parsed.body.querySelector('table') as HTMLTableElement | null;
    if (!restored) return null;
    table.replaceWith(restored);
    return restored;
  } catch (e) {
    console.warn('恢复表格快照失败:', e);
    return null;
  }
}

// 生成插入用表格 HTML（与既有插入路径保持一致的结构）
export function insertTableHTML(rows: number, cols: number): string {
  const colWidth = `${Math.floor(100 / cols)}%`;
  let html = '<table style="width: 100%; border-collapse: collapse; margin: 1em 0; table-layout: fixed;"><tbody>';
  for (let r = 0; r < rows; r++) {
    html += '<tr>';
    for (let c = 0; c < cols; c++) {
      html += `<td style="border: 1px solid #d0d0d0; padding: 8px 10px; width: ${colWidth};"><p><br></p></td>`;
    }
    html += '</tr>';
  }
  html += '</tbody></table>';
  return html;
}

// 读取第一行各物理单元格宽度（px）
export function getColumnWidths(table: HTMLTableElement): number[] {
  const firstRow = table.rows[0];
  if (!firstRow) return [];
  return Array.from(firstRow.cells).map(cell => cell.offsetWidth);
}

// 将宽度数组写入第一行各物理单元格（px）
export function setColumnWidths(table: HTMLTableElement, widths: number[]) {
  const firstRow = table.rows[0];
  if (!firstRow) return;
  Array.from(firstRow.cells).forEach((cell, i) => {
    if (widths[i]) {
      (cell as HTMLElement).style.width = `${widths[i]}px`;
    }
  });
}

// 将 rgb()/rgba() 颜色字符串转换为 #hex，便于颜色选择器显示
function rgbToHex(color: string): string {
  if (!color) return '#ffffff';
  if (color.startsWith('#')) return color.toLowerCase();
  const m = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!m) return color;
  const hex = (n: string) => parseInt(n, 10).toString(16).padStart(2, '0');
  return `#${hex(m[1])}${hex(m[2])}${hex(m[3])}`;
}

/**
 * 从当前表格 DOM 读取设置，用于回填表格属性对话框
 */
export function readTableSettings(table: HTMLTableElement): Partial<TableSettings> {
  const settings: Partial<TableSettings> = {};

  // 宽度
  const widthStr = table.style.width;
  if (widthStr) {
    const m = widthStr.match(/^(\d+(?:\.\d+)?)(px|%)?$/);
    if (m) {
      settings.width = parseFloat(m[1]);
      settings.widthUnit = (m[2] as 'px' | '%') || 'px';
    }
  }

  // 高度
  const heightStr = table.style.height;
  if (heightStr && heightStr !== 'auto') {
    const m = heightStr.match(/^(\d+(?:\.\d+)?)px$/);
    if (m) {
      settings.height = parseFloat(m[1]);
      settings.heightUnit = 'px';
    }
  } else {
    settings.heightUnit = 'auto';
  }

  // 单元格间距
  if (table.style.borderCollapse === 'separate') {
    const sp = table.style.borderSpacing || '';
    const m = sp.match(/^(\d+)/);
    settings.cellSpacing = m ? parseInt(m[1], 10) : 0;
  } else {
    settings.cellSpacing = 0;
  }

  // 表格背景（识别透明，避免 rgba(0,0,0,0) 被误转为黑色）
  const bg = table.style.backgroundColor;
  if (bg === 'transparent') {
    settings.backgroundColor = 'transparent';
  } else if (bg) {
    const m = bg.match(/rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(?:,\s*([\d.]+)\s*)?\)/);
    if (m && m[1] !== undefined && parseFloat(m[1]) === 0) {
      settings.backgroundColor = 'transparent';
    } else {
      settings.backgroundColor = rgbToHex(bg);
    }
  }

  // 从首个单元格推断边框/内边距/对齐
  const firstCell = table.querySelector('td, th') as HTMLTableCellElement | null;
  if (firstCell) {
    const pad = firstCell.style.padding;
    const pm = pad.match(/^(\d+)/);
    settings.cellPadding = pm ? parseInt(pm[1], 10) : 8;

    // 边框：优先用 border，否则用 borderTop
    const parseBorder = (b: string) => {
      const bm = b.match(/^(\d+)px\s+(\w+)\s+(.+)$/);
      if (!bm) return null;
      return {
        width: parseInt(bm[1], 10),
        style: bm[2] as TableSettings['borderStyle'],
        color: bm[3].startsWith('#') ? bm[3].toLowerCase() : rgbToHex(bm[3]),
      };
    };
    const borderSrc = (firstCell.style.border && firstCell.style.border !== 'none')
      ? firstCell.style.border
      : firstCell.style.borderTop;
    if (borderSrc && borderSrc !== 'none') {
      const b = parseBorder(borderSrc);
      if (b) {
        settings.borderWidth = b.width;
        settings.borderStyle = b.style;
        settings.borderColor = b.color;
      }
    }

    if (firstCell.style.textAlign) {
      settings.alignment = firstCell.style.textAlign as TableSettings['alignment'];
    }
  }

  // 边框样式类型：默认推断为 all
  settings.borderStyleType = 'all';

  return settings;
}
