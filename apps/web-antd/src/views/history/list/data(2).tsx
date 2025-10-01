/**
 * 坐席管理模块配置文件
 * 包含表单配置、表格列配置、详情配置等
 */

// 类型导入
import type { FormSchemaGetter } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';
import type { DescItem } from '#/components/desc';
import { h } from 'vue';
// 工具函数和常量导入
import { renderOsIcon,renderTag } from '#/utils/render';
import { Tag } from 'ant-design-vue';
import { $t } from '#/locales';
import {
  whatsAppAccountOnlineStatusMap,
  whatsAppAccountStateMap,
  convertMapToOptions
} from "#/utils/enum";
import {sexOptions} from '#/api/core/sys/user/model.d'
// 日期处理相关
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import relativeTime from 'dayjs/plugin/relativeTime';
// 扩展 dayjs 功能
dayjs.extend(duration);
dayjs.extend(relativeTime);
// 表单验证
import { z } from '#/adapter/form';
import { useAccess } from "@vben/access";




const {hasAccessByCodes, hasAccessByRoles} = useAccess();

/**
 * 查询表单配置
 * 包含账号、手机号、状态等搜索条件
 */
export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Input',
    fieldName: 'uid',
    label: $t('page.账号/uid'),
    labelWidth: 120,
    dependencies: {
      show: (val) => {
        //'CustomUser',
        if(hasAccessByRoles(['SysAdmin'])){
            return true;
        }else {
          return false
        }
      },
       triggerFields: ['uid'],
      // trigger:'change',
    },
  },
  {
    component: 'Select',
    fieldName: 'uids',
    label: $t('page.账号/uid'),
    labelWidth: 120,
    componentProps: {
      allowClear: true,
      filterOption: true,
      placeholder: '请选择',
      showSearch: true,
      mode:"multiple",
      multiple:true,
      maxTagCount:5
    },
    dependencies: {
      show: (val) => {
        //'CustomUser',
        if(hasAccessByRoles(['CustomUser'])){
          return true;
        }else {
          return false
        }
      },
      triggerFields: ['uids'],
      // trigger:'change',
    },
  },

  // {
  //   component: 'Input',
  //   fieldName: 'contactId',
  //   label: $t('客户手机号'),
  //   labelWidth: 130,
  // },
  // {
  //   component: 'Input',
  //   fieldName: 'roleKeyWord',
  //   label: $t('page.Ai角色提示词'),
  //   labelWidth: 130,
  // }



];

/**
 * 表格列配置
 * 定义表格的列展示内容和行为
 */
export const columns: VxeGridProps['columns'] = [
  // { type: 'checkbox', width: 60 },
  {
    title: $t('page.账号/uid'),
    field: 'uid',
    width: 120,
    resizable: false,
    showOverflow: true
  },
  {
    title: $t('接收/发送'),
    field: 'dr',
    slots: { default: 'dr' },
    width: 90,
    resizable: false,
    showOverflow: true
  },
  {
    title: $t('客户手机号'),
    field: 'contactId',
    width: 130,
    resizable: false,
    showOverflow: true
  },
  {
    title: $t('page.消息ID'),
    field: 'msgid',
    width: 250,
    resizable: false,
    showOverflow: true
  },
  {
    title: $t('聊天内容'),
    field: 'action',
    slots: { default: 'action' },
    className: 'chat-content-col',
    resizable: true,
    showOverflow: false,
    minHeight: 48,
    height: 48
  },
  {
    title: $t('page.创建时间'),
    field: 'ts',
    width: 150,
    resizable: false,
    showOverflow: true
  },
];



/**
 * 默认过期时间：一年后的今天
 */
const defaultExpireTime = dayjs()
  .add(365, 'days')
  .startOf('day')
  .format('YYYY-MM-DD HH:mm:ss');

/**
 * 表单抽屉配置
 * 用于新增/编辑坐席信息
 */
export const formDrawerSchema: FormSchemaGetter = () => [
  // {
  //   component: 'Input',
  //   // dependencies: {
  //   //   show: () => false,
  //   //   triggerFields: [''],
  //   // },
  //   fieldName: 'id',
  //   label: 'id',
  // },


  {
    component: 'Input',
    fieldName: 'roleNmae',
    label: $t('page.Ai角色名称'),
  },
  {
    component: 'Input',
    fieldName: 'roleKeyWord',
    label: $t('page.Ai角色提示词'),
  }
];


/**
 * 详情抽屉配置
 * 用于展示坐席详细信息
 */
export const descDrawerSchema: DescItem[] = [
  {
    field: 'id',
    label: $t('page.用户ID'),
  },
  {
    field: 'status',
    label: $t('page.用户状态'),
    render(value) {
      if (!value) {
        return $t('page.暂无信息');
      }
      return renderTag(statusTypeNameMap.get(value));
    },
  },
  {
    field: 'account',
    label: $t('page.用户名'),
  },
  {
    field: 'nickName',
    label: $t('page.昵称'),
  },
  {
    field: 'phonenumber',
    label: $t('page.手机号'),
    render(value) {
      return value || $t('page.未设置') + $t('page.手机号');
    },
  },
  {
    field: 'accountType',
    label: $t('page.账号类型'),
    render(value) {
      if (!value) {
        return $t('page.暂无信息');
      }
      return renderTag(accountTypeNameMap.get(value));
    },
  },
  {
    field: 'createTime',
    label: $t('page.创建时间'),
  },
  {
    field: 'lastLoginIp',
    label: $t('page.上次登录IP'),
  },
  {
    field: 'lastLoginAddress',
    label: $t('page.上次登录地点'),
  },
  {
    field: 'lastLoginDevice',
    label: $t('page.上次登录设备'),
    render(value) {
      return renderOsIcon(value);
    },
  },
  {
    field: 'lastLoginTime',
    label: $t('page.上次登录时间'),
    render(value) {
      if (!value) {
        return <span class="text-orange-500">从未登录过</span>;
      }
      // 设置为中文显示
      dayjs.locale('zh-cn');
      // 计算距今时间差（秒）
      const diffSeconds = dayjs().diff(dayjs(value), 'second');
      // 转换为人性化时间显示
      const diffText = dayjs.duration(diffSeconds, 'seconds').humanize();

      return (
        <div class="flex gap-2">
          {value}
          <Tag bordered={false} color="cyan">
            {diffText}前
          </Tag>
        </div>
      );
    },
  },
  {
    field: 'remark',
    label: $t('page.备注'),
    render(value) {
      return value || '无';
    },
  },
];
