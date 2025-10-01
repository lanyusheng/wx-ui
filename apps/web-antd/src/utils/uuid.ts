export function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0
    const v = c === 'x' ? r : (r & 0x3 | 0x8)
    return v.toString(16)
  })
}



function getDisplayText(seed: string): string {
  if (!seed) return '?'

  // 去除空格
  const trimmed = seed.trim()
  if (!trimmed) return '?'

  // 获取第一个字符
  const firstChar = trimmed.charAt(0)

  // 如果是数字，使用 "shapes" 风格替代
  if (/[0-9]/.test(firstChar)) {
    return firstChar
  }

  // 如果是英文，转换为大写
  if (/[a-zA-Z]/.test(firstChar)) {
    return firstChar.toUpperCase()
  }

  // 返回第一个字符（支持中文等其他字符）
  return firstChar
}

/**
 * 生成文字头像URL
 * @param seed - 用于生成头像的种子字符串（如：用户名、ID等）
 * @returns 返回DiceBear API的头像URL
 *
 * @example
 * const avatar = getTextAvatar('张三')  // 返回包含"张"的头像
 * const avatar = getTextAvatar('user123')  // 返回包含"U"的头像
 */
// export function getTextAvatar(seed: string): string {
//   const text = getDisplayText(seed)
//   const bgColor = bgColors[Math.floor(Math.random() * bgColors.length)]
//
//   // 如果是数字，使用 shapes 风格
//   if (/[0-9]/.test(text)) {
//     return `https://api.dicebear.com/7.x/shapes/svg?seed=${encodeURIComponent(text)}&backgroundColor=${bgColor}`
//   }
//
//   // 其他情况使用 initials 风格
//   const params = [
//     'backgroundColor=' + bgColor,
//     'bold=true',
//     'fontSize=42',
//     'chars=2'
//   ]
//
//   return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(text)}&${params.join('&')}`
// }

export function getTextAvatar(seed: string): string {
  const text = getDisplayText(seed)
  const bgColor = bgColors[Math.floor(Math.random() * bgColors.length)]

  const params = [
    'backgroundColor=' + bgColor,
    'size=128',
    'radius=50'
  ]

  return `https://api.dicebear.com/7.x/shapes/svg?seed=${encodeURIComponent(text)}&${params.join('&')}`
}
/**
 * 背景颜色列表
 * 使用柔和的颜色
 */
const bgColors = [
  '99ccff',  // 亮蓝
  'ff9933',  // 亮橙
  '99cc99',  // 亮绿
  'ff9999'   // 亮红
]


/**
 * 数组分组通用方法
 * @param array 原始数组
 * @param groupKey 分组字段名
 * @param childrenKey 子数组字段名，默认为'children'
 * @returns 分组后的数组
 *
 * @example
 * const data = [
 *   { groupId: '1', name: 'a' },
 *   { groupId: '1', name: 'b' },
 *   { groupId: '2', name: 'c' }
 * ]
 * const result = groupArrayByKey(data, 'groupId')
 * // 结果：
 * // [
 * //   { groupId: '1', children: [{ groupId: '1', name: 'a' }, { groupId: '1', name: 'b' }] },
 * //   { groupId: '2', children: [{ groupId: '2', name: 'c' }] }
 * // ]
 */
export function groupArrayByKey<T extends Record<string, any>>(
  array: T[],
  groupKey: keyof T,
  childrenKey: string = 'children'
): (T & { [key: string]: T[] })[] {
  // 使用 reduce 进行分组
  const grouped = array.reduce((acc, item) => {
    const key = item[groupKey]
    if (!acc[key]) {
      acc[key] = []
    }
    acc[key].push(item)
    return acc
  }, {} as Record<string | number, T[]>)

  // 转换为目标数组格式
  return Object.entries(grouped).map(([key, items]) => {
    // 使用第一个元素作为组的基础信息
    const baseInfo = { ...items[0] }
    // 添加 children 数组
    return {
      ...baseInfo,
      [childrenKey]: items
    }
  })
}
