import React, {
  useCallback,
  useState,
  useRef,
  useEffect,
  Fragment,
} from "react";
import {
  Search,
  Plus,
  User,
  Building2,
  Info,
  Eye,
  Check,
  Clock,
  X,
  ChevronDown,
  Settings,
  Database,
  Globe,
  FileText as FileTextIcon,
} from "lucide-react";
import {
  useCaseStore,
  TrademarkItem,
  RespondentInfo,
} from "../store/useCaseStore";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/Card";
import { cn } from "./ui/Button";
import { Dialog, Transition } from "@headlessui/react";
import urlRequest from "../services/ipsConfig";
import { message, Upload, Modal } from "antd";
import { ipsToken } from "../services/ipsConfig";

// 商标类别列表（1-45类）
const TRADEMARK_CATEGORIES = Array.from({ length: 45 }, (_, i) => ({
  code: String(i + 1).padStart(2, "0"),
  label: `第${i + 1}类`,
}));

export const BasicInfoCard = () => {
  const {
    updateBasicInfo,
    basicInfo,
    currentCaseId,
    addRespondentTrademark,
    removeRespondentTrademark,
    addOpponentTrademark,
    removeOpponentTrademark,
    saveOpponentName,
    saveOpponentEnName,
    setPanelMode,
    startSearch,
    configuredSearchTasks,
    setConfiguredSearchTasks,
    availableSearchTasks,
    workflowStep,
  } = useCaseStore();

  // Local state for inputs
  const [tmNumber, setTmNumber] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [availableCategories, setAvailableCategories] = useState<string[]>([]); // 支持的类别列表
  const [serchTmDataList, setSerchTmDataList] = useState([]);
  const [serchCitedTmDataList, setSerchCitedTmDataList] = useState([]); //搜索的引证商标列表

  // 防抖计时器引用
  const opponentSearchTimerRef = useRef<NodeJS.Timeout | null>(null);
  // 异议人英文名称节流计时器引用
  const opponentEnNameThrottleRef = useRef<NodeJS.Timeout | null>(null);
  // 下拉框引用
  const opponentDropdownRef = useRef<HTMLDivElement>(null);

  // 异议人名称相关状态
  const [applicantNames, setApplicantNames] = useState<string[]>([]);
  const [hasApplicantName, setHasApplicantName] = useState(false); // 是否有 applicantName

  // delete dialog
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  // UI state
  const [showRespondentResults, setShowRespondentResults] = useState(false);
  const [showOpponentResults, setShowOpponentResults] = useState(false);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const categoryDropdownRef = useRef<HTMLDivElement>(null);
  const [isSearching, setIsSearching] = useState(false);

  // 初始化搜索任务列表
  // useEffect(() => {
  //   // 如果搜索任务列表为空，则初始化
  //   initializeSearchTasks();
  // }, [availableSearchTasks.length, initializeSearchTasks]);
  const [searchResult, setSearchResult] = useState<{
    found: boolean;
    name?: string;
    data?: Partial<TrademarkItem>;
  } | null>(null);

  // Local state for cited trademarks
  const [citedTmNumber, setCitedTmNumber] = useState("");
  const [citedSelectedCategory, setCitedSelectedCategory] =
    useState<string>("");
  const [citedAvailableCategories, setCitedAvailableCategories] = useState<
    string[]
  >([]);
  const [citedIsSearching, setCitedIsSearching] = useState(false);
  const [citedSearchResult, setCitedSearchResult] = useState<{
    found: boolean;
    name?: string;
    data?: Partial<TrademarkItem>;
  } | null>(null);
  const [showCitedCategoryDropdown, setShowCitedCategoryDropdown] =
    useState(false);
  const citedCategoryDropdownRef = useRef<HTMLDivElement>(null);

  const [showSearchConfigModal, setShowSearchConfigModal] = useState(false);

  // 处理被异议人名称输入
  const handleRespondentSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    updateBasicInfo({
      beOpponentName: val,
    });

    // 不再显示下拉框结果
    setShowRespondentResults(false);
  };

  // Generate complete company info
  const generateCompanyInfo = (
    name: string,
    isOpponent: boolean = false,
  ): RespondentInfo => {
    const isCompany = name.length > 4;
    if (!isCompany) {
      return {
        name,
        type: "自然人",
        source: "system",
      };
    }

    return {
      name,
      type: "公司",
      source: "system",
    } as RespondentInfo;
  };

  const selectRespondent = (name: string) => {
    const info = generateCompanyInfo(name, false);
    updateBasicInfo({ respondent: info });
    updateBasicInfo({
      beOpponentName: name,
    });
    setShowRespondentResults(false);
    // Open right panel with respondent info
    setPanelMode({ type: "respondent", data: info });
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // 处理异议人下拉框
      if (
        showOpponentResults &&
        opponentDropdownRef.current &&
        !opponentDropdownRef.current.contains(event.target as Node)
      ) {
        // 使用setTimeout确保点击事件先完成
        setTimeout(() => {
          setShowOpponentResults(false);
        }, 0);
      }

      // 处理分类下拉框
      if (
        showCategoryDropdown &&
        categoryDropdownRef.current &&
        !categoryDropdownRef.current.contains(event.target as Node)
      ) {
        setTimeout(() => {
          setShowCategoryDropdown(false);
        }, 0);
      }

      // 处理引用分类下拉框
      if (
        showCitedCategoryDropdown &&
        citedCategoryDropdownRef.current &&
        !citedCategoryDropdownRef.current.contains(event.target as Node)
      ) {
        setTimeout(() => {
          setShowCitedCategoryDropdown(false);
        }, 0);
      }
    };

    document.addEventListener("click", handleClickOutside, true);
    return () =>
      document.removeEventListener("click", handleClickOutside, true);
  }, [showOpponentResults, showCategoryDropdown, showCitedCategoryDropdown]);

  // 组件卸载时清理防抖计时器
  useEffect(() => {
    return () => {
      if (opponentSearchTimerRef.current) {
        clearTimeout(opponentSearchTimerRef.current);
      }
    };
  }, []);

  // 异议人搜索处理（带防抖）
  const handleOpponentSearch = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      console.log(val, "输入内容");

      updateBasicInfo({ opponentName: val });

      // 清除之前的计时器
      if (opponentSearchTimerRef.current) {
        clearTimeout(opponentSearchTimerRef.current);
      }

      // 如果输入长度大于0，则设置防抖计时器
      if (val.length >= 0) {
        opponentSearchTimerRef.current = setTimeout(() => {
          fetchApplicantNames(val);
          setShowOpponentResults(true);
        }, 500); // 500ms 防抖延迟
      } else {
        setShowOpponentResults(false);
      }
    },
    [],
  );

  // 点击输入框时显示下拉框
  const handleOpponentInputClick = useCallback(() => {
    setShowOpponentResults(true);
  }, []);

  // 点击下拉选项时隐藏下拉框
  // const handleSelectOpponent = useCallback((name: string) => {
  //   selectOpponent(name);
  // }, []);

  const selectOpponent = (name: string) => {
    // const info = generateCompanyInfo(name, true);
    // updateBasicInfo({ opponent: info, opponentName: name });
    updateBasicInfo({ opponentName: name });
    setShowOpponentResults(false);
    saveOpponentName(name);

    // Open right panel with opponent info
    // setPanelMode({ type: "respondent", data: info });
  };

  const selectCategory = (code: string) => {
    setSelectedCategory(code);
    setShowCategoryDropdown(false);
  };

  // Mock function to get available categories for a trademark
  const getAvailableCategories = (): string[] => {
    // 默认支持所有类别
    return TRADEMARK_CATEGORIES.map((cat) => cat.code);
  };

  // Search Trademark
  const handleSearchTrademark = async () => {
    if (!tmNumber) return;

    setIsSearching(true);
    setSearchResult(null);
    setSelectedCategory("");

    try {
      // 使用 queryTmList 接口获取真实数据
      const response = await urlRequest.queryTmList({
        regNumber: tmNumber,
        trans:200
      });

      // 处理接口返回的数据
      console.log("查询商标接口返回数据:", response);
      if (response && response.data && response.data.length > 0) {
        const tmData = response.data || [];
        console.log("商标数据:", tmData);
        setSerchTmDataList(tmData);

        // 从真实数据中提取支持的类别
        let categories = [];
        // if (tmData.goodClasses) {
        //   // 处理goodClasses字符串，假设是逗号分隔的类别
        //   categories = tmData.goodClasses.split(",").map((c: string) => {
        //     const trimmed = c.trim();
        //     // 确保类别代码是两位数格式
        //     return trimmed.length === 1 ? `0${trimmed}` : trimmed;
        //   });
        //   console.log("从goodClasses解析出的类别:", categories);
        // }
        //确保类别代码是两位数格式
        categories = tmData.map((tm: any) => {
          return tm.goodClasses.length === 1
            ? `0${tm.goodClasses}`
            : tm.goodClasses;
        });

        // 如果没有获取到类别，使用默认类别
        if (categories.length === 0) {
          categories = TRADEMARK_CATEGORIES.map((cat) => cat.code);
          console.log("使用默认类别:", categories);
        }
        setAvailableCategories(categories);

        // 如果只有一个类别，自动选择它
        if (categories.length === 1) {
          setSelectedCategory(categories[0]);
          console.log("自动选择类别:", categories[0]);
        }

        // 构建类别数据
        // const categoryData = categories.map(code => {
        //   // 确保类别代码是两位数格式
        //   const formattedCode = code.length === 1 ? `0${code}` : code;
        //   return {
        //     code: formattedCode,
        //     status: "受理中",
        //     goods: `第${formattedCode}类商品/服务`
        //   };
        // });
        if (tmData.length) {
          setSearchResult({
            found: true,
            name: tmData[0].tmName || "未知商标名称",
            data: {},
          });
        }
        // setSearchResult({
        //   found: true,
        //   name: tmData.tmName || "未知商标名称",
        //   data: {
        //     name: tmData.tmName || "未知商标名称",
        //     status: tmData.status || "未知状态",
        //     // applicant: tmData.applicant || "未知申请人",
        //     applicantNameEn: tmData.applicantEnName || "未知申请人",
        //     applicantName: tmData.applicantName || "未知申请人",
        //     applicantAddress: tmData.applicantAddress || "未知地址",
        //     applicantAddressEn: tmData.applicantEnAddress,
        //     applicationDate: tmData.appDate,
        //     announcementDate: tmData.announcementDate,
        //     agent: tmData.agent,
        //     announcement: tmData.announcement,
        //     // categories: categoryData
        //   },
        // });
      } else {
        // 没有找到商标
        setSearchResult({
          found: false,
        });
        // 设置默认类别
        const categories = getAvailableCategories();
        setAvailableCategories(categories);
        if (categories.length === 1) {
          setSelectedCategory(categories[0]);
        }
      }
    } catch (error) {
      console.error("查询商标信息失败:", error);
      // 查询失败时，显示未找到
      setSearchResult({
        found: false,
      });
      // 设置默认类别
      const categories = getAvailableCategories();
      setAvailableCategories(categories);
      if (categories.length === 1) {
        setSelectedCategory(categories[0]);
      }
    } finally {
      setIsSearching(false);
    }
  };

  // 获取异议人名称列表
  const fetchApplicantNames = async (val: string) => {
    try {
      const params = {
        keywords: val,
        page: 1,
        pageSize: 30,
        searchAll: 200,
      };
      const response = await urlRequest.queryApplication(params);
      if (response && response.data) {
        const names = response.data
          .map((item: any) => item.applicantName)
          .filter((name: string) => name);
        setApplicantNames(names);
        console.log("获取到的异议人名称列表:", names);
      }
    } catch (error) {
      console.error("获取异议人名称列表失败:", error);
    }
  };

  // Mock Add Trademark
  const handleAddTrademark = async () => {
    if (!tmNumber) return;
    // Check if already has a trademark
    if (basicInfo.respondentTrademarks.length > 0) {
      message.warning("只能添加一个被异议商标");
      return;
    }

    // If no category selected, auto-search and prompt
    if (!selectedCategory) {
      // Auto-search if not searched yet
      if (!searchResult) {
        await handleSearchTrademark();
      }

      // Get available categories
      const categories =
        availableCategories.length > 0
          ? availableCategories
          : getAvailableCategories();
      setAvailableCategories(categories);

      // If only one category, auto-select it
      if (categories.length === 1) {
        setSelectedCategory(categories[0]);
        // Continue to add after auto-selecting
        setTimeout(() => {
          handleAddTrademark();
        }, 100);
        return;
      }

      // Prompt user to select category
      message.warning("请选择商标类别");
      setShowCategoryDropdown(true);
      return;
    }

    //通过goodClasses查询tmData
    // 如果selectedCategory以0开头，去掉0
    const number = selectedCategory.startsWith("0")
      ? selectedCategory.slice(1)
      : selectedCategory;
    const tmindex = serchTmDataList.findIndex(
      (item: any) => item.goodClasses == number,
    );
    const tmData: TrademarkItem = serchTmDataList[tmindex] || {};
    console.log(tmData, "tmData");
    // Use trademark name from search result or default
    const trademarkName = searchResult?.found
      ? searchResult.name!
      : "待查询商标名称";

    // Parse category with detailed goods from search result or default
    const code = selectedCategory;

    // Try to get category data from search result
    let categoryData = null;
    if (searchResult?.found && searchResult.data?.categories) {
      // Find the category that matches the selected one
      categoryData = searchResult.data.categories.find(
        (cat: any) => cat.code === code,
      );
    }

    const newTm: TrademarkItem = {
      name: trademarkName,
      number: tmNumber,
      applicant: tmData.applicantName,
      applicantAddress: tmData.applicantAddress,
      applicantNameEn: tmData.applicantNameEn,
      applicantAddressEn: tmData.applicantAddressEn,
      applicationDate: tmData.applicationDate,
      agent: tmData.agent,
      announcement: tmData.announcement,
      goodClasses: code,
      // categories: catList,
    };
    updateBasicInfo({
      beOpponentName: tmData.applicantName || "",
    });
    addRespondentTrademark(newTm);

    // Auto-fill respondent info if not set and trademark has applicant
    if (
      !basicInfo.respondent &&
      tmData.applicantName &&
      tmData.applicantName !== "未知申请人"
    ) {
      const respondentInfo = generateCompanyInfo(tmData.applicantName, false);
      updateBasicInfo({ respondent: respondentInfo });
    }

    setTmNumber("");
    setSelectedCategory("");
    setAvailableCategories([]);
    setSearchResult(null);
  };

  // Search Cited Trademark
  const handleSearchCitedTrademark = async () => {
    if (!citedTmNumber) return;

    setCitedIsSearching(true);
    // setCitedSearchResult(null);

    try {
      // 使用 queryTmList 接口获取真实数据
      //如果citedSelectedCategory以0开头，去掉0
      const goods = citedSelectedCategory.startsWith("0")
        ? citedSelectedCategory.slice(1)
        : citedSelectedCategory;
      const response = await urlRequest.queryTmList({
        keyword: citedTmNumber,
        goodClasses: goods,
      });

      // 处理接口返回的数据
      console.log("查询引用商标接口返回数据:", response);
      if (response && response.data && response.data.length > 0) {
        const tmData = response.data;
        setSerchCitedTmDataList(tmData);
        console.log("引用商标数据:", tmData);
        // 设置商标信息
        setCitedSearchResult({
          found: true,
          name: tmData[0].tmName || "未知商标",
        });
      } else {
        setCitedSearchResult({ found: false });
        setSerchCitedTmDataList([]);
      }
    } catch (error) {
      console.error("查询引用商标失败:", error);
      setCitedSearchResult({ found: false });
    } finally {
      setCitedIsSearching(false);
    }
  };

  // 处理从搜索结果列表中将商标添加到引证商标
  const handleAddToCitedTrademark = (item: any) => {
    // 重复的商标不添加
    if (
      basicInfo.opponentTrademarks.some(
        (tm) =>
          tm.goodClasses === item.goodClasses && tm.number === item.regNumber,
      )
    )
      return;
    // 提取商标数据
    const newCitedTm: TrademarkItem = {
      number: item.regNumber,
      name: item.tmName,
      applicant: item.applicantName || "未知申请人",
      applicantAddress: item.applicantAddress || "未知地址",
      applicationDate: item.appDate,
      announcementDate: item.announcementDate,
      agent: item.agent,
      announcement: item.announcement,
      goodClasses: item.goodClasses,
    };

    // 添加到引证商标列表
    addOpponentTrademark(newCitedTm);
  };

  // Add Cited Trademark
  const handleAddAllCitedTrademark = async () => {
    // 检查是否有搜索结果
    if (!citedSearchResult || !citedSearchResult.found) {
      const newTm = {
        regNumber: citedTmNumber,
        goodClasses: citedSelectedCategory || "未知类别",
        tmName: "待查询商标名称",
      };
      handleAddToCitedTrademark(newTm);
      return;
    }

    // 过滤掉已经添加的商标
    const newTrademarks = serchCitedTmDataList.filter(
      (item) =>
        !basicInfo.citedTrademarks.some(
          (tm) =>
            tm.number === item.regNumber && tm.goodClasses === item.goodClasses,
        ),
    );

    if (newTrademarks.length === 0) {
      message.warning("所有搜索结果中的商标都已添加到引证商标列表");
      return;
    }

    // 批量添加商标
    newTrademarks.forEach((item) => {
      handleAddToCitedTrademark(item);
    });
  };

  const handleViewTrademark = async (tm: TrademarkItem) => {
    const response = await urlRequest.queryTmList({
      regNumber: tm.number || tm.regNumber,
      goodClasses: tm.goodClasses,
      trans:200
    });
    if (response.data && response.data.length > 0 && response.success) {
      const tmData = response.data[0];
      setPanelMode({
        type: "trademark",
        data: tmData,
      });
    } else {
      setPanelMode({
        type: "trademark",
        data: tm,
      });
    }
  };

  const handleStart = () => {
    setPanelMode({ type: "search" });
    startSearch();
    setTimeout(() => {
      scrollToSection("search-tasks");
    }, 100);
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

  const toggleSearchTask = (taskId: string) => {
    if (configuredSearchTasks.includes(taskId)) {
      setConfiguredSearchTasks(
        configuredSearchTasks.filter((id) => id !== taskId),
      );
    } else {
      setConfiguredSearchTasks([...configuredSearchTasks, taskId]);
    }
  };

  const getTaskIcon = (source: string) => {
    if (!source) {
      return <Database className="w-4 h-4" />;
    }
    if (source.includes("企查查")) return <Database className="w-4 h-4" />;
    if (source.includes("商标公开数据") || source.includes("最新知产数据"))
      return <FileTextIcon className="w-4 h-4" />;
    if (source.includes("百度")) return <Search className="w-4 h-4" />;
    if (source.includes("商标局") || source.includes("商评委"))
      return <Globe className="w-4 h-4" />;
    return <Database className="w-4 h-4" />;
  };

  return (
    <Card className="shadow-sm border-slate-200 w-full max-w-4xl mx-auto">
      <CardHeader className="pb-4 border-b border-slate-100">
        <CardTitle className="text-base font-bold text-slate-900">
          基础信息
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-8 pt-6">
        {/* 1. Trademark Info */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs">
                1
              </span>
              被异议商标信息
            </h4>
          </div>

          {/* Add Form */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-3">
            <div className="grid grid-cols-[1fr_1fr_auto] gap-3 items-end">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-500">
                  被异议商标号 <span className="text-red-500">*</span>
                </label>
                <Input
                  placeholder="输入商标号"
                  value={tmNumber}
                  onChange={(e) => setTmNumber(e.target.value)}
                  className="bg-white"
                />
              </div>
              <div
                className="space-y-1 relative"
                ref={categoryDropdownRef}
              >
                <label className="text-xs font-medium text-slate-500">
                  商标类别 <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      // If no available categories yet, get them first
                      if (availableCategories.length === 0 && tmNumber) {
                        const categories = getAvailableCategories();
                        setAvailableCategories(categories);
                      }
                      setShowCategoryDropdown(!showCategoryDropdown);
                    }}
                    className={cn(
                      "w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-left flex items-center justify-between hover:border-slate-300 transition-colors",
                      selectedCategory ? "text-slate-900" : "text-slate-400",
                    )}
                  >
                    <span>
                      {selectedCategory ? selectedCategory : "请选择商标类别"}
                    </span>
                    <ChevronDown
                      className={cn(
                        "w-4 h-4 text-slate-400 transition-transform",
                        showCategoryDropdown && "rotate-180",
                      )}
                    />
                  </button>

                  {/* Dropdown */}
                  {showCategoryDropdown && (
                    <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-64 overflow-y-auto">
                      <div className="p-2 text-xs text-slate-400 bg-slate-50 border-b border-slate-100 sticky top-0">
                        商标类别（单选）
                      </div>
                      <div className="p-2 grid grid-cols-5 gap-1">
                        {TRADEMARK_CATEGORIES.map((cat) => {
                          const isSelected = selectedCategory === cat.code;
                          const isAvailable =
                            availableCategories.length === 0 ||
                            availableCategories.includes(cat.code);
                          return (
                            <button
                              key={cat.code}
                              type="button"
                              onClick={() => {
                                if (isAvailable) {
                                  selectCategory(cat.code);
                                }
                              }}
                              disabled={!isAvailable}
                              className={cn(
                                "px-2 py-1.5 text-xs rounded transition-colors text-center",
                                !isAvailable && "opacity-40 cursor-not-allowed",
                                isSelected
                                  ? "bg-blue-100 text-blue-700 border border-blue-300 font-medium"
                                  : isAvailable
                                    ? "bg-slate-50 text-slate-600 hover:bg-slate-100 border border-transparent"
                                    : "bg-slate-50 text-slate-400 border border-transparent",
                              )}
                            >
                              {cat.code}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={handleSearchTrademark}
                  disabled={!tmNumber || isSearching}
                  variant="outline"
                  className="px-3"
                >
                  <Search
                    className={cn("w-4 h-4", isSearching && "animate-spin")}
                  />
                </Button>
                <Button
                  onClick={handleAddTrademark}
                  disabled={
                    !tmNumber || basicInfo.respondentTrademarks.length > 0
                  }
                  className="bg-blue-600 text-white hover:bg-blue-700"
                  title={
                    basicInfo.respondentTrademarks.length > 0
                      ? "只能添加一个被异议商标"
                      : ""
                  }
                >
                  <Plus className="w-4 h-4 mr-1" /> 添加
                </Button>
              </div>
            </div>

            {/* Search Result */}
            {searchResult && (
              <div
                className={cn(
                  "p-3 rounded-lg border text-sm animate-in fade-in slide-in-from-top-2",
                  searchResult.found
                    ? "bg-blue-50 border-blue-200 text-blue-900"
                    : "bg-amber-50 border-amber-200 text-amber-900",
                )}
              >
                {searchResult.found ? (
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-blue-600 flex-shrink-0" />
                    <span>
                      已找到商标:{" "}
                      <span className="font-semibold">{searchResult.name}</span>
                    </span>
                  </div>
                ) : (
                  <div className="flex items-start gap-2">
                    <Info className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                    <span>
                      当前未在公开数据库中找到相关商标，您可以先添加，我们将实时查询第三方平台的信息。
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Grid List */}
          {basicInfo.respondentTrademarks.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {basicInfo.respondentTrademarks.map((tm, index) => (
                <div
                  key={index}
                  className="p-3 rounded-lg border transition-all hover:shadow-md group relative overflow-hidden bg-white border-slate-200 hover:border-blue-200"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div
                      onClick={() => handleViewTrademark(tm)}
                      className="font-bold text-slate-900 truncate pr-2 flex items-center gap-1 cursor-pointer flex-1"
                    >
                      {tm.name || '待查询商标名称'}
                      <Eye className="w-3 h-3 text-slate-300 group-hover:text-blue-500 transition-colors" />
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        // setShowDeleteDialog(true);
                        Modal.confirm({
                          title: "删除确认",
                          content: "确定要删除这个商标吗？",
                          okText: "确定",
                          cancelText: "取消",
                          onOk() {
                            removeRespondentTrademark();
                            updateBasicInfo({
                              respondent: undefined,
                            });
                            updateBasicInfo({
                              beOpponentName: "",
                            });
                          },
                        });
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded transition-all"
                      title="删除"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="text-xs text-slate-500 font-mono mb-2 flex items-center justify-between">
                    <span>商标号: {tm.number}</span>
                    {tm.applicationDate && (
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {tm.applicationDate}
                      </span>
                    )}
                  </div>

                  {tm.goodClasses && (
                    <div className="flex flex-wrap gap-1">
                      <div
                        className={cn(
                          "text-[10px] px-1.5 py-0.5 rounded border flex items-center gap-0.5 bg-red-50 text-red-700 border-red-200",
                        )}
                      >
                        {tm.goodClasses === "未知类别"?tm.goodClasses:tm.goodClasses+"类"}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 2. Respondent Info */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs">
                2
              </span>
              被异议人信息
            </h4>
            {/* {basicInfo.respondent && (
              <button
                onClick={() =>
                  setPanelMode({
                    type: "respondent",
                    data: basicInfo.respondent!,
                  })
                }
                className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1 font-medium"
              >
                <Eye className="w-3 h-3" />
                查看详情
              </button>
            )} */}
          </div>

          <div className="relative">
            <label className="text-xs font-semibold text-slate-500 mb-1.5 block">
              被异议人名称 <span className="text-red-500">*</span>
              {basicInfo.respondent &&
                basicInfo.respondentTrademarks.length > 0 && (
                  <span className="ml-2 text-xs text-blue-600 font-normal">
                    (已根据商标申请人自动填充)
                  </span>
                )}
            </label>
            <div className="relative">
              <Input
                placeholder="请输入被异议人名称"
                value={basicInfo.beOpponentName}
                onChange={handleRespondentSearch}
                className={cn(
                  basicInfo.respondent &&
                    basicInfo.respondentTrademarks.length > 0 &&
                    "bg-blue-50/50",
                )}
              />
            </div>
            {!basicInfo.respondent && (
              <p className="text-xs text-slate-400 mt-1.5">
                添加商标后，将根据商标申请人信息自动填充
              </p>
            )}
          </div>
        </div>

        {/* 3. Opponent Info */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs">
                3
              </span>
              异议人信息
            </h4>
            {basicInfo.opponent && (
              <button
                onClick={() =>
                  setPanelMode({
                    type: "respondent",
                    data: basicInfo.opponent!,
                  })
                }
                className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1 font-medium"
              >
                <Eye className="w-3 h-3" />
                查看详情
              </button>
            )}
          </div>
          <div className="relative">
            <label className="text-xs font-semibold text-slate-500 mb-1.5 block">
              异议人名称 <span className="text-red-500">*</span>
            </label>
            <div
              className="relative"
              ref={opponentDropdownRef}
            >
              <Input
                placeholder="请输入异议人名称"
                value={basicInfo.opponentName}
                onChange={handleOpponentSearch}
                onClick={handleOpponentInputClick}
                className="pl-9"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            </div>

            {/* Search Dropdown */}
            {showOpponentResults && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg animate-in fade-in zoom-in-95 duration-100">
                <div className="p-2 text-xs text-slate-400 bg-slate-50">
                  搜索结果
                </div>
                <div className="max-h-[200px] overflow-y-auto">
                  {applicantNames.length > 0 ? (
                    applicantNames.map((name) => (
                      <div
                        key={name}
                        className="px-4 py-2.5 text-sm hover:bg-blue-50 cursor-pointer text-slate-700 flex items-center justify-between group"
                        onClick={() => {
                          console.log(name, "name");
                          selectOpponent(name);
                        }}
                      >
                        <span className="font-medium">{name}</span>
                        <span className="text-xs text-slate-400 group-hover:text-blue-500">
                          选择
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="px-4 py-2.5 text-sm text-slate-400">
                      暂无匹配结果
                    </div>
                  )}
                </div>
              </div>
            )}

            {!basicInfo.opponent && (
              <p className="text-xs text-slate-400 mt-1.5">
                请输入异议人名称进行搜索
              </p>
            )}
          </div>

          {/* 异议英文名称输入框 */}
          <div className="relative mt-4">
            <label className="text-xs font-semibold text-slate-500 mb-1.5 block">
              异议人英文名称
            </label>
            <Input
              placeholder="请输入异议英文名称"
              value={basicInfo.opponentEnName}
              onChange={(e) => {
                const value = e.target.value;
                updateBasicInfo({
                  ...basicInfo,
                  opponentEnName: value,
                });

                // 节流处理
                if (opponentEnNameThrottleRef.current) {
                  clearTimeout(opponentEnNameThrottleRef.current);
                }

                opponentEnNameThrottleRef.current = setTimeout(() => {
                  saveOpponentEnName(value);
                }, 500);
              }}
            />
          </div>
        </div>

        {/* 4. Cited Trademark Info */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs">
                4
              </span>
              引证商标信息
            </h4>
          </div>

          {/* Add Form */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-3">
            <div className="grid grid-cols-[1fr_1fr_auto] gap-3 items-end">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-500">
                  搜索引证商标 <span className="text-red-500">*</span>
                </label>
                <Input
                  placeholder="输入商标号、商标名称"
                  value={citedTmNumber}
                  onChange={(e) => setCitedTmNumber(e.target.value)}
                  className="bg-white"
                />
              </div>
              <div
                className="space-y-1 relative"
                ref={citedCategoryDropdownRef}
              >
                <label className="text-xs font-medium text-slate-500">
                  商标类别
                </label>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      if (
                        citedAvailableCategories.length === 0 &&
                        citedTmNumber
                      ) {
                        const categories = getAvailableCategories();
                        setCitedAvailableCategories(categories);
                      }
                      setShowCitedCategoryDropdown(!showCitedCategoryDropdown);
                    }}
                    className={cn(
                      "w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-left flex items-center justify-between hover:border-slate-300 transition-colors",
                      citedSelectedCategory
                        ? "text-slate-900"
                        : "text-slate-400",
                    )}
                  >
                    <span>
                      {citedSelectedCategory
                        ? citedSelectedCategory
                        : "请选择商标类别"}
                    </span>
                    <ChevronDown
                      className={cn(
                        "w-4 h-4 text-slate-400 transition-transform",
                        showCitedCategoryDropdown && "rotate-180",
                      )}
                    />
                  </button>

                  {/* Dropdown */}
                  {showCitedCategoryDropdown && (
                    <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-64 overflow-y-auto">
                      <div className="p-2 text-xs text-slate-400 bg-slate-50 border-b border-slate-100 sticky top-0">
                        商标类别（单选）
                      </div>
                      <div className="p-2 grid grid-cols-5 gap-1">
                        {TRADEMARK_CATEGORIES.map((cat) => {
                          const isSelected = citedSelectedCategory === cat.code;
                          return (
                            <button
                              key={cat.code}
                              type="button"
                              onClick={() => {
                                setCitedSelectedCategory(cat.code);
                                setShowCitedCategoryDropdown(false);
                              }}
                              className={cn(
                                "px-2 py-1.5 text-xs rounded transition-colors text-center",
                                isSelected
                                  ? "bg-blue-100 text-blue-700 border border-blue-300 font-medium"
                                  : "bg-slate-50 text-slate-600 hover:bg-slate-100 border border-transparent",
                              )}
                            >
                              {cat.code}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={handleSearchCitedTrademark}
                  disabled={!citedTmNumber || citedIsSearching}
                  variant="outline"
                  className="px-3"
                >
                  <Search
                    className={cn(
                      "w-4 h-4",
                      citedIsSearching && "animate-spin",
                    )}
                  />
                </Button>
                <Button
                  onClick={handleAddAllCitedTrademark}
                  disabled={!citedTmNumber}
                  className="bg-blue-600 text-white hover:bg-blue-700"
                >
                  <Plus className="w-4 h-4 mr-1" /> 全部添加
                </Button>
              </div>
            </div>

            {/* Search Result */}
            {citedSearchResult && (
              <div
                className={cn(
                  "p-3 rounded-lg border text-sm animate-in fade-in slide-in-from-top-2",
                  citedSearchResult.found
                    ? "bg-blue-50 border-blue-200 text-blue-900"
                    : "bg-amber-50 border-amber-200 text-amber-900",
                )}
              >
                {citedSearchResult.found ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left min-w-max">
                      <thead>
                        <tr className="border-b border-slate-100 text-xs text-slate-500">
                          <th className="pb-2 font-medium">商标号</th>
                          <th className="pb-2 font-medium">商标名称</th>
                          <th className="pb-2 font-medium">类别</th>
                          <th className="pb-2 font-medium">申请日</th>
                          <th className="pb-2 font-medium">操作</th>
                        </tr>
                      </thead>
                      <tbody className="text-xs text-slate-700">
                        {serchCitedTmDataList?.map((item: any, i: number) => (
                          <tr
                            key={i}
                            className="border-b border-slate-50 last:border-0"
                          >
                            <td className="py-2 font-mono">{item.regNumber}</td>
                            <td className="py-2">{item.tmName}</td>
                            <td className="py-2">{item.goodClasses}</td>
                            <td className="py-2">{item.appDate}</td>
                            <td className="py-2 gap-2 flex items-center">
                              <button
                                className="text-blue-600 hover:text-blue-800 hover:underline cursor-pointer"
                                onClick={() => handleViewTrademark(item)}
                              >
                                查看详情
                              </button>
                              {basicInfo.opponentTrademarks &&
                              basicInfo.opponentTrademarks.some(
                                (tm) =>
                                  tm.goodClasses === item.goodClasses &&
                                  tm.number === item.regNumber,
                              ) ? (
                                <span className="text-gray-400 cursor-not-allowed">
                                  已添加
                                </span>
                              ) : (
                                <button
                                  className="text-blue-600 hover:text-blue-800 hover:underline cursor-pointer"
                                  onClick={() =>
                                    handleAddToCitedTrademark(item)
                                  }
                                >
                                  添加到引证商标
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="flex items-start gap-2">
                    <Info className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                    <span>
                      当前未在公开数据库中找到相关商标，您可以先添加，我们将实时查询第三方平台的信息。
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Grid List */}
          {basicInfo.opponentTrademarks.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {basicInfo.opponentTrademarks.map((tm, index) => (
                <div
                  key={index}
                  className="p-3 rounded-lg border transition-all hover:shadow-md group relative overflow-hidden bg-white border-slate-200 hover:border-blue-200"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div
                      onClick={() => handleViewTrademark(tm)}
                      className="font-bold text-slate-900 truncate pr-2 flex items-center gap-1 cursor-pointer flex-1"
                    >
                      {tm.name || "待查询商标名称"}
                      <Eye className="w-3 h-3 text-slate-300 group-hover:text-blue-500 transition-colors" />
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        Modal.confirm({
                          title: "删除确认",
                          content: "确定要删除这个商标吗？",
                          okText: "确定",
                          cancelText: "取消",
                          onOk() {
                            removeOpponentTrademark(tm);
                          },
                        });
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded transition-all"
                      title="删除"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="text-xs text-slate-500 font-mono mb-2 flex items-center justify-between">
                    <span>商标号: {tm.number}</span>
                    {tm.applicationDate && (
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {tm.applicationDate}
                      </span>
                    )}
                  </div>

                  {tm.goodClasses && (
                    <div className="flex flex-wrap gap-1">
                      <div
                        className={cn(
                          "text-[10px] px-1.5 py-0.5 rounded border flex items-center gap-0.5 bg-red-50 text-red-700 border-red-200",
                        )}
                      >
                        {tm.goodClasses === "未知类别"?tm.goodClasses:tm.goodClasses+"类"}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
        <div>
          <label className="text-xs font-medium text-slate-500 block mb-2">
            引证商标文件上传（如证据材料、作品图样等）
          </label>
          <Upload
            name="attachFile"
            action={`${window.location.origin}/ai_write/proposal/createMaterial`}
            onChange={(info) => {
              if (info.file.status === "done") {
                message.success(`${info.file.name} 文件上传成功`);
              } else if (info.file.status === "error") {
                message.error(`${info.file.name} 文件上传失败`);
              }
            }}
            data={{
              requestId: currentCaseId,
              materialTypeId: 100,
              objType: 1,
              tokenID: ipsToken,
            }}
          >
            <Button>点击上传</Button>
          </Upload>
        </div>

        {/* Action */}
        <div className="pt-4">
          <div className="flex items-center gap-2">
            <Button
              onClick={() => setShowSearchConfigModal(true)}
              variant="outline"
              className="h-10 text-sm font-medium border-slate-200 bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Settings className="w-4 h-4 mr-2" />
              检索任务
            </Button>
            <Button
              onClick={handleStart}
              className="flex-1 h-10 text-sm font-medium shadow-sm bg-blue-600 hover:bg-blue-700"
              disabled={
                !basicInfo.respondentTrademarks?.length ||
                !basicInfo.beOpponentName ||
                !basicInfo.opponentName ||
                !basicInfo.opponentTrademarks?.length ||
                workflowStep == "searching" ||
                workflowStep == "results" ||
                workflowStep == "document"
              }
            >
              {workflowStep === "basic_info" || workflowStep === "init"
                ? "确认基础信息，开始检索"
                : workflowStep === "searching"
                  ? "检索中..."
                  : "检索已完成"}
            </Button>
          </div>
        </div>
      </CardContent>
      <Transition
        appear
        show={showDeleteDialog}
        as={Fragment}
      >
        <Dialog
          as="div"
          className="relative z-10"
          onClose={() => setShowDeleteDialog(false)}
        >
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black/25" />
          </Transition.Child>

          <div className="fixed inset-0 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4 text-center">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
              >
                <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                  <Dialog.Title
                    as="h3"
                    className="text-lg font-medium leading-6 text-gray-900 flex items-center"
                  >
                    <div className="w-6 h-6 rounded-full bg-yellow-100 flex items-center justify-center mr-2">
                      <div className="text-yellow-600 font-bold text-lg">!</div>
                    </div>
                    警告
                  </Dialog.Title>
                  <div className="mt-2">
                    <p className="text-sm text-gray-500">
                      确定要删除这个商标吗？
                    </p>
                  </div>

                  <div className="mt-4 flex justify-end space-x-2">
                    <button
                      type="button"
                      className="inline-flex justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                      onClick={() => setShowDeleteDialog(false)}
                    >
                      取消
                    </button>
                    <button
                      type="button"
                      className="inline-flex justify-center rounded-md border border-transparent bg-blue-100 px-4 py-2 text-sm font-medium text-blue-900 hover:bg-blue-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                      onClick={() => {
                        removeRespondentTrademark();
                        updateBasicInfo({
                          respondent: undefined,
                        });
                        updateBasicInfo({
                          beOpponentName: "",
                        });
                        setShowDeleteDialog(false);
                      }}
                    >
                      确定
                    </button>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>
      {/* Search Config Modal */}
      {showSearchConfigModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
          onClick={() => setShowSearchConfigModal(false)}
        >
          <div
            className="w-[600px] h-[600px] max-h-[80vh] bg-white rounded-xl shadow-xl border border-slate-100 overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header - Fixed */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex-shrink-0">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  检索任务
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  系统将自动执行以下检索任务
                </p>
              </div>
              <button
                onClick={() => setShowSearchConfigModal(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content - Scrollable */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-3">
                {availableSearchTasks.map((task) => {
                  return (
                    <div
                      key={task.id}
                      className="p-4 rounded-lg border bg-white border-slate-200"
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <div className="text-blue-600">
                              {getTaskIcon(task.source)}
                            </div>
                            <h4 className="text-sm font-semibold text-slate-900">
                              {task.name}
                            </h4>
                          </div>
                          <p className="text-xs text-slate-500 mb-2">
                            {task.description}
                          </p>
                          <div className="flex items-center gap-1 text-xs text-slate-400">
                            <span>数据源:</span>
                            <span className="font-medium text-slate-600">
                              {task.source}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Footer - Fixed */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 bg-white flex-shrink-0">
              <div className="text-xs text-slate-500">
                共{" "}
                <span className="font-semibold text-slate-900">
                  {availableSearchTasks.length}
                </span>{" "}
                个预设任务
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={() => setShowSearchConfigModal(false)}
                  className="bg-blue-600 hover:bg-blue-700 text-white text-sm px-6"
                >
                  确认
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
};
