import React, { useState, useEffect } from "react";
import { FileCheck, FileText, CheckCircle2, Send } from "lucide-react";
import { useCaseStore } from "../store/useCaseStore";
import { Button } from "./ui/Button";
import { cn } from "./ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/Card";
import urlRequest from "../services/ipsConfig";
import { message } from "antd";

// 异议方案组件
const ObjectionReasonContent = () => {
  const {
    basicInfo,
    generateDocument,
    documentStatus,
    documentContents,
    currentCaseId,
  } = useCaseStore();

  const trademark = basicInfo.respondentTrademarks[0];

  // 添加生成文档的loading状态
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerateReport = async () => {
    try {
      setIsGenerating(true); // 开始生成，设置loading状态

      const res = await urlRequest.createReasonDoc({ requestId: currentCaseId, businessType: 52 });

      if (res.success) {
        // 下载文件
        const url = res.data.filePath;
        const fileName = res.data.fileName;
        // 调用下载文件的方法
        downloadFile(url, fileName);
      }
    } catch (error) {
      console.error('生成Word文档出错:', error);
      message.error('生成Word文档失败，请重试');
    } finally {
      setIsGenerating(false); // 无论成功失败，都取消loading状态
    }
  };

  const downloadFile = (url: string, fileName: string) => {
    //完善这个方法
    const link = document.createElement("a");
    //给地址添加前缀服务器地址
    link.href = `${import.meta.env.VITE_APP_API_HOST}/ipdoc${url}`;
    
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* 1. 被异议商标信息 */}
      {/* <Card className="shadow-sm border-slate-200">
        <CardHeader className="pb-4 border-b border-slate-100">
          <CardTitle className="text-base font-bold text-slate-900">
            被异议商标信息
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          {trademark ? (
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-slate-500">商标名称：</span>
                <span className="font-medium text-slate-900 ml-2">
                  {trademark.name}
                </span>
              </div>
              <div>
                <span className="text-slate-500">商标号：</span>
                <span className="font-medium text-slate-900 ml-2 font-mono">
                  {trademark.number}
                </span>
              </div>
              <div>
                <span className="text-slate-500">申请人：</span>
                <span className="font-medium text-slate-900 ml-2">
                  {trademark.applicant}
                </span>
              </div>
              <div>
                <span className="text-slate-500">申请日期：</span>
                <span className="font-medium text-slate-900 ml-2">
                  {trademark.applicationDate}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-400">暂无商标信息</p>
          )}
        </CardContent>
      </Card> */}

      {/* 检索进度提示内容 */}
      {documentStatus.objectionReason === "generating" ? (
        <Card className="shadow-sm border-slate-200">
          <CardContent className="pt-6 flex items-center gap-2">
            <svg
              className="ml-2 w-3 h-3 text-blue-500 animate-spin"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            <p className="text-sm text-slate-500">
              异议理由书内容正在生成中...
            </p>
          </CardContent>
        </Card>
      ) : null}

      {documentStatus.objectionReason === "failed" ? (
        <CardContent className="pt-6">
          <p className="text-sm text-red-500">
            异议理由书内容生成失败，请稍后重试。
          </p>
        </CardContent>
      ) : null}
      {documentStatus.objectionReason === "completed" && (
        <div>
          <div className="space-y-6">
            {documentContents?.objectionReason?.map((content: any) => (
              <Card className="shadow-sm border-slate-200">
                <CardHeader className="pb-4 border-b border-slate-100">
                  <CardTitle className="text-base font-bold text-slate-900">
                    {content.lawName}
                  </CardTitle>
                </CardHeader>
                {content.details?.map((childContent: any) => (
                  <CardContent className="pt-6">
                    <div className="space-y-4">
                      <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                        <h4 className="font-semibold text-blue-900 mb-2">
                          {childContent.sectionTitle}
                        </h4>
                        <p className="text-sm text-slate-700 leading-relaxed">
                          {childContent.sectionContent}
                        </p>
                      </div>
                      {/* <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                      <h4 className="font-semibold text-blue-900 mb-2">
                        《商标法》第四十四条第一款
                      </h4>
                      <p className="text-sm text-slate-700 leading-relaxed">
                        已经注册的商标，违反本法第四条、第十条、第十一条、第十二条、第十九条第四款规定的，或者是以欺骗手段或者其他不正当手段取得注册的，由商标局宣告该注册商标无效；其他单位或者个人可以请求商标评审委员会宣告该注册商标无效。
                      </p>
                    </div>
                    <div className="p-4 bg-amber-50 rounded-lg border border-amber-100">
                      <h4 className="font-semibold text-amber-900 mb-2">
                        分析结论
                      </h4>
                      <p className="text-sm text-slate-700 leading-relaxed">
                        被异议商标与申请人在先注册的引证商标构成近似，且指定使用的商品/服务属于同一种或类似商品/服务。被异议人的注册行为缺乏真实使用意图，属于以不正当手段取得注册，违反了《商标法》第三十条和第四十四条第一款的规定。
                      </p>
                    </div> */}
                    </div>
                  </CardContent>
                ))}
              </Card>
            ))}
          </div>

          <div className="pt-4 flex justify-end">
            <Button
              onClick={handleGenerateReport}
              disabled={isGenerating}
              className="h-10 px-5 text-sm font-medium shadow-sm bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isGenerating ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  正在生成...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  生成Word文档
                </>
              )}
            </Button>
          </div>
        </div>
      )}

      {/* 3. 恶意情况评估 */}
      {/* <Card className="shadow-sm border-slate-200">
        <CardHeader className="pb-4 border-b border-slate-100">
          <CardTitle className="text-base font-bold text-slate-900">
            恶意情况评估
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
              <h4 className="font-semibold text-slate-900 mb-3">评估维度</h4>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">商标申请数量</span>
                  <span className="font-medium text-red-600">15件</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">跨类别数量</span>
                  <span className="font-medium text-red-600">8个类别</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">近似商标数量</span>
                  <span className="font-medium text-orange-600">5件</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">历史裁定记录</span>
                  <span className="font-medium text-orange-600">2次被异议</span>
                </div>
              </div>
            </div>
            <div className="p-4 bg-red-50 rounded-lg border border-red-100">
              <h4 className="font-semibold text-red-900 mb-2">恶意评估结果</h4>
              <p className="text-sm text-slate-700 leading-relaxed">
                综合被异议人的商标申请数量、跨类别情况、近似商标分布以及历史裁定记录，可以认定被异议人具有明显的恶意注册意图，其行为违反了诚实信用原则，扰乱了正常的商标注册管理秩序。
              </p>
            </div>
          </div>
        </CardContent>
      </Card> */}
    </div>
  );
};

// 异议理由书组件（暂时使用占位内容）
const ObjectionPlanContent = () => {
  return (
    <div className="space-y-6">
      <Card className="shadow-sm border-slate-200">
        <CardHeader className="pb-4 border-b border-slate-100">
          <CardTitle className="text-base font-bold text-slate-900">
            异议理由书
          </CardTitle>
        </CardHeader>
      </Card>
    </div>
  );
};

export const DocumentPreview = () => {
  const { generatedDocuments } = useCaseStore();

  // 确定默认激活的 tab
  const getDefaultTab = (): "objectionPlan" | "objectionReason" => {
    if (generatedDocuments.objectionPlan) return "objectionPlan";
    if (generatedDocuments.objectionReason) return "objectionReason";
    return "objectionPlan";
  };

  const [activeTab, setActiveTab] = useState<
    "objectionPlan" | "objectionReason"
  >(getDefaultTab());

  // 如果没有生成任何文档，返回 null
  if (
    !generatedDocuments.objectionPlan &&
    !generatedDocuments.objectionReason
  ) {
    return null;
  }

  // 如果只有一个文档生成，确保 activeTab 匹配
  useEffect(() => {
    if (
      generatedDocuments.objectionPlan &&
      !generatedDocuments.objectionReason
    ) {
      setActiveTab("objectionPlan");
    } else if (
      !generatedDocuments.objectionPlan &&
      generatedDocuments.objectionReason
    ) {
      setActiveTab("objectionReason");
    }
  }, [generatedDocuments.objectionPlan, generatedDocuments.objectionReason]);

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-700">
      {/* Header with Tabs */}
      <div className="sticky top-0 bg-slate-50/95 backdrop-blur z-20 border-b border-slate-200/50">
        {/* Title */}
        <div className="flex items-center justify-between py-4 border-b border-slate-200/50">
          <h3 className="text-lg font-bold text-slate-900">分析内容</h3>
        </div>

        {/* Tabs - Always show when at least one document is generated */}
        <div className="flex bg-white">
          <button
            onClick={() =>
              generatedDocuments.objectionReason &&
              setActiveTab("objectionReason")
            }
            disabled={!generatedDocuments.objectionReason}
            className={cn(
              "flex-1 px-4 py-3 text-sm font-medium border-b-2 transition-all text-center relative",
              activeTab === "objectionReason" &&
                generatedDocuments.objectionReason
                ? "border-blue-600 text-blue-600 bg-blue-50/50"
                : generatedDocuments.objectionReason
                  ? "border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                  : "border-transparent text-slate-300 cursor-not-allowed opacity-50",
            )}
          >
            <FileText className="w-4 h-4 inline-block mr-2" />
            异议理由书
          </button>
          <button
            onClick={() =>
              generatedDocuments.objectionPlan && setActiveTab("objectionPlan")
            }
            disabled={!generatedDocuments.objectionPlan}
            className={cn(
              "flex-1 px-4 py-3 text-sm font-medium border-b-2 transition-all text-center relative",
              activeTab === "objectionPlan" && generatedDocuments.objectionPlan
                ? "border-blue-600 text-blue-600 bg-blue-50/50"
                : generatedDocuments.objectionPlan
                  ? "border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                  : "border-transparent text-slate-300 cursor-not-allowed opacity-50",
            )}
          >
            <FileCheck className="w-4 h-4 inline-block mr-2" />
            异议方案
          </button>
        </div>
      </div>

      {/* Content */}
      <div>
        {activeTab === "objectionPlan" && generatedDocuments.objectionPlan && (
          <ObjectionPlanContent />
        )}
        {activeTab === "objectionReason" &&
          generatedDocuments.objectionReason && <ObjectionReasonContent />}
      </div>
    </div>
  );
};
