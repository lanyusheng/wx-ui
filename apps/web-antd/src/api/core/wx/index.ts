import type {PageQuery} from '#/api/common';

import {requestClient} from '#/api/wxRequest';
import type {Tenant} from "#/api/core/system/tenant/model";

enum Api {
  qrCodePage= '/Message/qrcodepage',
  scanQrcodePage= '/Scan/QrcodePage',
  contactPage='/MessageRecord/ContactPage',
  onlineList='/MessageRecord/OnlineList',
  messagePage= '/MessageRecord/MessagePage',
  deletaSession= '/MessageRecord/DeletaSession',
  groupInfo= '/MessageRecord/GroupInfo'
}


/**
 * 二维码页面相关接口
 */
export async function qrCodePage(params?: any) {
  return requestClient.post<any>(Api.qrCodePage, params);
}

/**
 * 扫码页面接口
 */
export async function scanQrcodePage(params?: any) {
  return requestClient.post<any>(Api.scanQrcodePage, params);
}

/**
 * 联系人分页查询接口
 */
export async function contactPage(params?: any) {
  return requestClient.post<any>(Api.contactPage, params);
}

/**
 * 获取在线微信号列表接口
 */
export async function onlineList(params?: any) {
  return requestClient.post<any>(Api.onlineList, params);
}

/**
 * 获取聊天记录分页数据接口
 */
export async function messagePage(params?: any) {
  return requestClient.post<any>(Api.messagePage, params);
}

export async function deletaSession(params?: any) {
  return requestClient.post<any>(Api.deletaSession, params);
}
export async function groupInfo(params?: any) {
  return requestClient.post<any>(Api.groupInfo, params);
}


