import checkResStatus from "../../ResConfig";
import { message } from "antd";

function response(res: any) {
  const { config = {}, data = {} } = res || {};

  // 检查返回值中success是否为false
  if (data.success === false && config.errorToast !== false) {
    let errorMsg = data.msg || data.message || "请求失败，请重试";
    if (data.messageType == "-100") {
      errorMsg = "登录已过期，请返回ips重新登录"
    }
    message.error(errorMsg);
  }

  // 原有的code检查逻辑
  if (!checkResStatus.isSuccess(data.code) && config.errorToast !== false) {
    const errorMsg = data.msg || data.message || "请求失败，请重试";
    message.error(errorMsg);
  }

  return res;
}
function responseError(err: any) {
  message.error("请求失败，请重试");
  return Promise.reject(err);
}
export default {
  response,
  responseError,
};
