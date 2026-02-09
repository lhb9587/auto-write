import React, { useEffect, useRef, useState } from "react";
import {
  Activity,
  Database,
  Globe,
  ExternalLink,
  User,
  Building2,
  FileText,
  Hash,
  Calendar,
  Clock,
  X,
  ChevronRight,
  ChevronLeft,
  Tag,
  MapPin,
  Eye,
  Check,
  Star,
  Phone,
  Mail,
  Shield,
} from "lucide-react";
import { useCaseStore } from "../store/useCaseStore";
import { cn } from "./ui/Button";

export const RightPanel = () => {
  const {
    searchTasks,
    activeDataSource,
    workflowStep,
    globalLogs,
    panelMode,
    setPanelMode,
    setTrademarkCategory,
  } = useCaseStore();
  const scrollRef = useRef<HTMLDivElement>(null);
  const categoryScrollRef = useRef<HTMLDivElement>(null);
  const [selectedCatCode, setSelectedCatCode] = useState<string | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  // Auto-scroll to bottom of logs
  // useEffect(() => {
  //   if (scrollRef.current && panelMode.type === "search") {
  //     scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  //   }
  // }, [globalLogs, panelMode]);

  // Initialize selected category when trademark panel opens
  // useEffect(() => {
  //   if (
  //     panelMode.type === "trademark" &&
  //     panelMode.data.categories.length > 0
  //   ) {
  //     setSelectedCatCode(
  //       panelMode.selectedCategoryCode || panelMode.data.categories[0].code,
  //     );
  //   }
  // }, [panelMode]);

  // Check scroll position for category tabs
  const checkScrollPosition = () => {
    if (categoryScrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } =
        categoryScrollRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1);
    }
  };

  useEffect(() => {
    checkScrollPosition();
    const scrollElement = categoryScrollRef.current;
    if (scrollElement) {
      scrollElement.addEventListener("scroll", checkScrollPosition);
      window.addEventListener("resize", checkScrollPosition);
      return () => {
        scrollElement.removeEventListener("scroll", checkScrollPosition);
        window.removeEventListener("resize", checkScrollPosition);
      };
    }
  }, [panelMode.type === "trademark" ? panelMode.data.categories : null]);

  // Scroll to selected category
  useEffect(() => {
    if (categoryScrollRef.current && selectedCatCode) {
      const selectedElement = categoryScrollRef.current.querySelector(
        `[data-category-code="${selectedCatCode}"]`,
      ) as HTMLElement;
      if (selectedElement) {
        selectedElement.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
          inline: "center",
        });
      }
    }
  }, [selectedCatCode]);

  const scrollCategories = (direction: "left" | "right") => {
    if (categoryScrollRef.current) {
      const scrollAmount = 200;
      categoryScrollRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  const handleSelectCategory = (code: string) => {
    if (panelMode.type === "trademark") {
      setSelectedCatCode(code);
      setTrademarkCategory(panelMode.data.id, code);
    }
  };

  // Hide panel when panel mode is idle (no content to show)
  if (panelMode.type === "idle") {
    return null;
  }

  // Show search logs only when panelMode is 'search' and there are search tasks
  const isSearching = workflowStep === "searching";
  const showSearchLogs = panelMode.type === "search" && searchTasks.length > 0;

  const completedCount = searchTasks.filter(
    (t) => t.status === "completed",
  ).length;
  const totalCount = searchTasks.length;
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return (
    <div className="w-[340px] h-screen bg-white border-l border-slate-200 flex flex-col flex-shrink-0 shadow-xl shadow-slate-200/50 z-10">
      {/* Header */}
      <div className="h-14 flex items-center justify-between px-5 border-b border-slate-100 bg-white/80 backdrop-blur-sm">
        <div className="font-semibold text-sm text-slate-900 flex items-center gap-2">
          {panelMode.type === "respondent" && (
            <>
              <Building2 className="w-4 h-4 text-blue-600" />
              公司信息
            </>
          )}
          {panelMode.type === "trademark" && (
            <>
              <FileText className="w-4 h-4 text-blue-600" />
              商标详情
            </>
          )}
          {panelMode.type === "search" && (
            <>
              <Activity className="w-4 h-4 text-blue-600" />
              检索数据
            </>
          )}
        </div>
        {(panelMode.type === "respondent" ||
          panelMode.type === "trademark") && (
          <button
            onClick={() => setPanelMode({ type: "idle" })}
            className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600"
          >
            <X className="w-4 h-4" />
          </button>
        )}
        {panelMode.type === "search" && (
          <button
            onClick={() => setPanelMode({ type: "idle" })}
            className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* ===== RESPONDENT PANEL ===== */}
      {panelMode.type === "respondent" && (
        <div className="flex-1 overflow-y-auto p-5 space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
          {/* Header */}
          <div className="space-y-2">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
                {panelMode.data.type === "公司" ? (
                  <Building2 className="w-6 h-6 text-blue-600" />
                ) : (
                  <User className="w-6 h-6 text-blue-600" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-bold text-lg text-slate-900 break-words leading-tight">
                  {panelMode.data.name}
                </div>
                {panelMode.data.abbreviation && (
                  <div className="text-xs text-slate-500 mt-1">
                    简称: {panelMode.data.abbreviation}
                  </div>
                )}
              </div>
            </div>
            {panelMode.data.type === "公司" && (
              <div>
                <span className="px-2 py-1 bg-green-50 text-green-700 rounded text-xs font-medium border border-green-100">
                  存续 (在营、开业、在册)
                </span>
              </div>
            )}
          </div>

          <div className="h-px bg-slate-200"></div>

          {/* 基本信息 */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-900">基本信息</h3>
            <div className="space-y-3">
              {panelMode.data.creditCode && (
                <div className="flex items-start gap-3 text-sm">
                  <Star className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <div className="text-slate-500 mb-0.5">
                      统一社会信用代码
                    </div>
                    <div className="font-mono text-slate-900">
                      {panelMode.data.creditCode}
                    </div>
                  </div>
                </div>
              )}
              {panelMode.data.legalRepresentative && (
                <div className="flex items-start gap-3 text-sm">
                  <User className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <div className="text-slate-500 mb-0.5">法定代表人</div>
                    <div className="text-slate-900">
                      {panelMode.data.legalRepresentative}
                    </div>
                  </div>
                </div>
              )}
              {panelMode.data.establishmentDate && (
                <div className="flex items-start gap-3 text-sm">
                  <Calendar className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <div className="text-slate-500 mb-0.5">成立日期</div>
                    <div className="text-slate-900">
                      {panelMode.data.establishmentDate}
                    </div>
                  </div>
                </div>
              )}
              {panelMode.data.registeredCapital && (
                <div className="flex items-start gap-3 text-sm">
                  <Hash className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <div className="text-slate-500 mb-0.5">注册资本</div>
                    <div className="text-slate-900">
                      {panelMode.data.registeredCapital}
                    </div>
                  </div>
                </div>
              )}
              {panelMode.data.paidInCapital && (
                <div className="flex items-start gap-3 text-sm">
                  <Hash className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <div className="text-slate-500 mb-0.5">实缴资本</div>
                    <div className="text-slate-900">
                      {panelMode.data.paidInCapital}
                    </div>
                  </div>
                </div>
              )}
              {panelMode.data.registeredAddress && (
                <div className="flex items-start gap-3 text-sm">
                  <MapPin className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <div className="text-slate-500 mb-0.5">注册地址</div>
                    <div className="text-slate-900">
                      {panelMode.data.registeredAddress}
                    </div>
                  </div>
                </div>
              )}
              {panelMode.data.companyType && (
                <div className="flex items-start gap-3 text-sm">
                  <Building2 className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <div className="text-slate-500 mb-0.5">公司类型</div>
                    <div className="text-slate-900">
                      {panelMode.data.companyType}
                    </div>
                  </div>
                </div>
              )}
              {panelMode.data.businessTerm && (
                <div className="flex items-start gap-3 text-sm">
                  <Calendar className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <div className="text-slate-500 mb-0.5">营业期限</div>
                    <div className="text-slate-900">
                      {panelMode.data.businessTerm}
                    </div>
                  </div>
                </div>
              )}
              {panelMode.data.employeeScale && (
                <div className="flex items-start gap-3 text-sm">
                  <User className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <div className="text-slate-500 mb-0.5">员工规模</div>
                    <div className="text-slate-900">
                      {panelMode.data.employeeScale}
                    </div>
                  </div>
                </div>
              )}
              {panelMode.data.insuredEmployees && (
                <div className="flex items-start gap-3 text-sm">
                  <Shield className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <div className="text-slate-500 mb-0.5">参保人数</div>
                    <div className="text-slate-900">
                      {panelMode.data.insuredEmployees}
                    </div>
                  </div>
                </div>
              )}
              {panelMode.data.registrationAuthority && (
                <div className="flex items-start gap-3 text-sm">
                  <Star className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <div className="text-slate-500 mb-0.5">登记机关</div>
                    <div className="text-slate-900">
                      {panelMode.data.registrationAuthority}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 联系信息 */}
          {(panelMode.data.phone ||
            panelMode.data.email ||
            panelMode.data.website) && (
            <div className="space-y-4 pt-4 border-t border-slate-200">
              <h3 className="text-sm font-bold text-slate-900">联系信息</h3>
              <div className="space-y-3">
                {panelMode.data.phone && (
                  <div className="flex items-center gap-3 text-sm">
                    <Phone className="w-4 h-4 text-slate-400 flex-shrink-0" />
                    <div className="text-slate-900">{panelMode.data.phone}</div>
                  </div>
                )}
                {panelMode.data.email && (
                  <div className="flex items-center gap-3 text-sm">
                    <Mail className="w-4 h-4 text-slate-400 flex-shrink-0" />
                    <div className="text-slate-900">{panelMode.data.email}</div>
                  </div>
                )}
                {panelMode.data.website && (
                  <div className="flex items-center gap-3 text-sm">
                    <Globe className="w-4 h-4 text-slate-400 flex-shrink-0" />
                    <a
                      href={panelMode.data.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-700"
                    >
                      {panelMode.data.website}
                    </a>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 公司简介 */}
          {panelMode.data.description && (
            <div className="space-y-4 pt-4 border-t border-slate-200">
              <h3 className="text-sm font-bold text-slate-900">公司简介</h3>
              <div className="p-4 bg-slate-50 rounded-lg border border-slate-100 text-sm text-slate-700 leading-relaxed">
                {panelMode.data.description}
              </div>
            </div>
          )}

          {/* 经营范围 */}
          {panelMode.data.businessScope && (
            <div className="space-y-4 pt-4 border-t border-slate-200">
              <h3 className="text-sm font-bold text-slate-900">经营范围</h3>
              <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {panelMode.data.businessScope}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===== TRADEMARK PANEL ===== */}
      {panelMode.type === "trademark" && (
        <div className="flex-1 overflow-hidden flex flex-col animate-in fade-in slide-in-from-right-4 duration-300">
          {/* Category Tabs - Horizontal Scrollable (Top) */}
          {/* {panelMode.data.categories.length > 1 && (
            <div className="relative border-b border-slate-100 bg-slate-50/50">
              {canScrollLeft && (
                <button
                  onClick={() => scrollCategories("left")}
                  className="absolute left-0 top-0 bottom-0 z-10 px-1.5 bg-gradient-to-r from-slate-50/50 to-transparent hover:from-slate-100 transition-colors flex items-center"
                >
                  <div className="w-5 h-5 rounded-full bg-white/80 shadow-sm border border-slate-200 flex items-center justify-center hover:bg-white">
                    <ChevronLeft className="w-3.5 h-3.5 text-slate-500" />
                  </div>
                </button>
              )}

              <div
                ref={categoryScrollRef}
                className="overflow-x-auto scrollbar-hide flex gap-1.5 px-3 py-2"
                style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
              >
                {panelMode.data.categories.map((cat) => (
                  <button
                    key={cat.code}
                    data-category-code={cat.code}
                    onClick={() => handleSelectCategory(cat.code)}
                    className={cn(
                      "flex-shrink-0 px-2.5 py-1 rounded-md text-xs font-normal transition-all duration-200 whitespace-nowrap",
                      selectedCatCode === cat.code
                        ? "bg-blue-100 text-blue-700 border border-blue-200"
                        : "bg-white/60 text-slate-500 hover:bg-white hover:text-slate-700 border border-slate-200/50",
                    )}
                  >
                    {cat.code} 类
                  </button>
                ))}
              </div>

              {canScrollRight && (
                <button
                  onClick={() => scrollCategories("right")}
                  className="absolute right-0 top-0 bottom-0 z-10 px-1.5 bg-gradient-to-l from-slate-50/50 to-transparent hover:from-slate-100 transition-colors flex items-center"
                >
                  <div className="w-5 h-5 rounded-full bg-white/80 shadow-sm border border-slate-200 flex items-center justify-center hover:bg-white">
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                  </div>
                </button>
              )}
            </div>
          )} */}

          {/* TM Header */}
          <div className="p-5 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 bg-slate-100 rounded-lg flex items-center justify-center text-xs font-bold text-slate-400 flex-shrink-0">
                <img
                  src={`${import.meta.env.VITE_APP_API_HOST}/ipdoc${panelMode.data?.imgFilePath}`}
                  // alt="商标图样"
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.style.display = "none";
                    // 创建并显示"暂无"文字
                    const parent = e.currentTarget.parentElement;
                    if (parent && !parent.querySelector('.trademark-fallback-text')) {
                      const textSpan = document.createElement("span");
                      textSpan.className = "text-lg font-bold text-slate-600 trademark-fallback-text";
                      textSpan.textContent = "暂无";
                      parent.appendChild(textSpan);
                    }
                  }}
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-bold text-lg text-slate-900 truncate">
                  {panelMode.data?.tmName || panelMode.data?.name}
                </div>
                <div className="text-xs text-slate-500 font-mono flex items-center gap-1 mt-0.5">
                  <Hash className="w-3 h-3" />
                  商标号: {panelMode.data?.regNumber || panelMode.data?.number}
                </div>
              </div>
            </div>
          </div>

          {/* Category Detail - Full Width */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {(() => {
              // const cat = panelMode.data.categories.find(
              //   (c) => c.code === selectedCatCode,
              // );
              // if (!cat)
              //   return (
              //     <div className="flex flex-col items-center justify-center h-full text-center space-y-3">
              //       <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center">
              //         <FileText className="w-8 h-8 text-slate-400" />
              //       </div>
              //       <div className="text-slate-400 text-sm">
              //         请选择类别查看详情
              //       </div>
              //     </div>
              //   );

              const categoriesList = panelMode.data?.trademarkCategories || [];

              // Parse goods if it contains similar group codes
              const goodsList = panelMode.data?.tmGroup
                ? panelMode.data?.tmGroup?.split(";").filter(Boolean)
                : [];

              return (
                <div className="space-y-5 animate-in fade-in duration-200">
                  <div>
                    <div className="text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                      基本信息
                    </div>
                    <div className="grid grid-cols-1 gap-2 text-sm">
                      {panelMode.data.status && (
                        <div className="flex items-center gap-2 text-slate-600">
                          <div className="w-4 h-4 flex items-center justify-center">
                            {panelMode.data.status === "已注册" && (
                              <Check className="w-4 h-4 text-green-600" />
                            )}
                            {panelMode.data.status === "申请中" && (
                              <Clock className="w-4 h-4 text-yellow-600" />
                            )}
                            {panelMode.data.status === "驳回" && (
                              <X className="w-4 h-4 text-red-600" />
                            )}
                            {panelMode.data.status === "已无效" && (
                              <X className="w-4 h-4 text-slate-400" />
                            )}
                          </div>
                          <span className="text-slate-500">申请状态:</span>
                          <span
                            className={cn(
                              "px-2 py-0.5 rounded-full text-xs font-medium",
                              panelMode.data.status === "已注册"
                                ? "bg-green-100 text-green-700"
                                : panelMode.data.status === "申请中"
                                  ? "bg-yellow-100 text-yellow-700"
                                  : panelMode.data.status === "驳回"
                                    ? "bg-red-100 text-red-700"
                                    : "bg-slate-100 text-slate-600",
                            )}
                          >
                            {panelMode.data.status}
                          </span>
                        </div>
                      )}

                      <div className="flex items-center gap-2 text-slate-600">
                        <Tag className="w-4 h-4 text-slate-400" />
                        <span className="text-slate-500">商标类别:</span>
                        <span className="font-medium text-slate-900">
                          {panelMode.data.goodClasses}
                        </span>
                      </div>
                      {panelMode.data.applicationDate && (
                        <div className="flex items-center gap-2 text-slate-600">
                          <Calendar className="w-4 h-4 text-slate-400" />
                          <span className="text-slate-500">申请日:</span>
                          <span className="font-medium text-slate-900">
                            {panelMode.data.applicationDate}
                          </span>
                        </div>
                      )}
                      {panelMode.data.announcementDate && (
                        <div className="flex items-center gap-2 text-slate-600">
                          <Calendar className="w-4 h-4 text-slate-400" />
                          <span className="text-slate-500">初审公告日:</span>
                          <span className="font-medium text-slate-900">
                            {panelMode.data.announcementDate}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* 类似群组 */}
                  {goodsList.length > 0 && (
                    <div>
                      <div className="text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                        类似群组
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        {goodsList.map((item: any, index: number) => {
                          return (
                            <div
                              key={index}
                              className="inline-flex px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded text-xs font-medium"
                            >
                              {item}
                            </div>
                          );
                        })}
                      </div>
                      {/* <div className="inline-flex px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium flex-wrap">
                        {panelMode.data.tmGroup}
                      </div> */}
                    </div>
                  )}

                  {/* 指定商品/服务 */}
                  {categoriesList.length > 0 && (
                    <div>
                      <div className="text-xs font-semibold text-slate-600 uppercase tracking-wider mb-3">
                        指定商品/服务
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        {categoriesList.map((item: any, index: number) => {
                          return (
                            <div
                              key={index}
                              className="text-sm text-slate-700 leading-relaxed pb-1"
                            >
                              <div>
                                <span className="inline-flex px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                                  {item.tmGroup}
                                </span>
                                <span className="pl-2"> {item.name}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* 申请人 */}
                  {(panelMode.data.applicantEnName ||
                    panelMode.data.applicantName) && (
                    <div>
                      <div className="text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2 flex items-center gap-2">
                        <User className="w-3 h-3" />
                        申请人
                      </div>
                      <div className="text-sm text-slate-900 font-medium">
                        {panelMode.data.applicantName}
                      </div>
                      {panelMode.data.applicantEnName === undefined ? (
                        <div className="text-xs text-slate-400 mt-1">
                          (未检索到申请人英文名称)
                        </div>
                      ) : (
                        <div className="text-xs text-slate-400 mt-1">
                          {panelMode.data.applicantEnName}
                        </div>
                      )}
                    </div>
                  )}

                  {/* 申请人地址 */}
                  {panelMode.data.applicantAddress && (
                    <div>
                      <div className="text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2 flex items-center gap-2">
                        <MapPin className="w-3 h-3" />
                        申请人地址
                      </div>
                      <div className="text-sm text-slate-700">
                        {panelMode.data.applicantAddress}
                      </div>
                      {panelMode.data.applicantEnAddress === undefined ? (
                        <div className="text-xs text-slate-400 mt-1">
                          (未检索到申请人英文地址)
                        </div>
                      ) : (
                        <div className="text-xs text-slate-400 mt-1">
                          {panelMode.data.applicantEnAddress}
                        </div>
                      )}
                    </div>
                  )}

                  {/* 代理机构 */}
                  {panelMode.data.agent && (
                    <div>
                      <div className="text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2 flex items-center gap-2">
                        <Building2 className="w-3 h-3" />
                        代理机构
                      </div>
                      <div className="text-sm text-slate-700">
                        {panelMode.data.agent}
                      </div>
                    </div>
                  )}

                  {/* 异议到期日 */}
                  {panelMode.data.oppositionDeadline && (
                    <div>
                      <div className="text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2 flex items-center gap-2">
                        <Calendar className="w-3 h-3" />
                        异议到期日
                      </div>
                      <div className="text-sm text-slate-700">
                        {panelMode.data.oppositionDeadline}
                      </div>
                    </div>
                  )}

                  {/* 商标公告 */}
                  {panelMode.data.announcement && (
                    <div>
                      <div className="text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                        商标公告
                      </div>
                      <div className="bg-slate-50 rounded-lg p-4 flex items-center justify-between">
                        <div className="text-sm text-slate-700">
                          {panelMode.data.announcement}
                        </div>
                        {/* <button className="text-blue-600 text-xs hover:text-blue-700 transition-colors flex items-center gap-1.5">
                          <Eye className="w-3.5 h-3.5" />
                          查看
                        </button> */}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* ===== SEARCH/LOG PANEL ===== */}
      {panelMode.type === "search" && showSearchLogs && (
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Status Header */}
          <div className="p-5 border-b border-slate-100 bg-white">
            <div className="space-y-3">
              <div className="flex justify-between text-xs font-medium text-slate-500">
                <span>检索任务进度</span>
                <span className="text-slate-900">{Math.round(progress)}%</span>
              </div>
              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-600 transition-all duration-500 ease-out shadow-[0_0_10px_rgba(37,99,235,0.3)]"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {activeDataSource && (
              <div className="mt-4 flex items-center gap-3 p-3 bg-blue-50/50 rounded-lg border border-blue-100/50">
                <div className="relative">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-ping absolute inset-0" />
                  <div className="w-2 h-2 bg-blue-500 rounded-full relative" />
                </div>
                <div className="text-xs">
                  <div className="text-blue-600 font-medium mb-0.5">
                    正在连接数据源
                  </div>
                  <div className="font-semibold text-slate-900 flex items-center gap-1">
                    <Database className="w-3 h-3" />
                    {activeDataSource}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Logs Stream */}
          <div
            className="flex-1 overflow-y-auto p-4 space-y-4"
            ref={scrollRef}
          >
            {globalLogs.length === 0 && (
              <div className="text-center py-10 text-slate-400 text-xs">
                等待任务启动...
              </div>
            )}

            {globalLogs.map((log) => (
              <div
                key={log.id}
                className="animate-in fade-in slide-in-from-bottom-2 duration-300"
              >
                <div className="bg-white p-3 rounded-lg border border-slate-100 shadow-sm space-y-2 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                      <Globe className="w-3 h-3" />
                      {log.source}
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {log.timestamp}
                    </span>
                  </div>

                  <div
                    className="text-xs font-medium text-slate-900 line-clamp-1"
                    title={log.title}
                  >
                    {log.title}
                  </div>

                  <div className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                    {log.content}
                  </div>
                  <div className="flex items-center mr-1 text-xs text-slate-500 leading-relaxed line-clamp-2">
                    {log.status == "已完成" && (
                      <span className="mr-1 ml-2 w-2 h-2 bg-blue-500 rounded-full"></span>
                    )}
                    {log.status}
                    {log.status !== "已完成" && (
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
                    )}
                  </div>

                  {/* <a 
                    href={log.url} 
                    target="_blank" 
                    rel="noreferrer"
                    className="flex items-center gap-1 text-[10px] text-slate-400 hover:text-blue-600 transition-colors w-fit"
                  >
                    <ExternalLink className="w-3 h-3" />
                    查看来源链接
                  </a> */}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
