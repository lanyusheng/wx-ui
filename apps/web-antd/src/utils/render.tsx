import type { Component as ComponentType } from 'vue';

// import type { DictData } from '#/api/system/dict/dict-data-model';

import { h } from 'vue';
// 日期处理相关
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import relativeTime from 'dayjs/plugin/relativeTime';
// 扩展 dayjs 功能
dayjs.extend(duration);
dayjs.extend(relativeTime);

import { statusTypeNameMap, sexTypeNameMap, accountTypeNameMap } from "#/utils/enum";
import { JsonPreview } from '@vben/common-ui';
import {
  AndroidIcon,
  BaiduIcon,
  ChromeIcon,
  DefaultBrowserIcon,
  DefaultOsIcon,
  DingtalkIcon,
  EdgeIcon,
  FirefoxIcon,
  IconifyIcon,
  IPhoneIcon,
  LinuxIcon,
  MicromessengerIcon,
  OperaIcon,
  OSXIcon,
  QQIcon,
  QuarkIcon,
  SafariIcon,
  UcIcon,
  WindowsIcon,
} from '@vben/icons';

import { Tag } from 'ant-design-vue';


import { DictTag } from '#/components/dict';

import { getDictOptions } from './dict';
/**
 * 渲染标签列表
 * @param list 标签文本数组
 * @returns 带有不同颜色的标签组件
 */
export function renderDefaltTags(list: string[]) {
  // 预定义标签颜色
  const colors: ("error" | "success" | "processing" | "warning")[] = [
    "success",
    "processing",
    "warning",
    "error"
  ];

  return (
    <div className="flex flex-row flex-wrap gap-0.5">
      {list.map((item, index) => (
        <Tag
          key={item}
          color={colors[index % colors.length]} // 循环使用颜色数组
        >
          {item}
        </Tag>
      ))}
    </div>
  );
}
/**
 * 渲染标签
 * @param text 文字
 * @param color 颜色
 * @returns render
 */
export function renderTag(text: string, color?: string) {
  if(!color){
    return renderDefaltTags([text]);
  }
  return <Tag color={color}>{text}</Tag>;
}



/**
 * 渲染单个标签
 */
export function renderTagH(value: any, map: Map<any, string>, color: string = 'success') {
  return h(Tag, { color }, { default: () => map.get(value) });
}

/**
 * 渲染带颜色的标签组
 */
export function renderColorTagsH(value: any, map: Map<any, string>) {
  const colors: ("error" | "success" | "processing" | "warning")[] = [
    "success",
    "processing",
    "warning",
    "error"
  ];

  const info = map.get(value);
  return h(Tag,
    {
      color: info?.color
    },
    {
      default: () => info?.text
    }
  );
}

// export function renderColorTagsColorH(value: any, map: Map<any, string>) {
//   const info = map.get(value);
//   return h(Tag,
//     {
//       color: info?.color
//     },
//     {
//       default: () => info?.text
//     }
//   );
// }
/**
 *
 * @param tags 标签list
 * @param wrap 是否换行显示
 * @param [gap] 间隔
 * @returns render
 */
export function renderTags(tags: string[], wrap = false, gap = 1) {
  return (
    <div
      class={['flex', wrap ? 'flex-col' : 'flex-row']}
      style={{ gap: `${gap}px` }}
    >
      {tags.map((tag, index) => {
        return <div key={index}>{renderTag(tag)}</div>;
      })}
    </div>
  );
}

/**
 *
 * @param json json对象 接受object/string类型
 * @returns json预览
 */
export function renderJsonPreview(json: any) {
  if (typeof json !== 'object' && typeof json !== 'string') {
    return <span>{json}</span>;
  }
  if (typeof json === 'object') {
    return <JsonPreview class="break-normal" data={json} />;
  }
  try {
    const obj = JSON.parse(json);
    // 基本数据类型可以被转为json
    if (typeof obj !== 'object') {
      return <span>{obj}</span>;
    }
    return <JsonPreview class="break-normal" data={obj} />;
  } catch {
    return <span>{json}</span>;
  }
}

/**
 * iconify图标
 * @param icon icon名称
 * @returns render
 */
export function renderIcon(icon: string) {
  return <IconifyIcon icon={icon}></IconifyIcon>;
}

/**
 * httpMethod标签
 * @param type method类型
 * @returns render
 */
export function renderHttpMethodTag(type: string) {
  const method = type.toUpperCase();
  const colors: { [key: string]: string } = {
    DELETE: 'red',
    GET: 'green',
    POST: 'blue',
    PUT: 'orange',
  };

  const color = colors[method] ?? 'default';
  const title = `${method}请求`;

  return <Tag color={color}>{title}</Tag>;
}

export function renderDictTag(value: string, dicts: DictData[]) {
  return <DictTag dicts={dicts} value={value}></DictTag>;
}

/**
 * render多个dictTag
 * @param value key数组 string[]类型
 * @param dicts 字典数组
 * @param wrap 是否需要换行显示
 * @param [gap] 间隔
 * @returns render
 */
export function renderDictTags(
  value: string[],
  dicts: DictData[],
  wrap = true,
  gap = 1,
) {
  if (!Array.isArray(value)) {
    return <div>{value}</div>;
  }
  return (
    <div
      class={['flex', wrap ? 'flex-col' : 'flex-row']}
      style={{ gap: `${gap}px` }}
    >
      {value.map((item, index) => {
        return <div key={index}>{renderDictTag(item, dicts)}</div>;
      })}
    </div>
  );
}

/**
 * 显示字典标签 一般是table使用
 * @param value 值
 * @param dictName dictName
 * @returns tag
 */
export function renderDict(value: string, dictName: string) {
  const dictInfo = getDictOptions(dictName);
  return renderDictTag(value, dictInfo);
}
export function renderIconSpan(
  icon: ComponentType,
  value: string,
  center = false,
  marginLeft = '2px',
) {
  const justifyCenter = center ? 'justify-center' : '';

  return (
    <span class={['flex', 'items-center', justifyCenter]}>
      {h(icon)}
      <span style={{ marginLeft }}>{value}</span>
    </span>
  );
}

const osOptions = [
  { icon: WindowsIcon, value: 'windows' },
  { icon: LinuxIcon, value: 'linux' },
  { icon: OSXIcon, value: 'osx' },
  { icon: AndroidIcon, value: 'android' },
  { icon: IPhoneIcon, value: 'iphone' },
];

/**
 * 浏览器图标
 * cn.hutool.http.useragent -> browers
 */
const browserOptions = [
  { icon: ChromeIcon, value: 'chrome' },
  { icon: EdgeIcon, value: 'edge' },
  { icon: FirefoxIcon, value: 'firefox' },
  { icon: OperaIcon, value: 'opera' },
  { icon: SafariIcon, value: 'safari' },
  { icon: MicromessengerIcon, value: 'micromessenger' },
  { icon: MicromessengerIcon, value: 'windowswechat' },
  { icon: QuarkIcon, value: 'quark' },
  { icon: MicromessengerIcon, value: 'wxwork' },
  { icon: QQIcon, value: 'qq' },
  { icon: DingtalkIcon, value: 'dingtalk' },
  { icon: UcIcon, value: 'uc' },
  { icon: BaiduIcon, value: 'baidu' },
];

export function renderOsIcon(os: string, center = false) {
  if (!os) {
    return;
  }
  let current = osOptions.find((item) =>
    os.toLocaleLowerCase().includes(item.value),
  );
  // windows要特殊处理
  if (os.toLocaleLowerCase().includes('windows')) {
    current = osOptions[0];
  }
  const icon = current ? current.icon : DefaultOsIcon;
  return renderIconSpan(icon, os, center, '5px');
}

/**
 * 渲染图标和文本的组合
 * @param icon 图标组件
 * @param value 显示的文本
 * @param center 是否居中对齐
 * @param marginLeft 文本左边距
 */
export function renderIconSpanH(
  icon: ComponentType,
  value: string,
  center = false,
  marginLeft = '2px',
) {
  return h('span',
    {
      class: ['flex', 'items-center', center ? 'justify-center' : '']
    },
    [
      h(icon),
      h('span',
        {
          style: { marginLeft }
        },
        value
      )
    ]
  );
}

/**
 * 渲染操作系统图标和文本
 */
export function renderOsIconH(os: string, center = false) {
  if (!os) {
    return null;
  }

  const osLower = os.toLowerCase();
  let current = osOptions.find(item => osLower.includes(item.value));
  //console.log('renderOsIconH', current);
  // Windows 特殊处理
  if (osLower.includes('windows')) {
    current = osOptions[0];
  }

  const IconComponent = current ? current.icon : DefaultOsIcon;

  // 直接返回渲染结果
  return h('span',
    {
      class: ['flex', 'items-center', center ? 'justify-center' : '']
    },
    [
      h(IconComponent),
      h('span',
        {
          style: { marginLeft: '5px' }
        },
        os
      )
    ]
  );
}
/**
 * 渲染浏览器图标和文本
 * @param browser 浏览器信息字符串 (例如: "Chrome 132.0")
 * @param center 是否居中对齐
 */
export function renderBrowserIconH(browser: string, center = false) {
  if (!browser) {
    return null;
  }

  const browserLower = browser.toLowerCase();
  const current = browserOptions.find(item =>
    browserLower.includes(item.value)
  );

  const IconComponent = current ? current.icon : DefaultBrowserIcon;

  // 直接返回渲染结果
  return h('span',
    {
      class: ['flex', 'items-center', center ? 'justify-center' : '']
    },
    [
      h(IconComponent),
      h('span',
        {
          style: { marginLeft: '5px' }
        },
      )
    ]
  );
}
export function renderBrowserIcon(browser: string, center = false) {
  if (!browser) {
    return;
  }
  const current = browserOptions.find((item) =>
    browser.toLocaleLowerCase().includes(item.value),
  );
  const icon = current ? current.icon : DefaultBrowserIcon;
  return renderIconSpan(icon, browser, center, '5px');
}
/**
 * 渲染最后登录时间
 * @param value 时间值
 * @returns VNode
 */
export function renderTimeAgoH(value: string) {
  if (!value) {
    return h('span',
      {
        class: 'text-orange-500'
      },
      '从未登录过'
    );
  }

  // 设置为中文显示
  dayjs.locale('zh-cn');

  // 计算距今时间差（秒）
  const diffSeconds = dayjs().diff(dayjs(value), 'second');

  // 转换为人性化时间显示
  const diffText = dayjs.duration(diffSeconds, 'seconds').humanize();

  return h('div',
    {
      class: 'flex gap-1'
    },
    [
      // 显示具体时间

      // 显示相对时间
      h(Tag,
        {
          bordered: false,
          color: 'cyan'
        },
        {
          default: () => `${diffText}前`
        }
      ),
      value,
    ]
  );
}
