import React, { useState, useEffect } from "react";
import { X, FileText, AlertCircle } from "lucide-react";
import { useCaseStore, CaseType } from "../store/useCaseStore";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";
import { cn } from "./ui/Button";

export const NewCaseModal = () => {
  const { isModalOpen, setModalOpen, addCase } = useCaseStore();
  const [name, setName] = useState("");
  const [type, setType] = useState<CaseType | null>("objection"); // Default to 商标异议

  // Auto-generate name when type changes
  useEffect(() => {
    if (type) {
      const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
      const typeName = type === "invalid" ? "无效宣告" : "商标异议";
      setName(`${typeName}${dateStr}检索任务`);
    }
  }, [type]);

  if (!isModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !type) return;
    addCase({ name, type }); // No remarks
    scrollToSection("basic-info")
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

  const types: { id: CaseType; label: string; color: string; icon: any }[] = [
    {
      id: "objection",
      label: "商标异议",
      color: "bg-orange-500",
      icon: AlertCircle,
    },
    {
      id: "invalid",
      label: "商标无效宣告",
      color: "bg-blue-600",
      icon: FileText,
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="w-[600px] bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <h2 className="text-lg font-semibold text-slate-900">新建撰写任务</h2>
          <button
            onClick={() => setModalOpen(false)}
            className="text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-8 space-y-8"
        >
          {/* Type Selection */}
          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-700">
              任务类型 <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-4">
              {types.map((t) => (
                <div
                  key={t.id}
                  onClick={() => t.id !== "invalid" && setType(t.id)}
                  className={cn(
                    "relative group rounded-xl border-2 p-5 flex items-center gap-4 transition-all duration-200",
                    t.id === "invalid"
                      ? "cursor-not-allowed opacity-50"
                      : "cursor-pointer hover:shadow-md",
                    type === t.id
                      ? "border-slate-900 bg-slate-50"
                      : "border-slate-100 bg-white hover:border-slate-300",
                  )}
                >
                  {/* Word-like Icon */}
                  <div
                    className={cn(
                      "w-12 h-12 rounded-lg shadow-sm flex items-center justify-center text-white transition-transform group-hover:scale-105 flex-shrink-0",
                      t.color,
                    )}
                  >
                    <t.icon className="w-6 h-6" />
                  </div>

                  <div className="flex flex-col">
                    <span
                      className={cn(
                        "text-base font-bold transition-colors",
                        type === t.id ? "text-slate-900" : "text-slate-700",
                      )}
                    >
                      {t.label}
                    </span>
                    <span className="text-xs text-slate-400">
                      {t.id === "invalid"
                        ? "针对已注册商标"
                        : "针对初审公告商标"}
                    </span>
                  </div>

                  {type === t.id && (
                    <div className="absolute top-3 right-3 w-2.5 h-2.5 rounded-full bg-slate-900 ring-2 ring-white" />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Task Name */}
          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-700">
              任务名称 <span className="text-red-500">*</span>
            </label>
            <Input
              placeholder="选择类型后自动生成..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-12 text-base font-medium"
              disabled={!type}
            />
            {/* <p className="text-xs text-slate-400">
              默认格式：&#123;任务类型&#125;&#123;当前日期&#125;检索任务
            </p> */}
          </div>

          <div className="pt-4">
            <Button
              type="submit"
              disabled={!type || !name}
              className="w-full h-12 text-base font-semibold shadow-lg hover:shadow-xl transition-all bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              创建并开始
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
