import type {SysUser, ICreateSysUserRequest, IUpdateSysUserRequest} from './model';

import type {PageQuery} from '#/api/common';

import {requestClient} from '#/api/request';

enum Api {
  page = '/externalSysUser/page',
  setStatus = '/externalSysUser/setStatus',
  delete = '/externalSysUser/delete',
  baseInfo = '/externalSysUser/baseInfo',
  add = '/externalSysUser/add',
  resetPwd = '/externalSysUser/resetPwd',
  unlockLogin = '/externalSysUser/unlockLogin',

}

/**
 * 获取坐席列表
 */
export async function externalSysUserPage(params?: PageQuery) {
  return requestClient.post<SysUser>(Api.page, params);
}

/**
 * 设置账号状态
 */
export async function externalSysUserSetStatus(params?: PageQuery) {
  return requestClient.post<SysUser>(Api.setStatus, params);
}

/**
 * 删除账号
 */
export async function externalSysUserDelete(params?: PageQuery) {
  return requestClient.post<SysUser>(Api.delete, params);
}

/**
 * 获取用户详情
 */
export async function externalSysUserBaseInfo(params?: PageQuery) {
  return requestClient.get<SysUser>(Api.baseInfo, params);
}

/**
 * 新增用户名
 */
export async function externalSysUserAdd(params?: ICreateSysUserRequest) {
  return requestClient.post<SysUser>(Api.add, params);
}

/**
 * 修改密码
 */
export async function externalSysUserResetPwd(params?: IUpdateSysUserRequest) {
  return requestClient.post<SysUser>(Api.resetPwd, params);
}

/**
 * 解锁登录
 */
export async function externalSysUserUnlockLogin(params?: IUpdateSysUserRequest) {
  return requestClient.post<SysUser>(Api.unlockLogin, params);
}

