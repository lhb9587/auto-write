import React from 'react';
import { FileText, Search, BarChart3 } from 'lucide-react';
import { useCaseStore } from '../store/useCaseStore';
import { cn } from './ui/Button';

export const QuickNav = () => {
  const { workflowStep, generatedDocuments, panelMode } = useCaseStore();

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      // 找到滚动容器（MainWorkArea 的滚动容器）
      const scrollContainer = document.querySelector('.flex-1.h-screen.overflow-y-auto');
      if (scrollContainer) {
        const offset = 20; // 偏移量
        const containerRect = scrollContainer.getBoundingClientRect();
        const elementRect = element.getBoundingClientRect();
        const scrollTop = scrollContainer.scrollTop;
        const targetPosition = elementRect.top - containerRect.top + scrollTop - offset;
        
        scrollContainer.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      } else {
        // 如果没有找到滚动容器，使用 window
        const offset = 20;
        const elementPosition = element.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - offset;
        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    }
  };

  // 动态确定可用的导航项
  const navItems: Array<{ id: string; label: string; icon: React.ComponentType<{ className?: string }> }> = [];

  // 基础信息 - 总是显示（除了 init 状态）
  if (workflowStep !== 'init') {
    navItems.push({
      id: 'basic-info',
      label: '基础信息',
      icon: FileText
    });
  }

  // 智能检索任务 - 当 workflowStep 不是 init 时显示
  if (workflowStep !== 'init' && workflowStep !== 'basic_info') {
    navItems.push({
      id: 'search-tasks',
      label: '检索任务',
      icon: Search
    });
  }

  // 分析内容 - 当有生成的文档时显示
  if (generatedDocuments.objectionPlan || generatedDocuments.objectionReason) {
    navItems.push({
      id: 'analysis-content',
      label: '分析内容',
      icon: BarChart3
    });
  }

  // 如果只有一个或没有导航项，不显示导航
  if (navItems.length <= 1) {
    return null;
  }

  // 根据右侧面板是否显示来调整位置
  const rightPosition = panelMode.type !== 'idle' ? 'right-[360px]' : 'right-4';

  return (
    <div className={cn("fixed top-1/2 -translate-y-1/2 z-30 animate-in fade-in slide-in-from-right-2 duration-300", rightPosition)}>
      <div className="bg-white/95 backdrop-blur-sm border border-slate-200 rounded-lg shadow-lg py-2 px-1.5 flex flex-col items-center gap-1 min-w-[80px]">
        {navItems.map((item, index) => {
          const Icon = item.icon;
          return (
            <React.Fragment key={item.id}>
              {index > 0 && (
                <div className="w-full h-px bg-slate-200 my-1" />
              )}
              <button
                onClick={() => scrollToSection(item.id)}
                className={cn(
                  "px-3 py-2 text-xs font-medium rounded-md transition-all w-full",
                  "text-slate-600 hover:text-blue-600 hover:bg-blue-50",
                  "flex flex-col items-center gap-1.5"
                )}
                title={item.label}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span className="whitespace-nowrap text-center leading-tight">{item.label}</span>
              </button>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
