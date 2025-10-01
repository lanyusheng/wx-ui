/**
 * models/whatsapp.ts
 */

/**
 * 基础模型接口
 * 包含共同的字段
 */
export interface BaseModel {
  /** 主键ID */
  id?: number;

  /** 租户ID */
  tenantId?: number | null;

  /** 创建时间 */
  createTime?: string | null;

  /** 更新时间 */
  updateTime?: string | null;

  /** 排序号 */
  orderNum?: number;

  /** 状态 (0: 正常, -1: 禁用) */
  status?: number;
}

/**
 * WhatsApp账号在线状态枚举
 */
export enum WhatsAppOnlineStatus {
  /** 已离线 */
  OfflineIng = 0,
  /** 等待上线 */
  Online = 1,
  /** 已在线 */
  OnlineIng = 100,
  /** 等待离线 */
  Offline = -100
}

/**
 * WhatsApp账号状态枚举
 */
export enum WhatsAppAccountState {
  /** 正常 */
  Normal = 0,
  /** 封号 */
  Ban = -100,
  /** 异常 */
  AbNormal = -1
}

/**
 * WhatsApp账号分组模型
 */
export interface WhatsAppGroup extends BaseModel {
  /** 分组名称 */
  groupName?: string | null;

  /** 分组描述 */
  description?: string | null;

  /** 账号数量 */
  accountCount?: number;
}

/**
 * WhatsApp账号信息模型
 */
export interface WhatsAppAccount extends BaseModel {
  /** 在线状态 */
  online?: WhatsAppOnlineStatus;

  /** 账号状态 */
  state?: WhatsAppAccountState;

  /** WhatsApp用户唯一标识 */
  uid?: string | null;

  /** 分组ID */
  groupId?: number;

  /** 分组名称 */
  groupName?: string | null;

  /** 用户昵称 */
  nickName?: string | null;

  /** 个性签名/状态 */
  signature?: string | null;

  /** 头像地址 */
  headImage?: string | null;

  /** 绑定的坐席数量 */
  bindSeats?: number;
}

/**
 * 基础查询参数
 */
export interface BaseQuery {
  /** 租户ID */
  tenantId?: number;
  /** 关键词搜索 */
  keyword?: string;
  /** 状态 */
  status?: number;
  /** 页码 */
  page?: number;
  /** 每页条数 */
  pageSize?: number;
}

/**
 * 分组查询参数
 */
export interface WhatsAppGroupQuery extends BaseQuery {
  /** 分组特定查询参数 */
}

/**
 * 账号查询参数
 */
export interface WhatsAppAccountQuery extends BaseQuery {
  /** 在线状态 */
  online?: WhatsAppOnlineStatus;
  /** 账号状态 */
  state?: WhatsAppAccountState;
  /** 分组ID */
  groupId?: number;
}

/**
 * 分组统计信息
 */
export interface WhatsAppGroupStats extends Pick<WhatsAppGroup, 'id' | 'groupName'> {
  /** 总账号数 */
  totalAccounts: number;
  /** 在线账号数 */
  onlineAccounts: number;
  /** 离线账号数 */
  offlineAccounts: number;
  /** 异常账号数 */
  abnormalAccounts: number;
}

/**
 * 分组与账号关联
 */
export interface WhatsAppGroupAccount extends Pick<BaseModel, 'id' | 'createTime'> {
  /** 分组ID */
  groupId: number;
  /** 账号ID */
  accountId: number;
}

/**
 * 创建分组请求参数
 */
export type CreateWhatsAppGroupRequest = Pick<WhatsAppGroup, 'groupName' | 'tenantId' | 'description' | 'orderNum'>;

/**
 * 更新分组请求参数
 */
export type UpdateWhatsAppGroupRequest = Partial<CreateWhatsAppGroupRequest> & { id: number };

/**
 * 创建账号请求参数
 */
export type CreateWhatsAppAccountRequest = Omit<WhatsAppAccount, 'id' | 'createTime' | 'updateTime'>;

/**
 * 更新账号请求参数
 */
export type UpdateWhatsAppAccountRequest = Partial<WhatsAppAccount> & { id: number };
