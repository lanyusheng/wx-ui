import type { BaseEntity } from '#/api/common';
import { $t } from '#/locales';
/**
 * 用户相关模型定义
 */

// 性别枚举
export enum SexEnum {
  Unknown = 0,    // 未知
  Male = 1,       // 男
  Female = 2,     // 女
  Unspecified = 9 // 未说明
}


/**
 * 性别选项
 */
export const sexOptions = [

  { label: $t('page.男'), value: SexEnum.Male },
  { label: $t('page.女') , value: SexEnum.Female },
  { label: $t('page.未知') , value: SexEnum.Unknown },
  // { label: $t('page.未说明'), value: SexEnum.Unspecified }
];

/** 系统用户对象 */
export interface SysUser extends BaseEntity {
  /** App类型 */
  appType?: number;
  /** 账号 */
  account: string;
  /** 真实姓名 */
  realName?: string;
  /** 昵称 */
  nickName?: string;
  /** 头像 */
  avatar?: string;
  /** 性别 */
  sex?: number;
  /** 年龄 */
  age?: number;
  /** 出生日期 */
  birthday?: string;
  /** 民族 */
  nation?: string;
  /** 手机号码 */
  phone?: string;
  /** 证件类型 */
  cardType?: number;
  /** 身份证号 */
  idCardNum?: string;
  /** 邮箱 */
  email?: string;
  /** 地址 */
  address?: string;
  /** 文化程度 */
  cultureLevel?: number;
  /** 政治面貌 */
  politicalOutlook?: string;
  /** 毕业院校 */
  college?: string;
  /** 办公电话 */
  officePhone?: string;
  /** 紧急联系人 */
  emergencyContact?: string;
  /** 紧急联系人电话 */
  emergencyPhone?: string;
  /** 紧急联系人地址 */
  emergencyAddress?: string;
  /** 个人简介 */
  introduction?: string;
  /** 排序 */
  orderNo?: number;
  /** 状态 */
  status?: number;
  /** 备注 */
  remark?: string;
  /** 账号类型 */
  accountType?: number;
  /** 直属机构Id */
  orgId?: number;
  /** 系统机构表 */
  sysOrg?: any;
  /** 直属主管Id */
  managerUserId?: number;
  /** 职位Id */
  posId?: number;
  /** 工号 */
  jobNum?: string;
  /** 职级 */
  posLevel?: string;
  /** 职称 */
  posTitle?: string;
  /** 擅长领域 */
  expertise?: string;
  /** 办公区域 */
  officeZone?: string;
  /** 办公室 */
  office?: string;
  /** 入职日期 */
  joinDate?: string;
  /** 最新登录Ip */
  lastLoginIp?: string;
  /** 最新登录地点 */
  lastLoginAddress?: string;
  /** 最新登录时间 */
  lastLoginTime?: string;
  /** 最新登录设备 */
  lastLoginDevice?: string;
  /** 电子签名 */
  signature?: string;
  /** Token版本号 */
  tokenVersion?: number;
  /** 最新密码修改时间 */
  lastChangePasswordTime?: string;
}





/**
 * 用户创建请求参数
 */
export interface ICreateSysUserRequest extends SysUser {
  // 可以添加创建用户时的特定字段
}

/**
 * 用户更新请求参数
 */
export interface IUpdateSysUserRequest extends Partial<SysUser> {
  /** 用户ID */
  id: number | string;
}

/**
 * 用户详情响应
 */
export interface ISysUserDetail extends SysUser {
  /** 用户ID */
  id: number | string;
  /** 创建时间 */
  createTime?: string;
  /** 更新时间 */
  updateTime?: string;
  /** 最后登录时间 */
  lastLoginTime?: string;
  /** 状态 */
  status?: number;
}

/**
 * 用户表单验证规则
 */
export const userValidationRules = {
  account: [
    { required: true, message: '请输入账号' },
    { min: 3, max: 32, message: '账号长度在 3 到 32 个字符' }
  ],
  realName: [
    { required: true, message: '请输入真实姓名' },
    { max: 32, message: '姓名最长 32 个字符' }
  ],
  age: [
    { required: true, message: '请输入年龄' },
    { type: 'number', min: 0, max: 150, message: '年龄必须在 0-150 之间' }
  ],
  remark: [
    { max: 256, message: '备注最长 256 个字符' }
  ]
};

/**
 * 默认用户数据
 */
export const defaultSysUserData: Partial<SysUser> = {
  sex: SexEnum.Unknown,
  age: 18,
  remark: ''
};
