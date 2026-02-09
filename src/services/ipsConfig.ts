enum EUrlType {
  POST = "ipsPost",
  GET = "get",
}
interface IUrlValueConfig {
  type: EUrlType;
  url: string;
  showLoading?: boolean;
  loadingId?: string;
  // errorToast?: boolean;//默认开启
  cancelRepeat?: boolean;
  sign?: boolean; // 是否开启签名
  param?: any;
  [key: string]: any;
}
interface IIpsConfig {
  [key: string]: IUrlValueConfig;
}
import services from ".";
import Cookies from "js-cookie";
import qs from "qs";
import { message } from "antd";
let ips_token = Cookies.get("IPSERVICE_token");

if (!ips_token) {
  ips_token = getHashParameter("token");
}
export const ipsToken = ips_token;

function getHashParameter(name: string) {
  const hash = window.location.hash;
  const urlSearchParams = new URLSearchParams(hash.split("?")[1]);
  return urlSearchParams.get(name);
}

//ajax请求接口
const ipsConfig: IIpsConfig = {
  // 创建任务
  createTrademarkRequest: {
    type: EUrlType.POST,
    url: "/ai_write/proposal/createTrademarkRequest",
    showLoading: true,
    param: {
      tokenID: ipsToken,
    },
  },
  // 获取任务列表
  queryHistoryRecords: {
    type: EUrlType.POST,
    url: "/ai_write/proposal/queryHistoryRecords",
    showLoading: true,
    param: {
      tokenID: ipsToken,
    },
  },

  //获取任务详情
  queryTrademarkRequest: {
    type: EUrlType.POST,
    url: "/ai_write/proposal/queryTrademarkRequest",
    showLoading: true,
    param: {
      tokenID: ipsToken,
    },
  },

  // 查询检索项列表
  queryItemListWithSelection: {
    type: EUrlType.GET,
    url: "/ai_write/infoSearch/queryItemListWithSelection",
    showLoading: false,
    param: {
      tokenID: ipsToken,
    },
  },
  // 获取商标信息
  queryTmList: {
    type: EUrlType.POST,
    url: "/ai_write/proposal/queryTmList",
    showLoading: true,
    param: {
      tokenID: ipsToken,
    },
  },
  // 获取被异议人商标列表
  queryRespondentTmList: {
    type: EUrlType.POST,
    url: "/ai_write/proposal/queryRespondentTmList",
    showLoading: true,
    param: {
      tokenID: ipsToken,
    },
  },
  // 获取申请人信息
  queryApplication: {
    type: EUrlType.POST,
    url: "/ip_sysm/interface/agencycontact/queryApplication",
    showLoading: true,
    param: {
      tokenID: ipsToken,
    },
  },
  // 保存基础信息
  saveTrademarkRequest: {
    type: EUrlType.POST,
    url: "/ai_write/proposal/saveTrademarkRequest",
    showLoading: true,
    param: {
      tokenID: ipsToken,
    },
  },
  // 开始检索
  startInfoSearch: {
    type: EUrlType.POST,
    url: "/ai_write/infoSearch/startInfoSearch",
    param: {
      tokenID: ipsToken,
    },
  },
  // 查询检索进度
  querySearchProgress: {
    type: EUrlType.GET,
    url: "/ai_write/infoSearch/querySearchProgress",
    param: {
      tokenID: ipsToken,
    },
  },
  // 检索任务详情
  querySearchResultDetailByItemId: {
    type: EUrlType.GET,
    url: "/ai_write/infoSearch/querySearchResultDetailByItemId",
    param: {
      tokenID: ipsToken,
    },
  },
  // 生成异议理由书
  createReasonContent: {
    type: EUrlType.POST,
    url: "/ai_write/reasonDoc/createReasonContent",
    param: {
      tokenID: ipsToken,
    },
  },
  // 查询生成结果
  queryReasonContent: {
    type: EUrlType.GET,
    url: "/ai_write/reasonDoc/queryReasonContent",
    param: {
      tokenID: ipsToken,
    },
  },
  // 生成word文档
  createReasonDoc: {
    type: EUrlType.POST,
    url: "/ai_write/reasonDoc/createReasonDoc",
    param: {
      tokenID: ipsToken,
    },
  },
};
const urlResquest: any = {};
Object.keys(ipsConfig).forEach((key) => {
  urlResquest[key] = (params: any, option: any = {}) => {
    // 检查是否有 ipsToken
    if (!ipsToken) {
      message.error("请先登录ips,再进行访问！");
      return Promise.reject("未登录");
    }
    const { type, url, param, ...other } = ipsConfig[key];

    // 通用处理数组对象
    let finalParams = { ...params, ...param };

    // 遍历所有参数，找出数组类型的参数
    Object.keys(finalParams).forEach((key) => {
      if (typeof finalParams[key] === "string") {
        finalParams[key] = finalParams[key].trim();
      }
    });

    // 根据请求类型处理参数
    if (type === EUrlType.GET) {
      // GET请求将参数拼接到URL中
      const queryString = qs.stringify(
        finalParams,
        {
          allowDots: true,
        },
        {
          indices: true,
        },
        {
          arrayFormat: "indices",
        },
      );
      // 如果有查询参数，拼接到URL后面
      const requestUrl = queryString ? `${url}?${queryString}` : url;
      return services[type](requestUrl, {}, { ...other, ...option });
    } else {
      // POST请求保持原有逻辑
      finalParams = qs.stringify(
        finalParams,
        {
          allowDots: true,
        },
        {
          indices: true,
        },
        {
          arrayFormat: "indices",
        },
      );

      return services[type](url, finalParams, { ...other, ...option });
    }
  };
});
export default urlResquest;
