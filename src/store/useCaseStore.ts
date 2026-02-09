import { create } from "zustand";
import urlRequest from "../services/ipsConfig";
import { message } from "antd";

export type CaseType = "invalid" | "objection" | "review";

export interface Case {
  id: string;
  name: string;
  type: CaseType;
  applicantName?: string;
  remarks?: string;
  updatedAt: string;
  basicInfo?: any;
}

export interface ResearchLog {
  id: string;
  taskId: string;
  source: string;
  url: string;
  title: string;
  content: string;
  timestamp: string;
  status: "已完成" | "进行中" | "待检索";
}

export interface SearchTask {
  id: string;
  name: string;
  description: string;
  source: string;
  status: "pending" | "loading" | "completed";
  result?: any;
  logs?: ResearchLog[];
  progress?: number; // 添加进度字段，范围0-100
  itemId?: string; // 任务编码，用于匹配进度
}

export interface TrademarkItem {
  name: string;
  number: string;
  applicant: string;
  applicantNameEn?: string;
  applicantAddress?: string;
  applicantAddressEn?: string;
  applicationDate?: string;
  announcementDate?: string;
  similarGroup?: string;
  agent?: string;
  oppositionDeadline?: string;
  announcement?: string;
  goodClasses?: string;
  // categories: {
  //   code: string;
  //   status: "";
  //   goods?: string;
  //   similarGroup?: string;
  // }[];
}

export interface RespondentInfo {
  name: string;
  type: string;
  creditCode?: string;
  source: "system" | "manual";
  // 扩展字段
  abbreviation?: string; // 简称
  legalRepresentative?: string; // 法定代表人
  establishmentDate?: string; // 成立日期
  registeredCapital?: string; // 注册资本
  paidInCapital?: string; // 实缴资本
  registeredAddress?: string; // 注册地址
  companyType?: string; // 公司类型
  businessTerm?: string; // 营业期限
  employeeScale?: string; // 员工规模
  insuredEmployees?: string; // 参保人数
  registrationAuthority?: string; // 登记机关
  phone?: string; // 联系电话
  email?: string; // 邮箱地址
  website?: string; // 官方网站
  description?: string; // 公司简介
  businessScope?: string; // 经营范围
}

export interface BasicInfo {
  respondent?: RespondentInfo;
  respondentTrademarks: TrademarkItem[];
  beOpponentName?: string;
  opponentName?: string;
  opponentEnName?: string;
  opponent?: RespondentInfo;
  opponentTrademarks: TrademarkItem[];
  citedTrademarks: TrademarkItem[];
}

// Panel Mode - determines what the RightPanel should display
export type PanelMode =
  | { type: "idle" }
  | { type: "respondent"; data: RespondentInfo }
  | { type: "trademark"; data: TrademarkItem; selectedCategoryCode?: string }
  | { type: "search" };

// Available search tasks template
// 从接口获取搜索任务列表
export const fetchAvailableSearchTasks = async (currentCaseId: string) => {
  try {
    const response = await urlRequest.queryItemListWithSelection({
      requestId: currentCaseId,
    });
    // 假设接口返回的数据结构与我们的SearchTask兼容
    // 如果不兼容，需要在这里进行数据转换
    return response.data.filter((item: any) => item.isDefault === 1) || [];
  } catch (error) {
    console.error("获取搜索任务列表失败:", error);
    // 如果接口调用失败，返回空数组或默认任务
    return [];
  }
};

// 默认任务列表（作为备用）
// export const DEFAULT_SEARCH_TASKS: Omit<
//   SearchTask,
//   "status" | "result" | "logs"
// >[] = [
//   {
//     id: "t1",
//     name: "异议人经营范围、地址、状态检索t1",
//     description: "检索异议人的成立时间、注册地址、登记状态、经营范围等信息",
//     source: "企查查11",
//   },
//   {
//     id: "t2",
//     name: "被异议人及其关联主体的经营范围、地址、状态检索",
//     description:
//       "检索被异议人及其关联主体的成立时间、注册地址、登记状态、经营范围等信息，被异议人关联主体检查",
//     source: "企查查",
//   },
//   {
//     id: "t3",
//     name: "被异议商标检索",
//     description: "检索被异议商标详情",
//     source: "商标公开数据和最新知产数据",
//   },
//   {
//     id: "t4",
//     name: "引证商标检索",
//     description: "检索引证商标详情",
//     source: "商标公开数据和最新知产数据",
//   },
//   {
//     id: "t5",
//     name: "被异议人申请注册的全部商标检索",
//     description:
//       "检索被异议人申请注册的全部商标数据，统计商标申请总量、跨类别数量，分析类别和品牌布局",
//     source: "商标公开数据和最新知产数据",
//   },
//   {
//     id: "t6",
//     name: "近似商标和商号检索",
//     description:
//       "检索是否存在被异议人及其关联主体的商标/商号与异议人及其他知名企业的在先商标/商号近似",
//     source: "商标公开数据",
//   },
//   {
//     id: "t7",
//     name: "被异议人被异议、被无效、被驳回的裁定文书检索",
//     description: "检索被异议人被异议、被无效、被驳回的裁定",
//     source: "最新知产数据",
//   },
//   {
//     id: "t8",
//     name: "被异议人商标使用证据检索",
//     description: "检索被异议人商标使用证据",
//     source: "百度",
//   },
//   {
//     id: "t9",
//     name: "被异议人商标转让信息检索",
//     description: "检索被异议人商标是否存在转让/转让",
//     source: "百度",
//   },
//   {
//     id: "t10",
//     name: "在先字号权检索",
//     description: "检索我方字号在先使用证据",
//     source: "百度",
//   },
//   {
//     id: "t11",
//     name: "在先姓名权检索",
//     description: "检索我方法人/股东姓名在先使用证据",
//     source: "百度",
//   },
// ];

interface CaseState {
  cases: Case[];
  currentCaseId: string | null;
  currentCaseName: string | null;
  isModalOpen: boolean;
  workflowStep: "init" | "basic_info" | "searching" | "results" | "document";
  basicInfo: BasicInfo;
  searchTasks: SearchTask[];
  availableSearchTasks: Omit<SearchTask, "status" | "result" | "logs">[]; // 动态获取的搜索任务列表
  configuredSearchTasks: string[]; // Selected task IDs
  activeDataSource: string | null;
  globalLogs: ResearchLog[];
  panelMode: PanelMode;
  generatedDocuments: {
    objectionPlan: boolean; // 异议方案
    objectionReason: boolean; // 异议理由书
  };
  documentContents: {
    objectionPlan?: any; // 异议方案内容
    objectionReason?: any; // 异议理由书内容
  };
  documentStatus: {
    objectionPlan: "pending" | "generating" | "completed" | "failed"; // 异议方案状态
    objectionReason: "pending" | "generating" | "completed" | "failed"; // 异议理由书状态
  };

  // Actions
  setModalOpen: (isOpen: boolean) => void;
  addCase: (newCase: Omit<Case, "id" | "updatedAt">) => void;
  fetchCases: () => void;
  saveTask: () => void;
  updateCase: (id: string, data: Partial<Case>) => void;
  deleteCase: (id: string) => void;
  selectCase: (id: string | null) => void;
  updateBasicInfo: (info: Partial<BasicInfo>) => void;
  addRespondentTrademark: (tm: TrademarkItem) => void;
  removeRespondentTrademark: () => void;
  addOpponentTrademark: (tm: TrademarkItem) => void;
  removeOpponentTrademark: (tmId: string) => void;
  addCitedTrademark: (tm: TrademarkItem) => void;
  removeCitedTrademark: (tmId: string) => void;
  saveOpponentName: (name: string) => void;
  saveOpponentEnName: (name: string) => void;
  saveRespondentName: (name: string) => void;
  setConfiguredSearchTasks: (taskIds: string[]) => void;
  setWorkflowStep: (step: CaseState["workflowStep"]) => void;
  initializeSearchTasks: () => Promise<void>;
  startSearch: () => Promise<void>;
  completeTask: (taskId: string, result: any) => void;
  resetWorkflow: () => void;
  setPanelMode: (mode: PanelMode) => void;
  setTrademarkCategory: (tmId: string, categoryCode: string) => void;
  generateDocument: (type: "objectionPlan" | "objectionReason") => void;
}

const initialBasicInfo: BasicInfo = {
  respondent: undefined,
  respondentTrademarks: [],
  beOpponentName: "",
  opponentName: "",
  opponent: undefined,
  opponentTrademarks: [],
  citedTrademarks: [],
};

export const useCaseStore = create<CaseState>((set, get) => ({
  cases: [
    // {
    //   id: "1",
    //   name: "无效宣告20231024检索任务",
    //   type: "invalid",
    //   updatedAt: "2023-10-24 14:30",
    //   status: "processing",
    // },
  ],
  currentCaseId: null,
  currentCaseName: null,
  isModalOpen: false,
  workflowStep: "init",
  basicInfo: initialBasicInfo,
  searchTasks: [],
  availableSearchTasks: [], // 动态获取的搜索任务列表
  configuredSearchTasks: [], // 初始为空，在获取任务列表后设置
  activeDataSource: null,
  globalLogs: [],
  panelMode: { type: "idle" },
  generatedDocuments: {
    objectionPlan: false,
    objectionReason: false,
  },
  documentContents: {},
  documentStatus: {
    objectionPlan: "pending",
    objectionReason: "pending",
  },

  setModalOpen: (isOpen) => set({ isModalOpen: isOpen }),

  addCase: async (newCase) => {
    const docType = newCase.type === "objection" ? 5 : 6;

    try {
      // Call API to create trademark request
      const res = await urlRequest.createTrademarkRequest({
        docType,
        reqName: newCase.name || "",
      });
      if (!res.success) {
        return 
      }
      const caseItem: Case = {
        ...newCase,
        id: res.data?.requestId,
        updatedAt: new Date().toLocaleString(),
      };
      set((state) => ({
        cases: [caseItem, ...state.cases],
        currentCaseId: res.data?.requestId,
        currentCaseName: newCase.name,
        workflowStep: "init",
        basicInfo: initialBasicInfo,
        searchTasks: [],
        globalLogs: [],
        isModalOpen: false,
      }));
      await get().initializeSearchTasks();
    } catch (error) {
      console.error("Failed to create trademark request:", error);
    }
  },

  fetchCases: async () => {
    try {
      const res = await urlRequest.queryHistoryRecords({
        docType: 5,
        page: 1,
        size: 200,
      });
      if (res.success) {
        set({
          cases: res.data.map((item: any) => ({
            id: item.requestId,
            name: item.reqName,
            type: item.docType === 5 ? "objection" : "invalid",
            updatedAt: item.modifyDate || item.createDate,
            status: item.status,
            step: item.step,
            //step=1：任务已创建:basic_info，step=2：检索完成：results， step=3：异议理由书内容生成：document， step=4：异议理由书文档生成
            basicInfo:
              item.proposalTmList.length > 0
                ? {
                    ...item.proposalTmList[0],
                    applicantName: item.applicantName,
                    applicantEnName: item.applicantEnName,
                  }
                : null,
          })),
        });
      }
    } catch (error) {
      console.error("Failed to fetch cases:", error);
    }
  },
  saveTask: async () => {
    const { basicInfo, currentCaseId, currentCaseName, workflowStep } = get();
    if (
      workflowStep == "searching" ||
      workflowStep == "results" ||
      workflowStep == "document"
    ) {
      return;
    }
    // 构建被异议商标列表
    const proposalTmListJSON = basicInfo.respondentTrademarks.map((tm) => ({
      regNumber: tm.number,
      tmName: tm.name,
      respondentNameCn: basicInfo.beOpponentName,
      respondentAddrCn: tm.applicantAddress,
      goodClasses: tm.goodClasses?.startsWith("0")
        ? tm.goodClasses?.slice(1)
        : tm.goodClasses,
    }));

    // 获取任务名称，如果没有则使用默认值

    const params = {
      requestId: currentCaseId,
      reqName: currentCaseName,
      applicantName: basicInfo.opponentName || "",
      applicantEnName: basicInfo.opponentEnName || "",
      proposalTmList: proposalTmListJSON,
    };

    if (
      basicInfo.opponentTrademarks.length > 0 &&
      params.proposalTmList.length > 0
    ) {
      params.proposalTmList[0].tmQuoteList = basicInfo.opponentTrademarks.map(
        (tm) => ({
          tmquoteName: tm.name,
          tmquoteNumber: tm.number,
          tmquoteGoodClasses: tm.goodClasses?.startsWith("0")
            ? tm.goodClasses?.slice(1)
            : tm.goodClasses,
        }),
      );
      params.proposalTmList[0].yyReasonLawList = [];
      params.proposalTmList[0].yyReasonLawList.push({
        lawName: "第三十二条在先著作权",
      });
    }

    try {
      const res = await urlRequest.saveTrademarkRequest(params);
      console.log("保存商标请求成功:", res);
    } catch (error) {
      console.error("保存商标请求失败:", error);
    }
  },

  updateCase: (id, data) =>
    set((state) => ({
      cases: state.cases.map((c) =>
        c.id === id
          ? { ...c, ...data, updatedAt: new Date().toLocaleString() }
          : c,
      ),
    })),

  deleteCase: (id) =>
    set((state) => ({
      cases: state.cases.filter((c) => c.id !== id),
      currentCaseId: state.currentCaseId === id ? null : state.currentCaseId,
    })),

  selectCase: async (id) => {
    // 如果选择的是当前案例，则无需处理
    if (get().currentCaseId === id) {
      return;
    }

    // 首先重置所有状态，类似于addCase方法
    set({
      currentCaseId: id,
      workflowStep: "init",
      basicInfo: initialBasicInfo,
      searchTasks: [],
      globalLogs: [],
      panelMode: { type: "idle" }, // 关闭右侧面板
    });

    await get().initializeSearchTasks();

    // 获取案例信息
    const response = await urlRequest.queryTrademarkRequest({
      requestId: id,
    });

    // 更新当前案例名称
    const selectedCase = get().cases.find(c => c.id === id);
    if (selectedCase) {
      set({ currentCaseName: selectedCase.name });
    }

    const caseInfo = response?.data?.proposalTmList?.[0];

    if (!caseInfo) {
      // 如果没有案例信息，保持初始状态
      return;
    }

    // 构建被异议商标信息
    const respondentTrademark: TrademarkItem = {
      name: caseInfo.tmName,
      number: caseInfo.regNumber,
      applicant: caseInfo.respondentNameCn,
      applicantAddress: caseInfo.respondentAddrCn,
      goodClasses: caseInfo.goodClasses,
    };

    // 构建引证商标列表
    const opponentTrademarks: TrademarkItem[] =
      caseInfo.tmQuoteList?.map((item) => ({
        name: item.tmquoteName,
        number: item.tmquoteNumber,
        goodClasses: item.tmquoteGoodClasses,
      })) || [];

    //查看当前流程步骤
    const workflowStepMap = {
      1: "basic_info",
      2: "results",
      3: "results",
      4: "results",
    };
    const workflowStep = workflowStepMap[response?.data?.step];

    if (workflowStep !== "basic_info") {
      get().startSearch();
    }

    // 更新状态
    set({
      workflowStep: workflowStep,
      basicInfo: {
        ...initialBasicInfo,
        respondentTrademarks: [respondentTrademark],
        beOpponentName: caseInfo?.respondentNameCn,
        opponentName: response?.data?.applicantName,
        opponentEnName: response?.data?.applicantEnName,
        opponentTrademarks,
      },
    });
  },

  updateBasicInfo: (info) =>
    set((state) => ({
      basicInfo: { ...state.basicInfo, ...info },
    })),

  addRespondentTrademark: (tm) => {
    set((state) => ({
      basicInfo: {
        ...state.basicInfo,
        respondentTrademarks: [...state.basicInfo.respondentTrademarks, tm],
      },
    }));

    // 添加商标后自动保存任务
    get().saveTask();
  },
  saveOpponentName: (name) => {
    set((state) => ({
      basicInfo: {
        ...state.basicInfo,
        opponentName: name,
      },
    }));
    // 保存异议人名称后自动保存任务
    get().saveTask();
  },
  saveOpponentEnName: (name) => {
    set((state) => ({
      basicInfo: {
        ...state.basicInfo,
        opponentEnName: name,
      },
    }));
    // 保存异议人名称后自动保存任务
    get().saveTask();
  },
  saveRespondentName: (name) => {
    set((state) => ({
      basicInfo: {
        ...state.basicInfo,
        respondentName: name,
      },
    }));
    // 保存异议人名称后自动保存任务
    get().saveTask();
  },

  removeRespondentTrademark: () => {
    set((state) => ({
      basicInfo: {
        ...state.basicInfo,
        respondentTrademarks: [],
      },
    }));
    // 删除商标后自动保存任务
    get().saveTask();
  },

  addOpponentTrademark: (tm) => {
    (set((state) => ({
      basicInfo: {
        ...state.basicInfo,
        opponentTrademarks: [...state.basicInfo.opponentTrademarks, tm],
      },
    })),
      // 添加商标后自动保存任务
      get().saveTask());
  },

  removeOpponentTrademark: (tm) => {
    //过滤掉相同类别和相同注册号的商标
    (set((state) => ({
      basicInfo: {
        ...state.basicInfo,
        opponentTrademarks: state.basicInfo.opponentTrademarks.filter(
          (item) =>
            !(item.goodClasses == tm.goodClasses && item.number == tm.number),
        ),
      },
    })),
      // 删除商标后自动保存任务
      get().saveTask());
  },

  addCitedTrademark: (tm) => {
    (set((state) => ({
      basicInfo: {
        ...state.basicInfo,
        citedTrademarks: [...state.basicInfo.citedTrademarks, tm],
      },
    })),
      // 添加商标后自动保存任务
      get().saveTask());
  },

  removeCitedTrademark: (regNumber) => {
    (set((state) => ({
      basicInfo: {
        ...state.basicInfo,
        citedTrademarks: state.basicInfo.citedTrademarks.filter(
          (item) => item.regNumber !== regNumber,
        ),
      },
    })),
      // 删除商标后自动保存任务
      get().saveTask());
  },

  setConfiguredSearchTasks: (taskIds) =>
    set({ configuredSearchTasks: taskIds }),

  setWorkflowStep: (step) => set({ workflowStep: step }),

  // 初始化搜索任务列表
  initializeSearchTasks: async () => {
    const { currentCaseId } = get();

    // 如果没有当前案例ID，使用默认任务
    if (!currentCaseId) {
      // set({
      //   availableSearchTasks: DEFAULT_SEARCH_TASKS,
      //   configuredSearchTasks: DEFAULT_SEARCH_TASKS.map((t) => t.id),
      // });
      return;
    }

    try {
      const res = await fetchAvailableSearchTasks(currentCaseId);

      // 如果接口返回为空，使用默认任务
      const tasks =
        res.length > 0
          ? res.map((item: any) => {
              return {
                id: item.itemId,
                name: item.itemName,
                description: item.itemDesc,
                source: item.sources,
                itemId: item.itemId,
              };
            })
          : [];

      set({
        availableSearchTasks: tasks,
        configuredSearchTasks: tasks.map((t: any) => t.id), // 默认选择所有任务
      });
    } catch (error) {
      console.error("初始化搜索任务列表失败:", error);
      // 使用默认任务
      // set({
      //   availableSearchTasks: DEFAULT_SEARCH_TASKS,
      //   configuredSearchTasks: DEFAULT_SEARCH_TASKS.map((t) => t.id),
      // });
    }
  },

  startSearch: async () => {
    const { availableSearchTasks, currentCaseId } = get();

    // 使用已初始化的搜索任务列表
    let availableTasks = availableSearchTasks;

    // 如果没有可用的搜索任务，使用默认任务
    // if (!availableTasks || availableTasks.length === 0) {
    //   availableTasks = DEFAULT_SEARCH_TASKS;
    // }

    const result = await urlRequest.startInfoSearch({
      requestId: currentCaseId,
    });
    if (!result.success) {
      return;
    }

    // Initialize tasks based on configured selection
    const tasks: SearchTask[] = availableTasks
      // .filter((task) => configuredSearchTasks.includes(task.id))
      .map((task) => ({
        ...task,
        status: "pending" as const,
      }));

    set({
      availableSearchTasks: availableTasks,
      searchTasks: tasks,
      workflowStep: "searching",
      globalLogs: [],
    });

    // 使用真实数据执行任务
    const pollSearchProgress = async () => {
      try {
        const { currentCaseId } = get();
        const response = await urlRequest.querySearchProgress({
          requestId: currentCaseId,
        });

        if (response.success && response.data) {
          // 更新日志数据
          if (response.data.records && Array.isArray(response.data.records)) {
            const newLogs = response.data.records.map((record: any) => ({
              id: record.itemId,
              source: record.sources || "",
              title: `检索内容 - ${record.step || ""}`,
              content: record.description || "",
              status: record.status,
            }));

            response.data.records.forEach((record: any) => {
              const statusMap = {
                待检索: "loading",
                进行中: "loading",
                已完成: "completed",
              };
              set((state) => ({
                searchTasks: state.searchTasks.map((t) =>
                  t.itemId === record.itemId
                    ? {
                        ...t,
                        status: statusMap[record.status] || "pending",
                        description: record.keywords || record.description,
                      }
                    : t,
                ),
              }));
            });

            set((state) => ({
              globalLogs: [...newLogs],
            }));
          }

          // 更新任务状态
          if (response.data.list && Array.isArray(response.data.list)) {
            const progressList = response.data.list;
            const updatedTasks = progressList
              .map((progressItem: any) => {
                const task = tasks.find((t) => t.id === progressItem.ytrId);
                if (!task) return null;

                // 根据进度状态设置任务状态
                let taskStatus = "pending";
                if (progressItem.status === "已完成") {
                  taskStatus = "completed";
                } else if (progressItem.status === "进行中") {
                  taskStatus = "loading";
                }

                return {
                  ...task,
                  status: taskStatus,
                  result: progressItem.result || null,
                  progress: progressItem.progress || 0, // 添加进度值
                };
              })
              .filter(Boolean);

            set((state) => ({
              searchTasks: updatedTasks,
              activeDataSource:
                progressList.find((item: any) => item.status === "进行中")
                  ?.source || null,
            }));
          }

          // 检查是否所有任务都已完成
          if (response.data.allCompleted) {
            set({ activeDataSource: null, workflowStep: "results" });
            // 所有任务都已完成，停止轮询，依次调用详情接口获取结果
            for (const task of get().searchTasks) {
              const result = await urlRequest.querySearchResultDetailByItemId({
                requestId: currentCaseId,
                itemId: task.id,
              });
              if (result.success) {
                set((state) => ({
                  searchTasks: state.searchTasks.map((t) =>
                    t.id === task.id ? { ...t, result: result } : t,
                  ),
                }));
              }
            }
            return;
          }

          // 如果还有未完成的任务，继续轮询
          setTimeout(pollSearchProgress, 5000);
        } else {
          // 接口调用失败，5秒后重试
          setTimeout(pollSearchProgress, 5000);
        }
      } catch (error) {
        console.error("查询进度失败:", error);
        // 出错后5秒重试
        setTimeout(pollSearchProgress, 5000);
      }
    };

    // 开始轮询进度
    pollSearchProgress();
  },

  completeTask: (taskId, result) =>
    set((state) => ({
      searchTasks: state.searchTasks.map((t) =>
        t.id === taskId ? { ...t, status: "completed", result } : t,
      ),
    })),

  resetWorkflow: () =>
    set({
      workflowStep: "init",
      basicInfo: initialBasicInfo,
      searchTasks: [],
      activeDataSource: null,
      globalLogs: [],
      panelMode: { type: "idle" },
    }),

  setPanelMode: (mode) => set({ panelMode: mode }),

  setTrademarkCategory: (tmId, categoryCode) =>
    set((state) => {
      if (state.panelMode.type !== "trademark") return state;
      const tm = state.basicInfo.respondentTrademarks.find(
        (t) => t.id === tmId,
      );
      if (!tm) return state;
      return {
        panelMode: {
          type: "trademark",
          data: tm,
          selectedCategoryCode: categoryCode,
        },
      };
    }),

  generateDocument: async (type) => {
    const { currentCaseId } = get();
    // 设置生成状态为"生成中"
    set((state) => ({
      generatedDocuments: {
        ...state.generatedDocuments,
        [type]: true,
      },
      documentStatus: {
        ...state.documentStatus,
        [type]: "generating",
      },
      workflowStep: "document",
    }));

    const param = {
      requestId: currentCaseId,
      businessType: 52,
    };

    try {
      const response = await urlRequest.createReasonContent(param);

      if (response.success) {
        // 每隔5秒调用一次接口，当status为"已完成"时停止
        const pollStatus = async () => {
          try {
            const result = await urlRequest.queryReasonContent(param);

            // 如果有数据，说明生成已完成
            if (result.data) {
              // 保存生成的内容并更新状态为"已完成"
              let content = [];
              if (result.data?.proposalTmList?.length) {
                content = result.data.proposalTmList[0].yyReasonLawContentList;
              }
              set((state) => ({
                documentContents: {
                  ...state.documentContents,
                  [type]: content,
                },
                documentStatus: {
                  ...state.documentStatus,
                  [type]: "completed",
                },
              }));
              console.log(result.data, "result.data");

              console.log(
                result.data?.proposalTmList[0]?.yyReasonLawContentList,
                "result.data?.proposalTmList?.yyReasonLawContentList",
              );

              message.success(
                `${type === "objectionPlan" ? "异议方案" : "异议理由书"}生成成功！`,
              );
              return;
            }

            // 如果状态不是"已完成"，5秒后继续轮询
            setTimeout(pollStatus, 5000);
          } catch (error) {
            console.error("查询生成状态失败:", error);
            // 发生错误时更新状态为"失败"
            set((state) => ({
              documentStatus: {
                ...state.documentStatus,
                [type]: "failed",
              },
            }));
            message.error(
              `${type === "objectionPlan" ? "异议方案" : "异议理由书"}生成失败，请重试！`,
            );
          }
        };

        // 开始轮询
        pollStatus();
      } else {
        // 如果创建失败，更新状态为"失败"
        set((state) => ({
          documentStatus: {
            ...state.documentStatus,
            [type]: "failed",
          },
        }));
      }
    } catch (error) {
      console.error("生成文档失败:", error);
      // 如果发生异常，更新状态为"失败"
      set((state) => ({
        documentStatus: {
          ...state.documentStatus,
          [type]: "failed",
        },
      }));
    }
  },
}));
