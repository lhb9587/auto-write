enum EUrlType {
  POST = "post",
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
interface IUrlConfig {
  [key: string]: IUrlValueConfig;
}
import services from ".";

export const userId = "zzp";

//ajax请求接口
const urlConfig: IUrlConfig = {
  checkLogin: {
    type: EUrlType.GET,
    url: "/ai_write/checkLogin.s",
  },
  getLoginInfo: {
    type: EUrlType.POST,
    url: "/ai_write/j_spring_security_check",
  },
  // 创建任务
  createTrademarkRequest: {
    type: EUrlType.POST,
    url: "/ai_write/proposal/createTrademarkRequest",
    showLoading: true,
  },
  // 保存任务
  saveTrademarkRequest: {
    type: EUrlType.POST,
    url: "/ai_write/proposal/saveTrademarkRequest",
    showLoading: true,
  },
};
const urlResquest: any = {};
Object.keys(urlConfig).forEach((key) => {
  urlResquest[key] = (params: any, option: any = {}) => {
    const { type, url, param, ...other } = urlConfig[key];
    return services[type](
      url,
      { ...param, ...params },
      { ...other, ...option },
    );
  };
});
export default urlResquest;
