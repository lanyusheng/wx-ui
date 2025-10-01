import type {WhatsAppAccount, WhatsAppGroup, WhatsAppGroupQuery,WhatsAppAccountQuery,UpdateWhatsAppAccountRequest} from './model';

import type {PageQuery} from '#/api/common';

import {requestClient} from '#/api/request';

enum Api {
  usersPage = '/externalCustomerSystem/usersPage',
  page = '/externalCustomerSystem/page',
  batchAssignment = '/externalCustomerSystem/batchAssignment',
  contactsPage = '/externalContacts/contacts',
  groupList = '/externalContacts/groupList',
  groupAdd= '/externalContacts/add',
  batchSetGroup= '/externalContacts/batchSetGroup',

}

/**
 * 获取whtapp账号列表
 */
export async function externalCustomerSystemUsersPage(params?: PageQuery) {
  return requestClient.post<WhatsAppAccount>(Api.usersPage, params);
}

/**
 * 获取whtapp账号分组列表
 */
export async function externalCustomerSystemPage(params?: PageQuery) {
  return requestClient.post<WhatsAppGroup>(Api.page, params);
}


/**
 * 分配whatas账号给坐席
 */
export async function externalCustomerSystemBatchAssignment(params?: PageQuery) {
  params.uriString="";
  return requestClient.post<WhatsAppAccount>(Api.batchAssignment, params);
}


/**
 * 分配whatas账号给坐席
 */
export async function contactsPage(params?: PageQuery) {
  return requestClient.post<WhatsAppAccount>(Api.contactsPage, params);
}


/**
 * 分配whatas账号给坐席
 */
export async function groupList(params?: PageQuery) {
  return requestClient.post<WhatsAppAccount>(Api.groupList, params);
}


/**
 * 分配whatas账号给坐席
 */
export async function groupAdd(params?: PageQuery) {
  return requestClient.post<WhatsAppAccount>(Api.groupAdd, params);
}

export async function batchSetGroup(params?: PageQuery) {
  return requestClient.post<WhatsAppAccount>(Api.batchSetGroup, params);
}

