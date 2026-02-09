import React, { useEffect, useState, useRef } from "react";
import {
  CheckCircle2,
  Circle,
  Loader2,
  ChevronDown,
  ChevronUp,
  FileText,
  Scale,
  AlertTriangle,
  FileCheck,
  FileText as FileTextIcon,
  Activity,
  X,
  Hash,
  Tag,
} from "lucide-react";
import { useCaseStore, SearchTask } from "../store/useCaseStore";
import { Button } from "./ui/Button";
import { cn } from "./ui/Button";
import CustomTable from "./ui/Table";
import urlRequest from "../services/ipsConfig";

// Internal Result Component
const ResultContent = ({
  type,
  data = {},
  taskId,
}: {
  type: string;
  data: any;
  taskId?: string;
}) => {
  const categoryCode = data?.searchResult?.categoryCode;
  const info = data?.resultDataList[0];
  // const { currentCaseId,beOpponentName } = useCaseStore();
  // const [repTmList, setRepTmList] = useState([]);
  // const fetchRespondentTmList = () => {
  //   const response = urlRequest.queryRespondentTmList({
  //     requestId: currentCaseId,
  //     respondentNameCn: beOpponentName
  //   });
  //   if (response.success) {
  //     setRepTmList(response.data || []);
  //   }
  // };
  // useEffect(() => {
  //   fetchRespondentTmList()
  // },[])
  if (
    categoryCode === "applicantInfo" ||
    categoryCode === "respApplicantInfo"
  ) {
    return (
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <span className="text-slate-500">企业名称：</span>
          {info?.companyName}
        </div>
        <div className="flex items-center gap-6">
          {info?.establishmentDate && (
            <div>
              <span className="text-slate-500">成立日期：</span>
              {info?.establishmentDate}
            </div>
          )}
          {info?.regStatus && (
            <div>
              <span className="text-slate-500">注册状态：</span>
              <span className="text-red-600 bg-red-50 px-2 py-0.5 rounded text-xs font-medium">
                {info?.regStatus}
              </span>
            </div>
          )}
        </div>
        <div className="col-span-2">
          <span className="text-slate-500">地址：</span>
          {info?.address}
        </div>
        <div className="col-span-2">
          <span className="text-slate-500">经营范围：</span>
          {info?.businessScope}
        </div>
        <div className="col-span-2">
          <span className="text-slate-500">注册资本：</span>
          {info?.regCapital}
        </div>
        {info?.establishDate && (
          <div className="col-span-2">
            <span className="text-slate-500">成立日期：</span>
            {info?.establishDate}
          </div>
        )}
      </div>
    );
  }
  if (categoryCode === "respTmDetail") {
    return (
      <div className="grid grid-cols-2 gap-4 text-sm">
        {info?.regNumber && (
          <div>
            <span className="text-slate-500">注册号：</span>
            {info?.regNumber}
          </div>
        )}
        {info?.tmName && (
          <div>
            <span className="text-slate-500">商标名称：</span>
            {info?.tmName}
          </div>
        )}
        {info?.goodClasses && (
          <div>
            <span className="text-slate-500">商品/服务类别：</span>
            {info?.goodClasses}
          </div>
        )}
        {info?.applicantName && (
          <div>
            <span className="text-slate-500">申请人名称：</span>
            {info?.applicantName}
          </div>
        )}
        {info?.applicantAddress && (
          <div>
            <span className="text-slate-500">申请人地址：</span>
            {info?.applicantAddress}
          </div>
        )}
        {info?.appDate && (
          <div>
            <span className="text-slate-500">申请日期：</span>
            {info?.appDate}
          </div>
        )}
        {info?.status && (
          <div>
            <span className="text-slate-500">商标状态：</span>
            {info?.status}
          </div>
        )}
        {info?.tmGroup && (
          <div>
            <span className="text-slate-500">类似群：</span>
            {info?.tmGroup}
          </div>
        )}
        {info?.approvalNumber && (
          <div>
            <span className="text-slate-500">初审公告期号：</span>
            {info?.approvalNumber}
          </div>
        )}
        {info?.approvalDate && (
          <div>
            <span className="text-slate-500">初审公告日：</span>
            {info?.approvalDate}
          </div>
        )}
        {info?.validStartDate && (
          <div>
            <span className="text-slate-500">有效期起始日：</span>
            {info?.validStartDate}
          </div>
        )}
        {info?.validEndDate && (
          <div>
            <span className="text-slate-500">有效期截止日：</span>
            {info?.validEndDate}
          </div>
        )}
        {info?.classify && (
          <div>
            <span className="text-slate-500">商标类型：</span>
            {info?.classify}
          </div>
        )}
      </div>
    );
  }
  if (categoryCode === "tmquoteInfo") {
    // Special handling for t3 task (被异议商标检索) - left-right comparison layout
    if (info?.respondentTm && info?.quoteTmList) {
      // Helper function to highlight matching text
      const highlightMatchingText = (text: string, target: string) => {
        if (!target || !text) return text;
        const targetWords = target.split("").filter((c) => c.trim());
        let result = text;
        targetWords.forEach((word) => {
          if (text.includes(word)) {
            result = result.replace(
              new RegExp(word, "g"),
              `<mark class="bg-yellow-200 text-yellow-900 font-medium">${word}</mark>`,
            );
          }
        });
        return result;
      };

      const goodsList = info?.respondentTm.goodNames
        ? info?.respondentTm.goodNames.split("、").filter(Boolean)
        : [];
      const [showAllGoods, setShowAllGoods] = useState(false);
      const displayedGoods = showAllGoods ? goodsList : goodsList.slice(0, 3);

      // Use ref to get left card height and sync with right side
      const leftCardRef = useRef<HTMLDivElement>(null);
      const [rightListHeight, setRightListHeight] = useState<number>(600);

      useEffect(() => {
        if (leftCardRef.current) {
          const height = leftCardRef.current.offsetHeight;
          const calculatedHeight = height - 80; // Subtract header height
          // Set minimum height to 400px
          setRightListHeight(Math.max(calculatedHeight, 400));
        }
      }, [showAllGoods, goodsList.length]);

      return (
        <div className="grid grid-cols-[320px_1fr] gap-6">
          {/* Left: 被异议商标详情 - Fixed */}
          <div className="sticky top-0 self-start">
            <div className="text-xs font-semibold text-slate-600 uppercase tracking-wider mb-3">
              被异议商标
            </div>
            <div
              ref={leftCardRef}
              className="bg-white border border-slate-200 rounded-lg p-4 space-y-3"
            >
              {/* 商标图样和基本信息 - 横向布局 */}
              <div className="flex gap-3">
                {/* 商标图样 - 左侧 */}
                {info?.respondentTm?.imgFilePath && (
                  <div className="w-16 h-16 bg-slate-50 rounded-lg flex items-center justify-center border border-slate-300 shadow-sm flex-shrink-0 overflow-hidden">
                    <img
                      src={`${import.meta.env.VITE_APP_API_HOST}/ipdoc${info.respondentTm.imgFilePath}`}
                      // alt="商标图样"
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.style.display = "none";
                        // 创建并显示"暂无"文字
                        const parent = e.currentTarget.parentElement;
                        if (parent) {
                          const textSpan = document.createElement("span");
                          textSpan.className =
                            "text-lg font-bold text-slate-600";
                          textSpan.textContent = "暂无";
                          parent.appendChild(textSpan);
                        }
                      }}
                    />
                  </div>
                )}

                {/* 商标信息 - 右侧 */}
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div>
                    <div className="font-bold text-slate-900 text-sm leading-tight">
                      {info?.respondentTm.tmName}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="font-mono font-semibold text-slate-900 text-xs">
                      {info?.respondentTm.regNumber}
                    </div>
                    {/* 类别 - 带样式效果 */}
                    <div className="inline-flex items-center px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs font-medium border border-blue-200">
                      {`${info?.respondentTm.goodClasses} 类`}
                    </div>
                  </div>
                </div>
              </div>

              {/* 其他信息 - 紧凑显示 */}
              <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-100">
                {info?.respondentTm.appDate && (
                  <div>
                    <span className="text-slate-400">申请日期</span>
                    <div className="text-slate-900 mt-0.5">
                      {info?.respondentTm.appDate}
                    </div>
                  </div>
                )}
                {info?.respondentTm.approvalDate && (
                  <div>
                    <span className="text-slate-400">公告日期</span>
                    <div className="text-slate-900 mt-0.5">
                      {info?.respondentTm.approvalDate}
                    </div>
                  </div>
                )}
              </div>

              {/* 指定商品/服务 */}
              {goodsList.length > 0 && (
                <div className="pt-2 border-t border-slate-100">
                  <span className="text-xs text-slate-400">指定商品/服务</span>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {displayedGoods.map((good: string, idx: number) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-xs"
                      >
                        {good.trim()}
                      </span>
                    ))}
                    {goodsList.length > 3 && (
                      <button
                        onClick={() => setShowAllGoods(!showAllGoods)}
                        className="px-2 py-0.5 text-blue-600 hover:text-blue-800 text-xs font-medium"
                      >
                        {showAllGoods
                          ? "收起"
                          : `展开全部 (${goodsList.length})`}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: 引证商标表格 + 分析内容 */}
          <div className="space-y-4">
            <div className="text-xs font-semibold text-slate-600 uppercase tracking-wider mb-3">
              引证商标{" "}
              <span className="text-slate-400 font-normal">
                ({info?.quoteTmList.length})
              </span>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <div className="grid grid-cols-[60px_1fr_100px] gap-4 px-4 py-2.5 bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-600">
                <div>图样</div>
                <div>商标信息</div>
                <div>申请日</div>
              </div>

              <div
                className="overflow-y-auto"
                style={{ maxHeight: `${rightListHeight}px` }}
              >
                {info?.quoteTmList.map((citation: any, index: number) => {
                  const matchingText = highlightMatchingText(
                    citation.tmName,
                    info?.respondentTm.tmName,
                  );

                  return (
                    <div
                      key={index}
                      className="grid grid-cols-[60px_1fr_100px] gap-4 px-4 py-3 border-b border-slate-100 last:border-0 hover:bg-blue-50/30 transition-colors"
                    >
                      {/* 商标图样 */}
                      <div className="w-12 h-12 bg-slate-50 rounded flex items-center justify-center border border-slate-200 flex-shrink-0 shadow-sm">
                        <span className="text-xs font-bold text-slate-500">
                          {/* {citation.tmName?.substring(0, 2) || "商标"} */}
                          <img
                            src={`${import.meta.env.VITE_APP_API_HOST}/ipdoc${citation?.imgFilePath}`}
                            // alt="商标图样"
                            className="w-full h-full object-contain"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.style.display = "none";
                              // 创建并显示"暂无"文字
                              const parent = e.currentTarget.parentElement;
                              if (parent) {
                                const textSpan = document.createElement("span");
                                textSpan.className =
                                  "text-lg font-bold text-slate-600";
                                textSpan.textContent = "暂无";
                                parent.appendChild(textSpan);
                              }
                            }}
                          />
                        </span>
                      </div>

                      {/* 商标信息 - 类别和商标号一行 */}
                      <div className="min-w-0">
                        <div
                          className="font-semibold text-slate-900 text-sm mb-1"
                          dangerouslySetInnerHTML={{ __html: matchingText }}
                        />
                        <div className="flex items-center gap-2">
                          <div className="font-mono font-semibold text-slate-900 text-xs">
                            {citation.regNumber}
                          </div>
                          {/* 类别 - 使用和被异议商标一致的样式 */}
                          <span className="inline-flex items-center px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs font-medium border border-blue-200">
                            {citation.goodClasses} 类
                          </span>
                        </div>
                      </div>

                      {/* 申请日 */}
                      <div className="text-sm text-slate-700 flex items-center">
                        {citation.appDate || "-"}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 分析内容 - 显示在左右卡片下方 */}
          {(info?.similarityAnalysis || info?.serviceAnalysis) && (
            <div className="col-span-2 space-y-4 pt-4 border-t border-slate-200">
              {/* 商标近似性分析 */}
              {info?.similarityAnalysis && (
                <div className="mb-4 p-3 bg-blue-50/50 rounded-lg border border-blue-100 text-sm text-slate-700 leading-relaxed">
                  <div className="flex items-center gap-2 mb-2 text-xs font-bold text-blue-700 uppercase tracking-wider">
                    <Scale className="w-3 h-3" />
                    商标近似性分析
                  </div>
                  <div className="whitespace-pre-line">
                    {info?.similarityAnalysis}
                  </div>
                </div>
              )}

              {/* 商品/服务相同/类似分析 */}
              {info?.serviceAnalysis && (
                <div className="mb-4 p-3 bg-blue-50/50 rounded-lg border border-blue-100 text-sm text-slate-700 leading-relaxed">
                  <div className="flex items-center gap-2 mb-2 text-xs font-bold text-blue-700 uppercase tracking-wider">
                    <Tag className="w-3 h-3" />
                    商品/服务相同/类似分析
                  </div>
                  <div className="whitespace-pre-line">
                    {info?.serviceAnalysis}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      );
    }

    // Special handling for t4 task (引证商标检索)
    if (taskId === "t4") {
      return (
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-max">
            <thead>
              <tr className="border-b border-slate-100 text-xs text-slate-500">
                <th className="pb-2 font-medium w-16">图样</th>
                <th className="pb-2 font-medium">商标号</th>
                <th className="pb-2 font-medium w-1/3">商标名称</th>
                <th className="pb-2 font-medium">类别</th>
                <th className="pb-2 font-medium">申请人</th>
                <th className="pb-2 font-medium">申请日期</th>
              </tr>
            </thead>
            <tbody className="text-xs text-slate-700">
              {data.items?.map((item: any, i: number) => (
                <tr
                  key={i}
                  className="border-b border-slate-50 last:border-0"
                >
                  <td className="py-2">
                    <div className="w-12 h-12 bg-slate-50 rounded flex items-center justify-center border border-slate-200 flex-shrink-0 shadow-sm">
                      <span className="text-xs font-bold text-slate-500">
                        {item.name?.substring(0, 2) || "商标"}
                      </span>
                    </div>
                  </td>
                  <td className="py-2 font-mono">{item.number}</td>
                  <td className="py-2 font-semibold">{item.name}</td>
                  <td className="py-2">
                    <span className="inline-flex items-center px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs font-medium border border-blue-200">
                      {item.category}
                    </span>
                  </td>
                  <td className="py-2">{item.applicant}</td>
                  <td className="py-2">{item.applicationDate || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    // Default trademark display (for other tasks)
    // return (
    //   <div className="overflow-x-auto">
    //     <table className="w-full text-left min-w-max">
    //       <thead>
    //         <tr className="border-b border-slate-100 text-xs text-slate-500">
    //           <th className="pb-2 font-medium">商标号</th>
    //           <th className="pb-2 font-medium">类别</th>
    //           <th className="pb-2 font-medium">申请人</th>
    //           <th className="pb-2 font-medium">近似度</th>
    //         </tr>
    //       </thead>
    //       <tbody className="text-xs text-slate-700">
    //         {data.items?.map((item: any, i: number) => (
    //           <tr
    //             key={i}
    //             className="border-b border-slate-50 last:border-0"
    //           >
    //             <td className="py-2 font-mono">{item.number}</td>
    //             <td className="py-2">{item.category}</td>
    //             <td className="py-2">{item.applicant}</td>
    //             <td className="py-2">
    //               <span
    //                 className={cn(
    //                   "px-1.5 py-0.5 rounded font-medium",
    //                   item.similarity === "高"
    //                     ? "bg-red-50 text-red-600"
    //                     : "bg-orange-50 text-orange-600",
    //                 )}
    //               >
    //                 {item.similarity}
    //               </span>
    //             </td>
    //           </tr>
    //         ))}
    //       </tbody>
    //     </table>
    //   </div>
    // );
  }
  if (categoryCode === "respAllTmInfo") {
    const columns = [
      {
        title: "商标号",
        dataIndex: "regNumber",
        key: "regNumber",
        mono: true,
      },
      {
        title: "商标名称",
        dataIndex: "tmName",
        key: "tmName",
        mono: true,
      },
      {
        title: "类别",
        dataIndex: "tmType",
        key: "tmType",
      },
      {
        title: "申请人名称",
        dataIndex: "applicantName",
        key: "applicantName",
      },
      {
        title: "申请人地址",
        dataIndex: "applicantAddress",
        key: "applicantAddress",
      },
      {
        title: "类似群",
        dataIndex: "tmGroup",
        key: "tmGroup",
      },
    ];

    if (!data.resultDataList || !data.resultDataList?.length) {
      return null;
    }
    return (
      <CustomTable
        columns={columns}
        dataSource={data.resultDataList || []}
        rowKey={(record, index) => index?.toString()}
      />
    );
  }
  if (categoryCode === "respDecision") {
    const columns = [
      {
        title: "文档类型",
        dataIndex: "caidingResult",
        key: "caidingResult",
        mono: true,
      },
      {
        title: "文书内容",
        dataIndex: "documentContent",
        key: "documentContent",
        mono: true,
      },
      {
        title: "文档存储路径",
        dataIndex: "documentPath",
        key: "documentPath",
      },
      {
        title: "裁定文书名称",
        dataIndex: "docName",
        key: "docName",
      },
    ];
    if (!data.resultDataList || !data.resultDataList?.length) {
      return null;
    }
    return (
      <CustomTable
        columns={columns}
        dataSource={data.resultDataList || []}
        rowKey={(record, index) => index?.toString()}
      />
    );
  }
  if (categoryCode === "ourDecision") {
    const columns = [
      {
        title: "商标号",
        dataIndex: "regNumber",
        key: "regNumber",
        mono: true,
      },
      {
        title: "商品类别",
        dataIndex: "goodClasses",
        key: "goodClasses",
        mono: true,
      },
      {
        title: "争议商标号",
        dataIndex: "disputedTmRegNumber",
        key: "disputedTmRegNumber",
      },
      {
        title: "裁定文书编号",
        dataIndex: "caidingDocNumber",
        key: "caidingDocNumber",
      },
      {
        title: "裁定摘要",
        dataIndex: "caidingSummary",
        key: "caidingSummary",
      },
      {
        title: "显示顺序",
        dataIndex: "displayOrder",
        key: "displayOrder",
      },
      {
        title: "状态",
        dataIndex: "status",
        key: "status",
        render: (value: string) => (value === "1" ? "有效" : "无效"),
      },
      {
        title: "创建日期",
        dataIndex: "createDate",
        key: "createDate",
        render: (value: string) => value?.slice(0, 10),
      },
      {
        title: "修改日期",
        dataIndex: "modifyDate",
        key: "modifyDate",
        render: (value: string) => value?.slice(0, 10),
      },
    ];
    if (!data.resultDataList || !data.resultDataList?.length) {
      return null;
    }
    return (
      <CustomTable
        columns={columns}
        dataSource={data.resultDataList || []}
        rowKey={(record, index) => index?.toString()}
      />
    );
  }
  if (categoryCode === "ourTmAppRecord") {
    const columns = [
      {
        title: "商标注册号",
        dataIndex: "regNumber",
        key: "regNumber",
        mono: true,
      },
      {
        title: "商标类型",
        dataIndex: "tmType",
        key: "tmType",
      },
      {
        title: "商品/服务类别",
        dataIndex: "tmGroup",
        key: "tmGroup",
      },
      {
        title: "商标名称",
        dataIndex: "tmName",
        key: "tmName",
        mono: true,
      },
      {
        title: "申请人名称(中文)",
        dataIndex: "applicantName",
        key: "applicantName",
      },
      {
        title: "申请人地址(中文)",
        dataIndex: "applicantAddress",
        key: "applicantAddress",
      },
      {
        title: "申请人名称(英文)",
        dataIndex: "applicantEnName",
        key: "applicantEnName",
      },
      {
        title: "申请人地址(英文)",
        dataIndex: "applicantEnAddress",
        key: "applicantEnAddress",
      },
      {
        title: "商标状态",
        dataIndex: "status",
        key: "status",
      },
      {
        title: "申请日期",
        dataIndex: "appDate",
        key: "appDate",
        render: (value: string) => value?.slice(0, 10),
      },
      {
        title: "核准号",
        dataIndex: "approvalNumber",
        key: "approvalNumber",
        mono: true,
      },
      {
        title: "核准日期",
        dataIndex: "approvalDate",
        key: "approvalDate",
        render: (value: string) => value?.slice(0, 10),
      },
      {
        title: "注册公告号",
        dataIndex: "regnoticeNumber",
        key: "regnoticeNumber",
        mono: true,
      },
      {
        title: "注册公告日期",
        dataIndex: "regNoticeDate",
        key: "regNoticeDate",
        render: (value: string) => value?.slice(0, 10),
      },
      {
        title: "有效期开始日期",
        dataIndex: "validStartDate",
        key: "validStartDate",
        render: (value: string) => value?.slice(0, 10),
      },
      {
        title: "有效期结束日期",
        dataIndex: "validEndDate",
        key: "validEndDate",
        render: (value: string) => value?.slice(0, 10),
      },
      {
        title: "代理机构",
        dataIndex: "agent",
        key: "agent",
      },
      {
        title: "商标图样",
        dataIndex: "imgFilePath",
        key: "imgFilePath",
        render: (value: string) =>
          value ? (
            <img
              src={`${import.meta.env.VITE_APP_API_HOST}/ipdoc${value}`}
              className="h-10 w-10 object-contain"
            />
          ) : (
            <span className="text-slate-400">无图样</span>
          ),
      },
    ];

    if (!data.resultDataList || !data.resultDataList?.length) {
      return null;
    }

    return (
      <CustomTable
        columns={columns}
        dataSource={data.resultDataList}
        rowKey={(record, index) => index?.toString()}
      />
    );
  }
  if (categoryCode === "copyrightPriority") {
    const columns = [
      {
        title: "登记号",
        dataIndex: "registrationNumber",
        key: "registrationNumber",
        mono: true,
      },
      {
        title: "作品名称",
        dataIndex: "workName",
        key: "workName",
        mono: true,
      },
      {
        title: "著作权人",
        dataIndex: "copyrightOwner",
        key: "copyrightOwner",
      },
      {
        title: "作品类型",
        dataIndex: "workType",
        key: "workType",
      },
      {
        title: "登记日期",
        dataIndex: "registrationDate",
        key: "registrationDate",
        render: (value: string) => value?.slice(0, 10),
      },
      {
        title: "完成日期",
        dataIndex: "completionDate",
        key: "completionDate",
        render: (value: string) => value?.slice(0, 10),
      },
      {
        title: "发表日期",
        dataIndex: "publishDate",
        key: "publishDate",
        render: (value: string) => value?.slice(0, 10),
      },
      {
        title: "登记机构",
        dataIndex: "registrationAuthority",
        key: "registrationAuthority",
      },
      {
        title: "作品说明",
        dataIndex: "workDescription",
        key: "workDescription",
      },
    ];
    if (!data.resultDataList || !data.resultDataList?.length) {
      return null;
    }
    return (
      <CustomTable
        columns={columns}
        dataSource={data.resultDataList}
        rowKey={(record, index) => index?.toString()}
      />
    );
  }
  if (categoryCode === "copyrightUseRecord") {
    const columns = [
      {
        title: "检索结果中的名称",
        dataIndex: "resultName",
        key: "resultName",
        mono: true,
      },
      {
        title: "证据的链接地址",
        dataIndex: "url",
        key: "url",
        mono: true,
      },
      {
        title: "搜索时用的链接地址",
        dataIndex: "searchUrl",
        key: "searchUrl",
        mono: true,
      },
      {
        title: "网页摘要",
        dataIndex: "summary",
        key: "summary",
        mono: true,
      },
      {
        title: "网站名称",
        dataIndex: "siteName",
        key: "siteName",
        mono: true,
      },
      {
        title: "网站图标URL",
        dataIndex: "siteIcon",
        key: "siteIcon",
        mono: true,
      },
    ];
    if (!data.resultDataList || !data.resultDataList?.length) {
      return null;
    }
    return (
      <CustomTable
        columns={columns}
        dataSource={data.resultDataList}
        rowKey={(record, index) => index?.toString()}
      />
    );
  }
  if (type === "analysis") {
    return (
      <div className="bg-orange-50/50 p-4 rounded-lg border border-orange-100 text-orange-900 leading-relaxed text-sm">
        <div className="flex items-center gap-2 mb-2 text-xs font-bold text-orange-700 uppercase tracking-wider">
          <AlertTriangle className="w-3 h-3" />
          AI 分析结论
        </div>
        {data.content}
      </div>
    );
  }
  return null;
};

const TaskCard = ({ task }: { task: SearchTask }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);

  // Streaming effect during loading
  useEffect(() => {
    if (task.status === "loading") {
      const texts = [
        "正在连接数据库...",
        "验证主体身份...",
        "获取工商变更记录...",
        "分析关联风险...",
        "生成结构化报告...",
        "交叉比对数据...",
        "检索历史判例...",
        "提取关键事实...",
      ];
      let i = 0;
      const interval = setInterval(() => {
        setLogs((prev) => [...prev, texts[i % texts.length]].slice(-5)); // Keep last 5
        i++;
      }, 400);
      return () => clearInterval(interval);
    }
  }, [task.status]);

  return (
    <div className="relative pl-8 group">
      {/* Timeline Line */}
      <div className="absolute left-[11px] top-8 bottom-[-32px] w-0.5 bg-slate-200 group-last:hidden" />

      {/* Status Dot */}
      <div
        className={cn(
          "absolute left-0 top-1.5 w-6 h-6 rounded-full border-2 flex items-center justify-center bg-white z-10 transition-all duration-500",
          task.status === "completed"
            ? "border-blue-600 text-blue-600 shadow-sm"
            : task.status === "loading"
              ? "border-blue-500 text-blue-500 scale-110 shadow-md"
              : "border-slate-300 text-slate-300",
        )}
      >
        {task.status === "completed" && <CheckCircle2 className="w-4 h-4" />}
        {task.status === "loading" && (
          <Loader2 className="w-4 h-4 animate-spin" />
        )}
        {task.status === "pending" && (
          <Circle className="w-4 h-4 fill-current" />
        )}
      </div>

      {/* Card Content */}
      <div
        className={cn(
          "bg-white rounded-xl border transition-all duration-500 overflow-hidden",
          task.status === "loading"
            ? "border-blue-200 shadow-lg ring-1 ring-blue-100"
            : task.status === "completed"
              ? "border-slate-200 shadow-sm hover:shadow-md"
              : "border-slate-100 shadow-sm opacity-60",
        )}
      >
        {/* Header */}
        <div
          className={cn(
            "p-5 flex items-start justify-between cursor-pointer transition-colors",
            task.status === "completed" && "hover:bg-slate-50",
          )}
          onClick={() =>
            task.status === "completed" && setIsExpanded(!isExpanded)
          }
        >
          <div className="flex-1 pr-4">
            <div className="flex items-center gap-2 mb-1">
              <h4
                className={cn(
                  "font-semibold text-base",
                  task.status === "loading"
                    ? "text-blue-700"
                    : "text-slate-900",
                )}
              >
                {task.name}
              </h4>
            </div>
            <div
              className="text-sm text-slate-500 relative group"
              title={task.description}
            >
              <p className="line-clamp-3 overflow-hidden">{task.description}</p>
            </div>
          </div>

          {task.status === "completed" && (
            <div
              className={cn(
                "w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200 flex-shrink-0",
                "bg-slate-100 hover:bg-blue-100 border border-slate-200 hover:border-blue-300",
                "shadow-sm hover:shadow-md",
                isExpanded ? "text-blue-600" : "text-slate-600",
              )}
            >
              {isExpanded ? (
                <ChevronUp className="w-5 h-5" />
              ) : (
                <ChevronDown className="w-5 h-5" />
              )}
            </div>
          )}
        </div>

        {/* Loading State - Streaming Text (3 lines high, scrolling) */}
        {task.status === "loading" && (
          <div className="px-5 pb-5 animate-in fade-in slide-in-from-top-2">
            <div className="h-px w-full bg-slate-100 mb-3" />
            <div className="relative h-20 overflow-hidden bg-slate-50 rounded-lg border border-slate-100 p-3">
              {/* Blur Gradients */}
              <div className="absolute top-0 left-0 right-0 h-4 bg-gradient-to-b from-slate-50 to-transparent z-10" />
              <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-slate-50 to-transparent z-10" />

              <div className="space-y-2 animate-in slide-in-from-bottom-4 duration-500 flex flex-col justify-end h-full">
                {logs.map((log, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 text-xs text-slate-500 font-mono opacity-80"
                  >
                    <span className="w-1 h-1 rounded-full bg-blue-400" />
                    {log}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Completed State - Result Preview/Expanded */}
        {task.status === "completed" && task.result && (
          <div
            className={cn(
              "border-t border-slate-100 bg-slate-50/50 transition-all duration-300 ease-in-out overflow-hidden",
              isExpanded ? "opacity-100" : "max-h-0 opacity-0",
            )}
          >
            <div className="p-5">
              <ResultContent
                type={task.result.type}
                data={task.result.data}
                taskId={task.id}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const Timeline = () => {
  const {
    searchTasks,
    workflowStep,
    generateDocument,
    generatedDocuments,
    panelMode,
    setPanelMode,
  } = useCaseStore();

  if (workflowStep === "init" || workflowStep === "basic_info") return null;

  // Check if all tasks are completed
  const allCompleted =
    searchTasks.length > 0 &&
    searchTasks.every((task) => task.status === "completed");

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between sticky top-0 bg-slate-50/95 backdrop-blur z-20 py-4 border-b border-slate-200/50">
        <h3 className="text-lg font-bold text-slate-900">检索任务</h3>
        {searchTasks.length > 0 && panelMode.type !== "search" && (
          <button
            onClick={() => setPanelMode({ type: "search" })}
            className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-md transition-colors"
            title="查看检索数据"
          >
            <Activity className="w-4 h-4" />
            查看检索数据
          </button>
        )}
      </div>

      {/* Timeline List */}
      <div className="space-y-6 pt-2">
        {searchTasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
          />
        ))}
      </div>

      {/* Action Buttons - Show when all tasks completed */}
      {allCompleted && (
        <div className="pt-6 border-slate-200">
          <div className="flex items-center gap-3">
            <Button
              onClick={() => generateDocument("objectionReason")}
              className="flex-1 h-10 text-sm font-medium shadow-sm bg-slate-700 hover:bg-slate-800 text-white"
            >
              <FileTextIcon className="w-4 h-4 mr-2" />
              {generatedDocuments.objectionReason
                ? "重新生成异议理由书"
                : "生成异议理由书"}
            </Button>
            <Button
              disabled={true}
              onClick={() => generateDocument("objectionPlan")}
              className="flex-1 h-10 text-sm font-medium shadow-sm bg-blue-600 hover:bg-blue-700 text-white"
            >
              <FileCheck className="w-4 h-4 mr-2" />
              {generatedDocuments.objectionPlan
                ? "重新生成异议方案"
                : "生成异议方案"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
