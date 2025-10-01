import {WhatsAppAccountState,WhatsAppOnlineStatus} from '#/api/core/sys/whatsAppAccount/model.d.ts'

/**
 * 性别映射
 */
export const sexTypeNameMap = new Map([
  [0, { text: '未知的性别', color: 'warning' }],
  [1, { text: '男性', color: 'processing' }],
  [2, { text: '女性', color: 'success' }],
  [9, { text: '未说明的性别', color: 'default' }]
]);

/**
 * 状态映射
 */
export const statusTypeNameMap = new Map([
  [1, { text: '启用', color: 'success' }],
  [2, { text: '停用', color: 'error' }]
]);

/**
 * 角色映射
 */
export const accountTypeNameMap  = new Map([
  [666, { text: '会员', enText: 'Member', color: 'default' }],
  [777, { text: '普通', enText: 'NormalUser', color: 'default' }],
  [778, { text: '坐席', enText: 'CustomUser', color: 'processing' }],
  [888, { text: '租户管理员', enText: 'SysAdmin', color: 'warning' }],
  [999, { text: '超级管理员', enText: 'SuperAdmin', color: 'error' }]
]);


// 角色代码对应的英文名称
export const accountTypeEnNameMap = new Map<number, string>([
  [666, 'Member'],
  [777, 'NormalUser'],
  [778, 'CustomUser'],
  [888, 'SysAdmin'],
  [999, 'SuperAdmin']
]);
// 角色首页路由
export const accountTypeHomePageObj = {
  666: '/wx/history',
  777: '/wx/history',
  778: '/wx/history',
  888: '/wx/history',
  999: '/wx/history'
} as const;



/**
 * 在线状态文本和颜色映射
 */
export const whatsAppAccountOnlineStatusMap = new Map([
  [WhatsAppOnlineStatus.OfflineIng, { text: "已离线", color: "error" }],
  [WhatsAppOnlineStatus.Online, { text: "等待上线", color: "processing" }],
  [WhatsAppOnlineStatus.OnlineIng, { text: "已在线", color: "success" }],
  [WhatsAppOnlineStatus.Offline, { text: "等待离线", color: "warning" }]
]);

/**
 * 账号状态文本和颜色映射
 */
export const whatsAppAccountStateMap = new Map([
  [WhatsAppAccountState.Normal, { text: "正常", color: "success" }],
  [WhatsAppAccountState.Ban, { text: "封号", color: "error" }],
  [WhatsAppAccountState.AbNormal, { text: "异常", color: "warning" }]
]);


/**
 * 通用Map转Options配置
 */
interface MapToOptionsConfig {
  valueField?: string;  // value字段名
  labelField?: string;  // label字段名
  isEn?: boolean;      // 是否使用英文
}

/**
 * Map转换为Options的工具函数
 */
interface Option {
  label: string;
  value: string | number;
}

/**
 * 通用Map转Options函数
 */
export function convertMapToOptions(
  map: Map<any, any>,
  config: MapToOptionsConfig = {}
): Option[] {
  const {
    valueField = 'value',
    labelField = 'label',
    isEn = false
  } = config;

  return Array.from(map.entries()).map(([value, item]) => {
    const option: Option = { value, label: '' };

    if (typeof item === 'string') {
      option.label = item;
    } else if (typeof item === 'object') {
      if (isEn && 'enText' in item) {
        option.label = item.enText;
      } else if ('text' in item) {
        option.label = item.text;
      }
    }

    return option;
  });
}


/**
 * 通用Options转Map函数
 */
export function convertOptionsToMap(
  options: Option[],
  config: OptionToMapConfig = {}
): Map<any, any> {
  const {
    valueField = 'value',
    labelField = 'label',
    isEn = false
  } = config;

  const resultMap = new Map();

  options.forEach(option => {
    const value = option[valueField];

    if (isEn) {
      resultMap.set(value, {
        text: option[labelField],
        enText: option[labelField]
      });
    } else {
      resultMap.set(value, {
        text: option[labelField]
      });
    }
  });

  return resultMap;
}
