import type {SysUser, ICreateSysUserRequest, IUpdateSysUserRequest} from './model';

import type {PageQuery} from '#/api/common';

import {requestClient} from '#/api/request';
import {requestClientNet} from '#/api/requestNet';

import {  ContentTypeEnum } from '#/api/helper';

enum Api {
  page = '/externalCustomerConfig/page',
  edit = '/externalCustomerConfig/edit',
  detailInfo = '/externalCustomerConfig/detailInfo',
  GetUserAIOpen = '/GetUserAIOpen',
  UpdateUserAIClose = '/UpdateUserAIClose',
  GetUserAICloseList='/GetUserAICloseList'
  //GetUserAIOpen  UpdateUserAIClose /Api/User
}

/**
 * 分页查询坐席账号列表
 */
export async function externalCustomerConfigPage(params?: PageQuery) {
  return requestClient.post<SysUser>(Api.page, params);
}

/**
 * 编辑坐席账号设置
 */
export async function externalCustomerConfigEdit(params?: PageQuery) {
  return requestClient.post<SysUser>(Api.edit, params);
}

export async function externalCustomerConfigDetailInfo(params?: PageQuery) {
  return requestClient.post<SysUser>(Api.detailInfo, params);
}
export async function UpdateUserAIClose(params?: PageQuery) {
  return requestClientNet.post<SysUser>(Api.UpdateUserAIClose, params);
}
export async function GetUserAIOpen(params?: PageQuery) {
  return requestClientNet.get<SysUser>(Api.GetUserAIOpen,  {params });
}
export async function GetUserAICloseList(params?: PageQuery) {
  return requestClientNet.get<SysUser>(Api.GetUserAICloseList,  {params });
}

