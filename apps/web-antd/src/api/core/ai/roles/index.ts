import type {SysUser, ICreateSysUserRequest, IUpdateSysUserRequest} from './model';

import type {PageQuery} from '#/api/common';

import {requestClient} from '#/api/request';
import {  ContentTypeEnum } from '#/api/helper';
enum Api {
  page = '/externalAiRole/page',
  add = '/externalAiRole/add',
  delete = '/externalAiRole/delete',
  deleteMany = '/externalAiRole/deleteMany',
  batchAdd = '/externalAiRole/batchAdd'

}

/**
 * 分页查询ai角色列表
 */
export async function externalAiRolePage(params?: PageQuery) {
  return requestClient.post<SysUser>(Api.page, params);
}

/**
 * 新增ai角色列表
 */
export async function externalAiRoleAdd(params?: PageQuery) {
  return requestClient.post<SysUser>(Api.add, params);
}

/**
 * 删除ai角色列表
 */
export async function externalAiRoleDelete(params?: PageQuery) {
  return requestClient.post<SysUser>(Api.delete, params);
}

export async function externalAiRoleDeleteMany(params?: PageQuery) {
  return requestClient.post<SysUser>(Api.deleteMany, params);
}


/**
 * 导入批量新增ai角色列表
 */
export async function externalAiRoleBatchAdd(params?: PageQuery) {
  return requestClient.post<{ code: number; msg: string }>(Api.batchAdd,params, {
    headers: {
      'Content-Type': ContentTypeEnum.FORM_DATA,
    },
    isTransformResponse: false,
  });
}

