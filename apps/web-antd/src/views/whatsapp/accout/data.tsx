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






/**
 * 查询表单配置
 * 包含账号、手机号、状态等搜索条件
 */
export const querySchema: FormSchemaGetter = () => [
  {
    component: 'Select',
    componentProps: {
      options: [
        {
          label: $t('page.已分配'),
          value: true,
        },
        {
          label: $t('page.未分配'),
          value: false,
        },
      ],
      optionFilterProp: 'label',
      optionLabelProp: 'label',
      placeholder: $t('page.请选择')+' '+$t('page.分配状态'),
    },
    defaultValue: true,
    fieldName: 'allBinds',
    label: $t('page.分配状态'),
  },
  {
    component: 'Select',
    componentProps: {
      // getPopupContainer,
      // mode: 'multiple',
      optionFilterProp: 'label',
      optionLabelProp: 'label',
      placeholder: $t('page.请选择')+' '+$t('page.分组'),
    },
    fieldName: 'groupId',
    label: $t('page.分组'),
  },
  {
    component: 'Select',
    componentProps: {
      // getPopupContainer,
      // mode: 'multiple',
      optionFilterProp: 'label',
      optionLabelProp: 'label',
      placeholder: $t('page.请选择')+' '+$t('page.客服'),
    },
    fieldName: 'bindSeats',
    label: $t('page.客服'),
  },
  {
    component: 'Input',
    fieldName: 'uid',
    label: $t('page.账号/uid'),
    labelWidth: 130,
  },
  {
    component: 'Select',
    componentProps: {
      allowClear: true,
      filterOption: true,
      options:convertMapToOptions(whatsAppAccountOnlineStatusMap),
      showSearch: true,
    },
    fieldName: 'online',
    label: $t('page.在线状态'),
    labelWidth: 130,
  },
  {
    component: 'Select',
    componentProps: {
      allowClear: true,
      filterOption: true,
      options:convertMapToOptions(whatsAppAccountStateMap),
      showSearch: true,
    },
    fieldName: 'state',
    label: $t('page.账号状态'),
    labelWidth: 130,
  },



];

/**
 * 表格列配置
 * 定义表格的列展示内容和行为
 */
export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60 },
  {
    title: $t('page.账号/uid'),
    field: 'uid',
  },
  // {
  //   title: $t('page.昵称'),
  //   field: 'nickName',
  // },
  // {
  //   title: $t('page.个签/状态'),
  //   field: 'signature',
  // },
  // {
  //   title: $t('page.头像'),
  //   field: 'headImage',
  // },
  // {
  //   title: $t('page.客服'),
  //   field: 'bindSeats',
  // },
  {
    title: $t('page.在线状态'),
    field: 'online',
    slots: { default: 'online' },
  },
  {
    title: $t('page.分组'),
    field: 'groupName',
  },
  {
    title: $t('page.客服'),
    field: 'bindSeats',
    slots: { default: 'bindSeats' },
    width: 130
  },
  {
    title: $t('page.账号状态'),
    field: 'state',
    slots: { default: 'state' },
  },


  {
    title: $t('page.创建时间'),
    field: 'createTime',
    // slots: { default: 'accountType' },
    // width: 130
  },
  // {
  //   field: 'action',
  //   fixed: 'right',
  //   slots: { default: 'action' },
  //   title: $t('page.操作'),
  //   width: 200,
  // },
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
    fieldName: 'account',
    label: $t('page.用户名'),
  },
  {
    component: 'Input',
    fieldName: 'realName',
    label: $t('page.真实姓名'),
  },
  {
    component: 'Input',
    fieldName: 'age',
    label: $t('page.年龄'),
  },
  {
    component: 'RadioGroup',
    componentProps: {
      buttonStyle: 'solid',
      optionType: 'button',
      options: sexOptions,
    },
    defaultValue: 1,
    formItemClass: 'col-span-2 lg:col-span-1',
    fieldName: 'sex',
    label: $t('page.性别'),
  },
  {
    component: 'RadioGroup',
    componentProps: {
      buttonStyle: 'solid',
      optionType: 'button',
      options: [
        {
          label: $t('page.正常'),
          value: '1',
        },
        {
          label: $t('page.停用'),
          value: '2',
        },
      ],
    },
    defaultValue: '1',
    formItemClass: 'col-span-2 lg:col-span-1',
    fieldName: 'status',
    label: $t('page.账号状态'),
  },

  {
    component: 'Textarea',
    fieldName: 'remark',
    formItemClass: 'items-baseline',
    label: $t('page.备注'),
  },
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
