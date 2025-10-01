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
import { message, Tag } from 'ant-design-vue';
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



export const sourceLanguageOptions = [
  { label: $t('page.中文简体'), value: 'zh-CN' },
  { label: $t('page.中文繁体'), value: 'zh-TW' },
  { label: $t('page.英语'), value: 'en' },
  { label: $t('page.日语'), value: 'ja' },
  { label: $t('page.韩语'), value: 'ko' },
  { label: $t('page.法语'), value: 'fr' },
  { label: $t('page.德语'), value: 'de' },
  { label: $t('page.西班牙语'), value: 'es' },
  { label: $t('page.俄语'), value: 'ru' },
  { label: $t('page.葡萄牙语'), value: 'pt' },
  { label: $t('page.意大利语'), value: 'it' },
  { label: $t('page.越南语'), value: 'vi' },
  { label: $t('page.泰语'), value: 'th' },
  { label: $t('page.印尼语'), value: 'id' },
  { label: $t('page.阿拉伯语'), value: 'ar' },
  { label: $t('page.马来语'), value: 'ms' },
  // { label: $t('page.自动检测'), value: 'auto' }
];

export const sourceLanguageMap = {
  'zh-CN': $t('page.中文简体'),
  'zh-TW': $t('page.中文繁体'),
  'en': $t('page.英语'),
  'ja': $t('page.日语'),
  'ko': $t('page.韩语'),
  'fr': $t('page.法语'),
  'de': $t('page.德语'),
  'es': $t('page.西班牙语'),
  'ru': $t('page.俄语'),
  'pt': $t('page.葡萄牙语'),
  'it': $t('page.意大利语'),
  'vi': $t('page.越南语'),
  'th': $t('page.泰语'),
  'id': $t('page.印尼语'),
  'ar': $t('page.阿拉伯语'),
  'ms': $t('page.马来语'),
  'auto': $t('page.自动检测')
} as const;
/**
 * 查询表单配置
 * 包含账号、手机号、状态等搜索条件
 */
export const querySchema: FormSchemaGetter = () => [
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
    component: 'Input',
    fieldName: 'uid',
    label: $t('page.账号/uid'),
    labelWidth: 130,
  },
  // {
  //   component: 'Select',
  //   componentProps: {
  //     allowClear: true,
  //     filterOption: true,
  //     options:convertMapToOptions(whatsAppAccountOnlineStatusMap),
  //     showSearch: true,
  //   },
  //   fieldName: 'online',
  //   label: $t('page.在线状态'),
  //   labelWidth: 130,
  // },
  // {
  //   component: 'Select',
  //   componentProps: {
  //     allowClear: true,
  //     filterOption: true,
  //     options:convertMapToOptions(whatsAppAccountStateMap),
  //     showSearch: true,
  //   },
  //   fieldName: 'state',
  //   label: $t('page.账号状态'),
  //   labelWidth: 130,
  // },



];

/**
 * 表格列配置
 * 定义表格的列展示内容和行为
 */
export const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60 },
  {
    title: $t('page.账号/uid'),
    field: 'baseUserId',
  },
  {
    title: $t('分组'),
    field: 'groupName',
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
    title: $t('page.客服发送语言'),
    field: 'translate.base',
    // slots: { default: 'translate.base' },
    slots: {
      default: ({ row }) => {
        const current = sourceLanguageMap[row.translate.base];
        if (!current) {
          return '';
        }
        return (
          <span class="flex items-center justify-center gap-1">
            {h(current.icon, { class: 'size-[18px]' })}
            <span>{current}</span>
          </span>
        );
      },
    },


  },
  {
    title: $t('page.客户发送语言'),
    field: 'translate.to',
    slots: {
      default: ({ row }) => {
        const current = sourceLanguageMap[row.translate.to];
        if (!current) {
          return '';
        }
        return (
          <span class="flex items-center justify-center gap-1">
            {h(current.icon, { class: 'size-[18px]' })}
            <span>{current}</span>
          </span>
        );
      },
    },
  },
  {
    title: $t('翻译状态'),
    field: 'translate.open',
     slots: { default: 'translate.open' },
  },
  {
    title: $t('Ai类型'),
    field: 'aiBot.roleType',
    slots: { default: 'aiBot.roleType' },
  },
  {
    title: $t('名称'),
    field: 'aiBot.roleNmae',
    // slots: { default: 'aiBot.roleNmae' },
  },
  // {
  //   title: $t('page.Ai角色提示词'),
  //   field: 'aiBot.roleKeyWord',
  //   // slots: { default: 'aiBot.roleKeyWord' },
  // },
  {
    title: $t('自动回复介入时间(秒)'),
    field: 'aiBot.delaySec',
    slots: { default: 'aiBot.delaySec' },
  },
  {
    title: $t('Ai状态'),
    field: 'aiBot.open',
    slots: { default: 'aiBot.open' },
  },

  // {
  //   title: $t('page.分组'),
  //   field: 'groupName',
  // },
  // {
  //   title: $t('page.客服'),
  //   field: 'bindSeats',
  //   slots: { default: 'bindSeats' },
  //   width: 130
  // },
  // {
  //   title: $t('page.账号状态'),
  //   field: 'state',
  //   slots: { default: 'state' },
  // },

  //
  // {
  //   title: $t('page.创建时间'),
  //   field: 'createTime',
  //   // slots: { default: 'accountType' },
  //   // width: 130
  // },
  {
    field: 'action',
    fixed: 'right',
    slots: { default: 'action' },
    title: $t('page.操作'),
    width: 200,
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
  {
    component: 'Divider',
    componentProps: {
      orientation: 'center',
    },
    fieldName: 'divider1',
    hideLabel: true,
    renderComponentContent: () => ({
      default: () => $t('page.翻译设置'),
    }),
  },
  {
    component: 'Select',
    componentProps: {
      options: sourceLanguageOptions,
    },
    // dependencies: {
    //   show: () => false,
    //   triggerFields: [''],
    // },
    fieldName: 'translate.base',
    label: $t('page.客服发送语言'),
    defaultValue:'auto',
  },
  {
    component: 'Select',
    componentProps: {
      options: sourceLanguageOptions,
    },
    fieldName: 'translate.to',
    label: $t('page.客户发送语言'),
  },
  {
    component: 'RadioGroup',
    componentProps: {
      buttonStyle: 'solid',
      optionType: 'button',
      options: [
        {
          label: $t('page.正常'),
          value: true,
        },
        {
          label: $t('page.停用'),
          value: false,
        },
      ],
    },
    defaultValue: true,
    fieldName: 'translate.open',
    label: $t('状态'),
  },
  {
    component: 'Divider',
    componentProps: {
      orientation: 'center',
    },
    fieldName: 'divider1',
    hideLabel: true,
    renderComponentContent: () => ({
      default: () => $t('page.Ai助手设置'),
    }),
  },
  //根据roleType判断是ai还是问答知识库
  {
    component: 'Select',

    fieldName: 'aiBot.roleType',
    label: $t('助手类型'),
    componentProps: {
      options: [
        {
          label: $t('Ai助手'),
          value: 0,
        },
        {
          label: $t('Ai情景分析词组'),
          value: 1,
        },
      ],
    },
    defaultValue: 0,
  },
  {
    component: 'Select',
    componentProps: {
      options: sourceLanguageOptions,
    },
    fieldName: 'aiBot.roleId',
    label: $t('page.Ai角色名称'),
    dependencies: {
      show: (val) => {
        // val.aiBot.roleId=null;
        if(val.aiBot.roleType==0){

          return true;
        }else {
          // if(val.aiBot.roleId){
          //   val.aiBot.roleId=undefined;
          // }

          return false;
        }

      },
      triggerFields: ['aiBot'],
      // trigger:'change',
    },
    rules: 'required',
  },

  {
    component: 'Select',
    componentProps: {
      options: sourceLanguageOptions,
    },
    fieldName: 'aiBot.qaId',
    label: $t('Ai情景分析词组'),
    dependencies: {
      show: (val) => {
        // val.aiBot.roleId=null;
        if(val.aiBot.roleType==0){
          // if(val.aiBot.roleId){
          //   val.aiBot.roleId=undefined;
          // }
          return false;
        }else {

          return true;
        }

      },
      triggerFields: ['aiBot'],
      // trigger:'change',
    },
    rules: 'required',
  },



  //时间
  {
    component: 'InputNumber',
    fieldName: 'aiBot.delaySec',
    label: $t('自动回复介入时间(秒)'),
    // suffix:"S",
    defaultValue:10,
    // rules: "required",
    // dependencies: {
    //   show: (val) => {
    //     // val.aiBot.roleId=null;
    //     if(val.aiBot.roleType==0){
    //       // if(val.aiBot.roleId){
    //       //   val.aiBot.roleId=undefined;
    //       // }
    //       return false;
    //     }else {
    //
    //       return true;
    //     }
    //
    //   },
    //   triggerFields: ['aiBot'],
    //   // trigger:'change',
    // },
    rules: z
      .number()
      .min(10, { message: $t('数值必须大于') + ' 10' })
      .nullable({ message: '不能为空' })
      .transform((val) => val === null ? null : Number(val))
  },

  {
    component: 'RadioGroup',
    componentProps: {
      buttonStyle: 'solid',
      optionType: 'button',
      options: [
        {
          label: $t('page.正常'),
          value: true,
        },
        {
          label: $t('page.停用'),
          value: false,
        },
      ],
    },
    defaultValue: true,
    // formItemClass: 'col-span-2 lg:col-span-1',
    fieldName: 'aiBot.open',
    label: $t('状态'),
  },

  // {
  //   component: 'Textarea',
  //   fieldName: 'remark',
  //   formItemClass: 'items-baseline',
  //   label: $t('page.备注'),
  // },
];

export const aiFormDrawerSchema: FormSchemaGetter = () => [
  //根据roleType判断是ai还是问答知识库
  {
    component: 'Select',

    fieldName: 'aiBot.roleType',
    label: $t('助手类型'),
    componentProps: {
      options: [
        {
          label: $t('Ai助手'),
          value: 0,
        },
        {
          label: $t('Ai情景分析词组'),
          value: 1,
        },
      ],
    },
    defaultValue: 0,
    rules: 'required',
  },
  {
    component: 'Select',
    componentProps: {
      options: sourceLanguageOptions,
    },
    fieldName: 'aiBot.roleId',
    label: $t('page.Ai角色名称'),
    dependencies: {
      show: (val) => {
        // val.aiBot.roleId=null;
        console.log("val.aiBot.roleType.change",val)
        if(val.aiBot.roleType==0){
          return true;
        }else {
          return false;
        }

      },


      triggerFields: ['aiBot'],
      // trigger:'change',
    },
    rules: 'required',
  },

  {
    component: 'Select',
    componentProps: {
      options: sourceLanguageOptions,
    },
    fieldName: 'aiBot.qaId',
    label: $t('Ai情景分析词组'),
    dependencies: {
      show: (val) => {
        if(val.aiBot.roleType==0){
          return false;
        }else {
          return true;
        }

      },
      triggerFields: ['aiBot'],
      // trigger:'change',
    },
    rules: 'required',
  },



  //时间
  {
    component: 'InputNumber',
    fieldName: 'aiBot.delaySec',
    label: $t('自动回复介入时间(秒)'),
    // suffix:"S",
    defaultValue: 7,
    // rules: "required"
     rules:  z.number().gte(7, { message: '自动回复介入时间不能少于7秒' }).max(3000,{message:"自动回复介入时间不能大于3000秒"}).nullable().refine((value) => value !== null, {
      message: "自动回复介入时间不能为空"})
  },

  {
    component: 'RadioGroup',
    componentProps: {
      buttonStyle: 'solid',
      optionType: 'button',
      options: [
        {
          label: $t('page.正常'),
          value: true,
        },
        {
          label: $t('page.停用'),
          value: false,
        },
      ],
    },
    defaultValue: false,
    // formItemClass: 'col-span-2 lg:col-span-1',
    fieldName: 'aiBot.open',
    rules: 'required',
    label: $t('状态'),
    rules: 'required',
  },

  // {
  //   component: 'Textarea',
  //   fieldName: 'remark',
  //   formItemClass: 'items-baseline',
  //   label: $t('page.备注'),
  // },
];

export const enFormDrawerSchema: FormSchemaGetter = () => [
  {
    component: 'Select',
    componentProps: {
      options: sourceLanguageOptions,
    },
    fieldName: 'translate.base',
    label: $t('page.客服发送语言'),
    rules: 'required',
  },
  {
    component: 'Select',
    componentProps: {
      options: sourceLanguageOptions,
    },
    fieldName: 'translate.to',
    label: $t('page.客户发送语言'),
    rules: 'required',
  },
  {
    component: 'RadioGroup',
    componentProps: {
      buttonStyle: 'solid',
      optionType: 'button',
      options: [
        {
          label: $t('page.正常'),
          value: true,
        },
        {
          label: $t('page.停用'),
          value: false,
        },
      ],
    },
    defaultValue: true,
    fieldName: 'translate.open',
    label: $t('状态'),
    rules: 'required',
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
