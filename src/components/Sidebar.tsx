import React, { useState, useEffect } from "react";
import {
  Plus,
  Clock,
  FileText,
  Scale,
  AlertCircle,
  MoreHorizontal,
  Trash2,
  Edit2,
  Check,
  X,
} from "lucide-react";
import { useCaseStore } from "../store/useCaseStore";
import { Button } from "./ui/Button";
import { cn } from "./ui/Button";

export const Sidebar = () => {
  const {
    cases,
    fetchCases,
    currentCaseId,
    selectCase,
    setModalOpen,
    deleteCase,
    updateCase,
  } = useCaseStore();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  useEffect(() => {
    fetchCases();
  }, []);

  const getIcon = (type: string) => {
    switch (type) {
      case "invalid":
        return <FileText className="w-4 h-4" />;
      case "objection":
        return <AlertCircle className="w-4 h-4" />;
      case "review":
        return <Scale className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  const getLabel = (type: string) => {
    switch (type) {
      case "invalid":
        return "无效宣告";
      case "objection":
        return "商标异议";
      case "review":
        return "复审案件";
      default:
        return "案件";
    }
  };

  const handleEditStart = (e: React.MouseEvent, c: any) => {
    e.stopPropagation();
    setEditingId(c.id);
    setEditName(c.name);
  };

  const handleEditSave = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (editingId && editName.trim()) {
      updateCase(editingId, { name: editName });
      setEditingId(null);
    }
  };

  const handleEditCancel = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(null);
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm("确定要删除这个案件吗？")) {
      deleteCase(id);
    }
  };
  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      // 找到滚动容器（MainWorkArea 的滚动容器）
      const scrollContainer = document.querySelector(
        ".flex-1.h-screen.overflow-y-auto",
      );
      if (scrollContainer) {
        const offset = 20; // 偏移量
        const containerRect = scrollContainer.getBoundingClientRect();
        const elementRect = element.getBoundingClientRect();
        const scrollTop = scrollContainer.scrollTop;
        const targetPosition =
          elementRect.top - containerRect.top + scrollTop - offset;

        scrollContainer.scrollTo({
          top: targetPosition,
          behavior: "smooth",
        });
      } else {
        // 如果没有找到滚动容器，使用 window
        const offset = 20;
        const elementPosition = element.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - offset;
        window.scrollTo({
          top: offsetPosition,
          behavior: "smooth",
        });
      }
    }
  };

  const handleSelectCase = (id: string) => {
    if (currentCaseId === id) {
      return;
    }
    selectCase(id);
    scrollToSection("basic-info")
  };
  return (
    <div className="w-[280px] h-screen bg-slate-50 border-r border-slate-200 flex flex-col flex-shrink-0">
      {/* Logo Area */}
      {/* <div className="h-16 flex items-center px-6 border-b border-slate-100 bg-white">
        <div className="font-semibold text-lg tracking-tight text-slate-900 flex items-center gap-2 cursor-pointer" onClick={() => selectCase(null)}>
          <div className="w-7 h-7 bg-slate-900 rounded-lg flex items-center justify-center text-white text-xs font-bold shadow-sm">W</div>
          <span className="font-bold">自动撰写</span>
        </div>
      </div> */}

      {/* New Case Button */}
      <div className="p-4">
        <Button
          className="w-full justify-start gap-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 shadow-sm hover:shadow-md transition-all"
          size="lg"
          onClick={() => setModalOpen(true)}
        >
          <Plus className="w-5 h-5" />
          新建自动撰写
        </Button>
      </div>

      {/* History List */}
      <div className="flex-1 overflow-y-auto px-3 pb-4">
        <div className="text-xs font-semibold text-slate-400 px-3 mb-3 uppercase tracking-wider">
          撰写任务
        </div>
        <div className="space-y-1">
          {cases.map((c) => (
            <div
              key={c.id}
              onClick={() => handleSelectCase(c.id)}
              className={cn(
                "group relative flex flex-col gap-1.5 p-3 rounded-lg cursor-pointer transition-all duration-200",
                currentCaseId === c.id
                  ? "bg-white shadow-sm border border-slate-200"
                  : "hover:bg-slate-100 border border-transparent",
              )}
            >
              {editingId === c.id ? (
                <div
                  className="flex items-center gap-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  <input
                    className="flex-1 text-sm border rounded px-1 py-0.5"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    autoFocus
                  />
                  <button
                    onClick={handleEditSave}
                    className="p-1 hover:bg-green-100 text-green-600 rounded"
                  >
                    <Check className="w-3 h-3" />
                  </button>
                  <button
                    onClick={handleEditCancel}
                    className="p-1 hover:bg-red-100 text-red-600 rounded"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <div className="font-medium text-sm text-slate-900 truncate">
                  {c.name}
                </div>
              )}

              <div className="flex items-center justify-between text-xs text-slate-500">
                <div className="flex items-center gap-1.5">
                  {getIcon(c.type)}
                  <span>{getLabel(c.type)}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>{c.updatedAt?.split(" ")[0]}</span>
                </div>
              </div>

              {/* Actions */}
              {/* {!editingId && (
                <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 bg-white/80 backdrop-blur-sm rounded-md shadow-sm border border-slate-100 p-0.5">
                  <button
                    onClick={(e) => handleEditStart(e, c)}
                    className="p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded"
                    title="编辑"
                  >
                    <Edit2 className="w-3 h-3" />
                  </button>
                  <button
                    onClick={(e) => handleDelete(e, c.id)}
                    className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded"
                    title="删除"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              )} */}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
