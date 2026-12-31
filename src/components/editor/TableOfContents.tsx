import { useState, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronDown, ChevronRight, List } from 'lucide-react';
import type { HeadingItem } from '@/types/editor';

interface TableOfContentsProps {
  headings: HeadingItem[];
  onHeadingClick: (id: string) => void;
  tocTitleColor?: string;
  tocStyle?: 'text' | 'block';
}

export function TableOfContents({ 
  headings, 
  onHeadingClick, 
  tocTitleColor = '#4361ee',
  tocStyle = 'text'
}: TableOfContentsProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  
  // 记录标题的展开/折叠状态，默认全部展开
  const [expandedHeadings, setExpandedHeadings] = useState<Record<string, boolean>>({});

  // 监听标题列表变化，确保新增加的标题默认处于展开状态
  useEffect(() => {
    setExpandedHeadings(prev => {
      const next = { ...prev };
      let changed = false;
      headings.forEach(h => {
        if (next[h.id] === undefined) {
          next[h.id] = true;
          changed = true;
        }
      });
      return changed ? next : prev;
    });
  }, [headings]);

  // 预处理标题，确定每个标题是否有子标题及其层级关系
  const processedHeadings = useMemo(() => {
    const inferLevelFromText = (text: string, baseLevel: number): number => {
      const cleanText = text.trim();
      
      // 1. 匹配中文大写序号：一、二、三 视为 1 级（强制）
      if (/^[一二三四五六七八九十百]+[、，,]/.test(cleanText)) {
        return 1;
      }

      // 2. 匹配 1.1.1 这种多级数字序号
      const numMatch = cleanText.match(/^(\d+(\.\d+)*)/);
      if (numMatch) {
        const depth = numMatch[1].split('.').length;
        // 如果 HTML 标签是 H1(1)，那么 1.1 应该是 Level 2
        return baseLevel + depth - 1;
      }
      
      // 3. 匹配 (1) [1] 1、 1. 等，视为比当前 HTML 基础层级深一级
      if (/^[\(\[【（]?\d+[\)\]】）]/.test(cleanText) || /^\d+[、，,：:.]/.test(cleanText)) {
        return baseLevel + 1;
      }

      // 4. 第一章/第一部分 视为 1 级
      if (/^第[一二三四五六七八九十百]+(章|部分|篇)/.test(cleanText)) return 1;
      
      // 5. 第一节/第一单元 视为 2 级
      if (/^第[一二三四五六七八九十百]+(节|单元|课)/.test(cleanText)) {
        return Math.max(baseLevel, 2);
      }
      
      // 6. 识别特定业务词汇开头的标题，如 "方式一"、"步骤二"，视作比 HTML 基础层级深一级
      if (/^(方式|方案|步骤|其|思路|场景|建议|注意)[一二三四五六七八九十百1234567890]+/.test(cleanText)) {
        return baseLevel + 1;
      }
      
      return baseLevel;
    };

    // 第一次遍历：确定逻辑层级 (visualLevel)
    // 强制保证视觉层级不低于 HTML 的 H 标签层级
    const headingsWithVisualLevel = headings.map(h => ({
      ...h,
      visualLevel: inferLevelFromText(h.text, h.level)
    }));

    // 第二次遍历：确定 hasChildren
    // 逻辑：如果后面紧跟着一个 visualLevel 更大的标题，那么当前标题就是父级
    return headingsWithVisualLevel.map((heading, index) => {
      let hasChildren = false;
      for (let i = index + 1; i < headingsWithVisualLevel.length; i++) {
        if (headingsWithVisualLevel[i].visualLevel > heading.visualLevel) {
          hasChildren = true;
          break;
        } else if (headingsWithVisualLevel[i].visualLevel <= heading.visualLevel) {
          // 遇到了同级或更高级标题，说明后续没有子项了
          break;
        }
      }

      return {
        ...heading,
        index,
        hasChildren
      };
    });
  }, [headings]);

  if (headings.length === 0) {
    return null;
  }

  // 切换标题的展开/折叠状态
  const toggleHeading = (headingId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedHeadings(prev => ({
      ...prev,
      [headingId]: prev[headingId] === false ? true : false // 默认为展开，所以 undefined/true 为展开
    }));
  };

  // 检查某个标题是否应该显示（其所有父级标题是否都处于展开状态）
  const isVisible = (index: number): boolean => {
    const heading = processedHeadings[index];
    if (heading.visualLevel === 1) return true;

    let currentLevel = heading.visualLevel;
    for (let i = index - 1; i >= 0; i--) {
      const parentCandidate = processedHeadings[i];
      if (parentCandidate.visualLevel < currentLevel) {
        if (expandedHeadings[parentCandidate.id] === false) {
          return false;
        }
        currentLevel = parentCandidate.visualLevel;
        if (currentLevel === 1) break;
      }
    }
    return true;
  };

  return (
    <div className="fixed left-4 top-24 w-64 bg-card rounded-lg shadow-elegant border border-border max-h-[calc(100vh-120px)] overflow-hidden flex flex-col max-xl:hidden">
      <div className="flex items-center justify-between p-3 border-b border-border">
        <div className="flex items-center gap-2 font-semibold text-sm">
          <List className="h-4 w-4" />
          <span>目录结构</span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsExpanded(!isExpanded)}
          className="h-6 w-6"
        >
          {isExpanded ? (
            <ChevronDown className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          )}
        </Button>
      </div>
      
      {isExpanded && (
        <div className="overflow-y-auto p-2 flex-1 scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent">
          {processedHeadings.map((heading, index) => {
            const isBlock = tocStyle === 'block';
            const canCollapse = heading.hasChildren;
            const isHeadingExpanded = expandedHeadings[heading.id] !== false; // 默认为展开
            const show = isVisible(index);

            if (!show) return null;
            
            return (
              <div key={heading.id} className="relative group">
                <button
                  onClick={() => onHeadingClick(heading.id)}
                  className={`w-full text-left px-3 py-2 rounded transition-smooth text-sm mb-0.5 flex items-center ${
                    isBlock 
                      ? 'hover:opacity-90 active:scale-[0.98]' 
                      : 'hover:bg-accent'
                  } ${canCollapse ? 'pr-8' : ''}`}
                  style={{
                    paddingLeft: isBlock 
                      ? `${(heading.visualLevel - 1) * 12 + 12}px`
                      : `${(heading.visualLevel - 1) * 10 + 12}px`,
                    backgroundColor: isBlock
                      ? (heading.visualLevel === 1 ? tocTitleColor : heading.visualLevel === 2 ? `${tocTitleColor}15` : 'transparent')
                      : 'transparent',
                    color: isBlock
                      ? (heading.visualLevel === 1 ? 'white' : tocTitleColor)
                      : tocTitleColor,
                    fontWeight: isBlock
                      ? (heading.visualLevel === 1 ? 700 : heading.visualLevel === 2 ? 600 : 500)
                      : (heading.visualLevel === 1 ? 700 : 500),
                    borderLeft: isBlock && heading.visualLevel === 2
                      ? `3px solid ${tocTitleColor}`
                      : 'none',
                    fontSize: heading.visualLevel >= 4 ? '0.8125rem' : '0.8125rem',
                    opacity: 1
                  }}
                >
                  <span className="truncate">{heading.text}</span>
                </button>
                
                {/* 展开/折叠按钮 */}
                {canCollapse && (
                  <button
                    onClick={(e) => toggleHeading(heading.id, e)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-black/10 transition-colors z-10"
                    style={{
                      color: isBlock && heading.visualLevel === 1 ? 'white' : tocTitleColor
                    }}
                  >
                    {isHeadingExpanded ? (
                      <ChevronDown className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5" />
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
