/**
 * 移动端底部工具栏（WPS Office 手机端分组模式 + 层级导航）
 * 第一级：分组切换（开始 / 段落 / 插入 / 工具）
 * 插入组：表格保留三级分组（子面板 → 子分组操作，「插入表格」再开独立界面）；
 *         其它功能（链接/图片/视频/音频/附件/代码/特殊字符）为二级入口，点击直接打开各自独立弹窗
 * 大按钮、可横向滑动、适配安全区；桌面端不渲染（md:hidden）
 */
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  Link as LinkIcon,
  Paperclip,
  Image as ImageIcon,
  Table as TableIcon,
  Code,
  Video,
  Music,
  Palette,
  Highlighter,
  AlignLeft,
  AlignCenter,
  AlignRight,
  IndentIncrease,
  IndentDecrease,
  Undo,
  Redo,
  Search,
  Maximize,
  Minimize,
  Printer,
  Type,
  Rows3,
  Columns3,
  PlusCircle,
  Wrench,
  Settings,
  ArrowLeft,
  Plus,
  Combine,
  SplitSquareHorizontal,
  PaintBucket,
  Trash2,
  Trash,
  ArrowUpToLine,
  ArrowDownToLine,
  ArrowLeftToLine,
  ArrowRightToLine,
} from 'lucide-react';
import type { TableSelection } from '@/hooks/useTableInteraction';

interface MobileToolbarProps {
  onCommand: (command: string, value?: string) => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onOpenAttachmentDialog: () => void;
  onOpenFindReplace: () => void;
  onOpenSettings: () => void;
  onToggleFullscreen: () => void;
  onPrint: () => void;
  isFullscreen: boolean;
  currentFont: string;
  currentFontSize: string;
  currentHeadingLevel: string;
  /** 表格子面板：当前 .selected 选区与命令入口（useTableInteraction） */
  tableSelection: TableSelection | null;
  tableCommand: (cmd: string, payload?: any) => void;
  /** 打开「插入表格」独立界面（网格拖选/输入行列） */
  onOpenInsertTableDialog: () => void;
  /** 打开各功能的独立弹窗（链接/图片/视频/音频/代码/特殊字符） */
  onOpenFeatureDialog: (key: 'link' | 'image' | 'video' | 'audio' | 'code' | 'special') => void;
}

type GroupKey = 'home' | 'paragraph' | 'insert' | 'tools';

const GROUPS: { key: GroupKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'home', label: '开始', icon: Type },
  { key: 'paragraph', label: '段落', icon: Rows3 },
  { key: 'insert', label: '插入', icon: PlusCircle },
  { key: 'tools', label: '工具', icon: Wrench },
];

const FONTS = ['Arial', '宋体', '黑体', '楷体', '微软雅黑', '仿宋', 'Times New Roman', 'Georgia', 'Courier New'];
const SIZES = ['12px', '14px', '16px', '18px', '20px', '24px', '32px'];
const TEXT_COLORS = ['#000000', '#4b5563', '#dc2626', '#ea580c', '#16a34a', '#2563eb', '#7c3aed', '#ffffff'];
const HIGHLIGHT_COLORS = ['#ffffff', '#fef08a', '#fdba74', '#fca5a5', '#86efac', '#93c5fd', '#d8b4fe', 'transparent'];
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

/** 子面板分区标题 */
function SubTitle({ children }: { children: React.ReactNode }) {
  return <div className="w-full pt-0.5 text-[10px] font-medium text-muted-foreground">{children}</div>;
}

/** 子面板大按钮（与主工具栏按钮同规格） */
function SubButton({
  icon: Icon,
  label,
  onClick,
  disabled,
  danger,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <Button
      variant="ghost"
      size="sm"
      className={`h-10 w-11 shrink-0 flex-col gap-0.5 p-0 touch-target ${danger ? 'text-destructive' : ''}`}
      onPointerDown={(e) => e.preventDefault()}
      onClick={onClick}
      disabled={disabled}
      title={label}
    >
      <Icon className="h-4 w-4" />
      <span className="text-[10px] leading-none text-muted-foreground">{label}</span>
    </Button>
  );
}

export function MobileToolbar({
  onCommand,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  onOpenAttachmentDialog,
  onOpenFindReplace,
  onOpenSettings,
  onToggleFullscreen,
  onPrint,
  isFullscreen,
  currentFont,
  currentFontSize,
  currentHeadingLevel,
  tableSelection,
  tableCommand,
  onOpenInsertTableDialog,
  onOpenFeatureDialog,
}: MobileToolbarProps) {
  const [group, setGroup] = useState<GroupKey>('home');
  const [tableSubOpen, setTableSubOpen] = useState(false);
  const [palette, setPalette] = useState<'none' | 'fore' | 'hilite'>('none');
  const [tableBgOpen, setTableBgOpen] = useState(false);

  const hasSelection = !!tableSelection;
  const multi = (tableSelection?.cells.length ?? 0) > 1;
  const canSplit = (tableSelection?.cells ?? []).some((c) => c.colSpan > 1 || c.rowSpan > 1);

  const switchGroup = (g: GroupKey) => {
    setGroup(g);
    setTableSubOpen(false);
    setTableBgOpen(false);
  };

  const tc = (c: string, payload?: any) => {
    tableCommand(c, payload);
    setTableSubOpen(false);
    setTableBgOpen(false);
  };

  /** 工具组主按钮 */
  const buttons: Record<
    'home' | 'paragraph' | 'tools',
    { icon: React.ComponentType<{ className?: string }>; label: string; cmd?: string; value?: string; action?: () => void; disabled?: boolean }[]
  > = {
    home: [
      { icon: Bold, label: '加粗', cmd: 'bold' },
      { icon: Italic, label: '斜体', cmd: 'italic' },
      { icon: Underline, label: '下划线', cmd: 'underline' },
      { icon: Strikethrough, label: '删除线', cmd: 'strikeThrough' },
      { icon: Highlighter, label: '高亮', action: () => setPalette(palette === 'hilite' ? 'none' : 'hilite') },
      { icon: Palette, label: '文字色', action: () => setPalette(palette === 'fore' ? 'none' : 'fore') },
    ],
    paragraph: [
      { icon: List, label: '无序列表', cmd: 'insertUnorderedList' },
      { icon: ListOrdered, label: '有序列表', cmd: 'insertOrderedList' },
      { icon: AlignLeft, label: '左对齐', cmd: 'justifyLeft' },
      { icon: AlignCenter, label: '居中', cmd: 'justifyCenter' },
      { icon: AlignRight, label: '右对齐', cmd: 'justifyRight' },
      { icon: IndentIncrease, label: '增加缩进', cmd: 'indent' },
      { icon: IndentDecrease, label: '减少缩进', cmd: 'outdent' },
    ],
    tools: [
      { icon: Undo, label: '撤销', action: onUndo, disabled: !canUndo },
      { icon: Redo, label: '重做', action: onRedo, disabled: !canRedo },
      { icon: Search, label: '查找替换', action: onOpenFindReplace },
      { icon: isFullscreen ? Minimize : Maximize, label: isFullscreen ? '退出全屏' : '全屏', action: onToggleFullscreen },
      { icon: Printer, label: '打印', action: onPrint },
      { icon: Settings, label: '设置', action: onOpenSettings },
    ],
  };

  /** 插入组二级功能入口：表格进子面板（三级分组），其它直接打开独立弹窗 */
  const insertEntries: { key: 'table' | 'attachment' | 'link' | 'image' | 'video' | 'audio' | 'code' | 'special'; icon: React.ComponentType<{ className?: string }>; label: string }[] = [
    { key: 'table', icon: TableIcon, label: '表格' },
    { key: 'link', icon: LinkIcon, label: '链接' },
    { key: 'image', icon: ImageIcon, label: '图片' },
    { key: 'video', icon: Video, label: '视频' },
    { key: 'audio', icon: Music, label: '音频' },
    { key: 'attachment', icon: Paperclip, label: '附件' },
    { key: 'code', icon: Code, label: '代码' },
    { key: 'special', icon: Type, label: '特殊字符' },
  ];

  const headingValue = ['P', 'H1', 'H2', 'H3'].includes(currentHeadingLevel.toUpperCase())
    ? currentHeadingLevel.toUpperCase()
    : 'P';

  const applyHeading = (level: string) => {
    // 与桌面端一致：选项值为大写，命令值用小写标签
    onCommand('formatBlock', level.toLowerCase());
  };

  const colors = palette === 'fore' ? TEXT_COLORS : HIGHLIGHT_COLORS;

  /* ---------- 表格子面板（三级分组） ---------- */
  const renderTableSubPanel = () => (
    <div className="flex w-full flex-wrap items-center gap-1 px-1 py-1">
      <SubTitle>插入表格</SubTitle>
      <SubButton icon={Plus} label="插入表格" onClick={() => { setTableSubOpen(false); setTableBgOpen(false); onOpenInsertTableDialog(); }} />

      <SubTitle>单元格（作用于当前选中单元格）</SubTitle>
      <SubButton icon={Combine} label="合并" onClick={() => tc('merge')} disabled={!hasSelection || !multi} />
      <SubButton icon={SplitSquareHorizontal} label="拆分" onClick={() => tc('split')} disabled={!hasSelection || !canSplit} />
      <SubButton icon={PaintBucket} label="背景色" onClick={() => setTableBgOpen((o) => !o)} disabled={!hasSelection} />
      <SubButton icon={AlignLeft} label="左对齐" onClick={() => tc('align', { h: 'left', v: 'top' })} disabled={!hasSelection} />
      <SubButton icon={AlignCenter} label="居中" onClick={() => tc('align', { h: 'center', v: 'top' })} disabled={!hasSelection} />
      <SubButton icon={AlignRight} label="右对齐" onClick={() => tc('align', { h: 'right', v: 'top' })} disabled={!hasSelection} />
      {tableBgOpen && hasSelection && (
        <div className="flex w-full flex-wrap gap-2 py-1">
          {BG_COLORS.map((c) => (
            <button
              key={c.value}
              type="button"
              title={c.label}
              onPointerDown={(e) => e.preventDefault()}
              className={`h-7 w-7 rounded-full border border-border ${
                c.value === 'transparent' ? 'bg-background border-dashed' : ''
              }`}
              style={c.value !== 'transparent' ? { backgroundColor: c.value } : undefined}
              onClick={() => tc('background', c.value)}
            />
          ))}
        </div>
      )}

      <SubTitle>行 / 列</SubTitle>
      <SubButton icon={ArrowUpToLine} label="上插行" onClick={() => tc('insert-row-above')} disabled={!hasSelection} />
      <SubButton icon={ArrowDownToLine} label="下插行" onClick={() => tc('insert-row-below')} disabled={!hasSelection} />
      <SubButton icon={ArrowLeftToLine} label="左插列" onClick={() => tc('insert-col-left')} disabled={!hasSelection} />
      <SubButton icon={ArrowRightToLine} label="右插列" onClick={() => tc('insert-col-right')} disabled={!hasSelection} />
      <SubButton icon={Trash2} label="删行" onClick={() => tc('delete-row')} disabled={!hasSelection} danger />
      <SubButton icon={Trash2} label="删列" onClick={() => tc('delete-col')} disabled={!hasSelection} danger />
      <SubButton icon={Rows3} label="选整行" onClick={() => tc('select-row')} disabled={!hasSelection} />
      <SubButton icon={Columns3} label="选整列" onClick={() => tc('select-col')} disabled={!hasSelection} />

      <SubTitle>整表</SubTitle>
      <SubButton icon={Trash} label="删除表格" onClick={() => tc('delete-table')} disabled={!hasSelection} danger />
    </div>
  );

  return (
    <div
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border shadow-xl"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      {/* 分组切换入口；表格子面板打开时显示「返回上一级」 */}
      <div className="flex items-center gap-1 border-b border-border px-2 py-1 overflow-x-auto">
        {tableSubOpen && group === 'insert' && (
          <button
            type="button"
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => { setTableSubOpen(false); setTableBgOpen(false); }}
            className="flex shrink-0 items-center gap-1 rounded-md bg-primary/10 px-3 py-1.5 text-sm font-medium text-primary transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            返回
          </button>
        )}
        {GROUPS.map((g) => {
          const isActive = g.key === group;
          return (
            <button
              key={g.key}
              type="button"
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => switchGroup(g.key)}
              className={`flex shrink-0 items-center gap-1 rounded-md px-3 py-1.5 text-sm transition-colors ${
                isActive
                  ? 'bg-primary/10 text-primary font-medium'
                  : 'text-muted-foreground active:bg-accent'
              }`}
            >
              <g.icon className="h-4 w-4" />
              {g.label}
            </button>
          );
        })}
        {tableSubOpen && group === 'insert' && (
          <span className="ml-auto shrink-0 pr-1 text-xs text-muted-foreground">表格</span>
        )}
      </div>

      {/* 第二行：一级按钮 或 表格子面板 */}
      {group === 'insert' && tableSubOpen ? (
        <div className="max-h-[36vh] overflow-y-auto py-1">
          {renderTableSubPanel()}
        </div>
      ) : (
        <div className="flex items-center gap-1 px-2 py-2 overflow-x-auto">
          {group === 'home' && (
            <>
              <Select value={headingValue} onValueChange={applyHeading}>
                <SelectTrigger className="h-11 w-[92px] shrink-0 touch-target text-sm" title="正文/标题">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="P">正文</SelectItem>
                  <SelectItem value="H1">标题 1</SelectItem>
                  <SelectItem value="H2">标题 2</SelectItem>
                  <SelectItem value="H3">标题 3</SelectItem>
                </SelectContent>
              </Select>
              <Select value={currentFont} onValueChange={(v) => onCommand('fontName', v)}>
                <SelectTrigger className="h-11 w-[104px] shrink-0 touch-target text-sm" title="字体">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FONTS.map((f) => (
                    <SelectItem key={f} value={f}>{f}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={currentFontSize} onValueChange={(v) => onCommand('fontSize', v)}>
                <SelectTrigger className="h-11 w-[72px] shrink-0 touch-target text-sm" title="字号">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SIZES.map((s) => (
                    <SelectItem key={s} value={s}>{s.replace('px', '')}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </>
          )}

          {group === 'insert'
            ? insertEntries.map((entry) => (
                <Button
                  key={entry.label}
                  variant="ghost"
                  size="sm"
                  className="h-11 w-11 shrink-0 flex-col gap-0.5 p-0 touch-target"
                  onPointerDown={(e) => e.preventDefault()}
                  onClick={() => {
                    if (entry.key === 'table') setTableSubOpen(true);
                    else if (entry.key === 'attachment') onOpenAttachmentDialog();
                    else onOpenFeatureDialog(entry.key as 'link' | 'image' | 'video' | 'audio' | 'code' | 'special');
                  }}
                  title={entry.label}
                >
                  <entry.icon className="h-4 w-4" />
                  <span className="text-[10px] leading-none text-muted-foreground">{entry.label}</span>
                </Button>
              ))
            : buttons[group as 'home' | 'paragraph' | 'tools'].map((btn) => (
                <Button
                  key={btn.label}
                  variant="ghost"
                  size="sm"
                  className="h-11 w-11 shrink-0 flex-col gap-0.5 p-0 touch-target"
                  onPointerDown={(e) => e.preventDefault()}
                  onClick={() => {
                    if (btn.action) btn.action();
                    else if (btn.cmd) onCommand(btn.cmd, btn.value);
                  }}
                  disabled={btn.disabled}
                  title={btn.label}
                >
                  <btn.icon className="h-4 w-4" />
                  <span className="text-[10px] leading-none text-muted-foreground">{btn.label}</span>
                </Button>
              ))}
        </div>
      )}

      {/* 颜色/高亮色板（仅开始组） */}
      {palette !== 'none' && group === 'home' && (
        <div className="flex items-center gap-2 border-t border-border px-3 py-2 overflow-x-auto">
          <span className="text-xs text-muted-foreground shrink-0">{palette === 'fore' ? '文字颜色' : '高亮颜色'}</span>
          {colors.map((c) => (
            <button
              key={c}
              type="button"
              onPointerDown={(e) => e.preventDefault()}
              title={c === 'transparent' ? '清除高亮' : c}
              onClick={() => {
                onCommand(palette === 'fore' ? 'foreColor' : 'hiliteColor', c);
                setPalette('none');
              }}
              className={`h-7 w-7 shrink-0 rounded-full border ${c === 'transparent' ? 'bg-background border-dashed' : ''}`}
              style={c !== 'transparent' ? { backgroundColor: c } : undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
}
