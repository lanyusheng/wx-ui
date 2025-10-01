import type {SysUser, ICreateSysUserRequest, IUpdateSysUserRequest} from './model';

import type {PageQuery} from '#/api/common';
// import axios from 'axios';
import { useAccessStore } from '@vben/stores';
import {requestClient} from '#/api/request';
import {  ContentTypeEnum } from '#/api/helper';
import { RequestClient } from "@vben/request";
enum Api {
  page = '/externalRecordMessages/page',
  chatsList = '/externalContacts/chatsList',
  unReadCheck='/externalContacts/unReadCheck',

  sendTextAsync='/externalCustomerSystem/sendTextAsync',
  sendImageAsync='/externalCustomerSystem/sendImageAsync',
  sendAudioAsync='/externalCustomerSystem/sendAudioAsync',
  sendVideoAsync='/externalCustomerSystem/sendVideoAsync',
  sendVcardAsync='/externalCustomerSystem/sendVcardAsync',
  sendAudioCallAsync='/externalCustomerSystem/sendAudioCallAsync',
  sendVideoAudioCallAsync='/externalCustomerSystem/SendVideoAudioCallAsync',
  recordMessages='/externalRecordMessages/recordMessages',

  uploadFile='/externalResource/uploadFile',


  initChatConversation='/externalCustomerSystem/initChatConversation',

  inheritMessage='/externalRecordMessages/inheritMessage',

  cancelMessageAsync='/externalCustomerSystem/cancelMessageAsync',

  removeMessageAsync='/externalCustomerSystem/removeMessageAsync',

  googleTranslate='/Translate/Translate',

  externalQuickMessagesList='/externalQuickMessages/list',

  externalQuickMessagesAdd='/externalQuickMessages/add',

  externalQuickMessagesDelete='/externalQuickMessages/delete',

  blackedContacts='/externalCustomerSystem/blackedContacts',

  editContactDetails='/externalContacts/editContactDetails',
  contactDetails='/externalContacts/contactDetails',

  userProfilePicture='/externalCustomerSystem/userProfilePicture',
  editTranslate='/externalTranslate/editTranslate',

  chatInfoDeatil='/externalCustomerSystem/chatInfo',


  externalQAKeyWordAdd='/externalQAKeyWord/add',
  externalQAKeyWordPage='/externalQAKeyWord/page',
  externalQAKeyWordDeleteMany='/externalQAKeyWord/deleteMany',


  rdInitChatConversation='/externalCustomerSystem/rdInitChatConversation',
  addressBookGroups='/externalCustomerSystem/addressBookGroups',


}

export async function rdInitChatConversation(params?: PageQuery) {
  return requestClient.post<SysUser>(Api.rdInitChatConversation, params);
}

export async function addressBookGroups(params?: PageQuery) {
  return requestClient.post<SysUser>(Api.addressBookGroups, params);
}


export async function externalQAKeyWordAdd(params?: PageQuery) {
  return requestClient.post<SysUser>(Api.externalQAKeyWordAdd, params);
}
export async function externalQAKeyWordPage(params?: PageQuery) {
  return requestClient.post<SysUser>(Api.externalQAKeyWordPage, params);
}
export async function externalQAKeyWordDeleteMany(params?: PageQuery) {
  return requestClient.post<SysUser>(Api.externalQAKeyWordDeleteMany, params);
}
export async function chatInfoDeatil(params?: PageQuery) {
  return requestClient.post<SysUser>(Api.chatInfoDeatil, params);
}

export async function editTranslate(params?: PageQuery) {
  return requestClient.post<SysUser>(Api.editTranslate, params);
}

export async function userProfilePicture(params?: PageQuery) {
  return requestClient.post<SysUser>(Api.userProfilePicture, params);
}


export async function editContactDetails(params?: PageQuery) {
  return requestClient.post<SysUser>(Api.editContactDetails, params);
}

export async function contactDetails(params?: PageQuery) {
  return requestClient.post<SysUser>(Api.contactDetails, params);
}

export async function blackedContacts(params?: PageQuery) {
  return requestClient.post<SysUser>(Api.blackedContacts, params);
}
/**
 * 翻译
 */
export async function externalQuickMessagesDelete(params?: PageQuery) {
  return requestClient.post<SysUser>(Api.externalQuickMessagesDelete, params);
}
/**
 * 翻译
 */
export async function externalQuickMessagesAdd(params?: PageQuery) {
  return requestClient.post<SysUser>(Api.externalQuickMessagesAdd, params);
}

/**
 * 翻译
 */
export async function externalQuickMessagesList(params?: PageQuery) {
  return requestClient.post<SysUser>(Api.externalQuickMessagesList, params);
}



/**
 * 翻译
 */
export async function googleTranslate(params?: PageQuery) {
  console.log("googleTranslate",params)
  params.channel= 0;
  params.apiToken="";
  params.content=params.text;
  delete params.text;
  return requestClient.post<SysUser>(Api.googleTranslate, params);
}

/**
 * 撤回
 */
export async function cancelMessageAsync(params?: PageQuery) {
  return requestClient.post<SysUser>(Api.cancelMessageAsync, params);
}


/**
 * 撤回
 */
export async function removeMessageAsync(params?: PageQuery) {
  return requestClient.post<SysUser>(Api.removeMessageAsync, params);
}

/**
 * 初始化会话
 * {
 *
 *     "uid": "601164325568",
 *     "payload": {
 *         "of": "8615773148598",
 *         "noadd": false
 *     }
 * }
 */
export async function initChatConversation(params?: PageQuery) {
  return requestClient.post<SysUser>(Api.initChatConversation, params);
}


export async function inheritMessage(params?: PageQuery) {
  return requestClient.post<SysUser>(Api.inheritMessage, params);
}

/**
 * 分页查询ai角色列表
 */
export async function externalRecordMessagesPage(params?: PageQuery) {
  return requestClient.post<SysUser>(Api.page, params);
}

export async function externalContactsChatsList(params?: PageQuery) {
  return requestClient.post<SysUser>(Api.chatsList, params);
}

/**
 * 清理会话未读数
 */
export async  function externalContactsUnReadCheck(params: {
  uid: string
  contactId: string
}) {
  return requestClient.post<SysUser>(Api.unReadCheck, params);
}

/**
 * 查询会话聊天记录
 */
// export async function recordMessages(params: {
//   uid: string
//   contactId: string
// }) {
//   return requestClient.post<SysUser>(Api.recordMessages, params);
//
// }


/**
 * 登录
 */
export async function recordMessages(params) {
  return   requestClient.post<SysUser>("/externalRecordMessages/recordMessages", params);
}



/**
 * 发送文本消息
 */
export async function sendTextAsync(params?: PageQuery) {
  //获取当前聊天人是否开启强制发送
  console.log("sendTextAsync",params)
  let sendTextAsyncUrl=Api.sendTextAsync
  let ForceSendKey= 'ForceSend:'+params.uid+":"+(params.isChat?params.contactId:params.contactId)
  let isForceSendTemp= localStorage.getItem(ForceSendKey);
  let force=false;
  if(localStorage.hasOwnProperty(ForceSendKey)){
    force=isForceSendTemp=='false'?false:true
  }else {
    force=false;
  }
  if(!isForceSendTemp){
    sendTextAsyncUrl+="?force="+force
  }else {
    sendTextAsyncUrl +="?force="+force
  }
  return requestClient.post<SysUser>(sendTextAsyncUrl, params);
}

/**
 * 发送图片
 */
export async function sendImageAsync(params?: PageQuery) {
  return requestClient.post<SysUser>(Api.sendImageAsync, params);
}


/**
 * 发送音频
 */
export async function sendAudioAsync(params?: PageQuery) {
  return requestClient.post<SysUser>(Api.sendAudioAsync, params);
}

/**
 * 发送视频
 */
export async function sendVideoAsync(params?: PageQuery) {
  return requestClient.post<SysUser>(Api.sendVideoAsync, params);
}

/**
 * 发送名片
 */
export async function sendVcardAsync(params?: PageQuery) {
  return requestClient.post<SysUser>(Api.sendVcardAsync, params);
}
/**
 * 弹语音或者视频
 */
export async function sendAudioCallAsync(params?: PageQuery) {
  if(params.payload.type==12){
    return requestClient.post<SysUser>(Api.sendVideoAudioCallAsync, params);
  }
  console.log("sendAudioCallAsync",params)
  return requestClient.post<SysUser>(Api.sendAudioCallAsync, params);
}




/**
 * 上传音视频图片接口
 */
export async function uploadFile(params: {
  mp3cv: boolean//是否mp3转换ogg  只有map3传true 默认为false
}) {
  let url=null;
  if(params.mp3cv){
     url=Api.uploadFile+"?mp3cv="+params.mp3cv
  }else {
    url=Api.uploadFile+"?mp3cv=false"
  }

  return requestClient.post<{ code: number; msg: string }>(url,params, {

    headers: {
      'Content-Type': ContentTypeEnum.FORM_DATA,
    },
    isTransformResponse: false,
  });
}







