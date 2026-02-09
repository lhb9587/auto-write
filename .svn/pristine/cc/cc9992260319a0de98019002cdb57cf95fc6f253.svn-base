import React, { useEffect, useRef } from 'react';
import { useCaseStore } from '../store/useCaseStore';
import { BasicInfoCard } from './BasicInfoCard';
import { Timeline } from './Timeline';
import { DocumentPreview } from './DocumentPreview';
import { QuickNav } from './QuickNav';
import { FileText } from 'lucide-react';

export const MainWorkArea = () => {
  const { currentCaseId, workflowStep } = useCaseStore();
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to document when it appears
  useEffect(() => {
    if (workflowStep === 'document' && bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [workflowStep]);

  if (!currentCaseId) {
    return (
      <div className="flex-1 h-screen flex flex-col items-center justify-center bg-slate-50 text-slate-400">
        <div className="w-20 h-20 bg-white rounded-3xl shadow-sm border border-slate-100 flex items-center justify-center mb-6">
          <FileText className="w-10 h-10 text-slate-300" />
        </div>
        <p className="text-base font-medium text-slate-500">请选择或新建一个撰写任务</p>
      </div>
    );
  }

  return (
    <div className="flex-1 h-screen overflow-y-auto bg-slate-50/50 scroll-smooth">
      <QuickNav />
      <div className="max-w-5xl mx-auto px-8 py-12 pb-32">
        {/* Init State */}
        {workflowStep === 'init' && (
          <div className="space-y-8 animate-in fade-in duration-500">
            {/* <div className="text-center space-y-3 mb-12">
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">案始化</h2>
              <p className="text-slate-500">请填写案件基础信息，系统将据此为你自动规划检索与分析流程。</p>
            </div> */}
            <div id="basic-info">
              <BasicInfoCard />
            </div>
          </div>
        )}

        {/* Search & Document Flow */}
        {workflowStep !== 'init' && (
          <div className="space-y-8">
            <div id="basic-info">
              <BasicInfoCard />
            </div>
            <div id="search-tasks">
              <Timeline />
            </div>
            
            {/* Document Section - Appears at the bottom */}
            {workflowStep === 'document' && (
              <div id="analysis-content" ref={bottomRef} className="pt-5 border-slate-200/60">
                <DocumentPreview />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
