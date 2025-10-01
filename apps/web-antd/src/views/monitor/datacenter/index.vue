<script setup lang="ts">
import { onMounted, reactive, ref, onUnmounted } from 'vue';

import * as echarts from 'echarts';
import dayjs from 'dayjs';

import {
  getAccountBIApi,
  getAcountAreaCodeApi,
  getBatchSendBIApi,
  getReplyCountBIApi,
  getReplyLteBIApi,
} from '#/api/core/globalStatistic';

// 导入 DatePicker 组件
import { DatePicker, InputNumber, Spin, Card, Tooltip, Select, SelectOption } from 'ant-design-vue';
import type { RangePickerProps } from 'ant-design-vue/es/date-picker';
import { useDebounceFn } from '@vueuse/core';

// 全局定义响应式变量
const accountAreaCodeRes = ref([]);
const loading = reactive({
  chart1: true,
  chart2: true,
  chart3: true,
});

const lineChartRef = ref();
// const accountAreaCodeRef = ref();
const accountStatisticsRef = ref();
const replyCountRef = ref();

// 定义统一的颜色方案
const chartColors = {
  primary: '#409EFF',    // 蓝色 - 用于"上号"
  danger: '#FF4D4F',     // 红色 - 用于"异常"
  warning: '#FF9800',    // 橙色 - 用于"群发"
  success: '#67C23A',    // 绿色
  purple: '#722ED1',     // 紫色
};

// 账号统计
const lineChartOption = ref({
  grid: {
    top: 60,
    left: 30,
    right: 50, // 增加右侧空间
    bottom: 50,
    containLabel: true,
  },
  tooltip: {
    trigger: 'axis',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderColor: '#eee',
    borderWidth: 1,
    textStyle: {
      color: '#666',
    },
  },
  xAxis: {
    name: '时间',
    nameLocation: 'center', // 将名称放在轴的中间
    nameGap: 35, // 调整名称与轴的距离
    boundaryGap: false,
    type: 'category',
    data: [],
    splitLine: {
      show: true,
      lineStyle: {
        type: 'dashed',
        color: '#E5E7EB',
      },
    },
  },
  yAxis: [
    {
      type: 'value',
      name: '数量',
      splitLine: {
        show: true,
        lineStyle: {
          type: 'dashed',
          color: '#E5E7EB',
        },
      },
    },
  ],
  series: [
    {
      name: '总上号',
      type: 'line',
      symbol: 'none',
      stack: '加速度',
      smooth: true,
      label: {
        show: true,
        position: 'inside',
        formatter(data) {
          return data.value;
        },
      },
      lineStyle: {
        width: 1,
        color: chartColors.primary,
      },
      areaStyle: {
        opacity: 0.1,
        color: chartColors.primary,
      },
      data: [],
    },
    {
      name: '总异常',
      type: 'line',
      symbol: 'none',
      smooth: true,
      lineStyle: {
        width: 1,
        color: chartColors.danger,
      },
      areaStyle: {
        opacity: 0.1,
        color: chartColors.danger,
      },
      data: [],
    },
    {
      name: '群发总数',
      type: 'bar',
      symbol: 'none',
      itemStyle: {
        color: chartColors.warning,
        normal: {
          barBorderRadius: [50, 50, 0, 0],
        },
      },
      data: [],
    },
    {
      name: '群发成功',
      type: 'bar',
      symbol: 'none',
      itemStyle: {
        color: chartColors.success,
        normal: {
          barBorderRadius: [50, 50, 0, 0],
        },
      },
      data: [],
    },
    {
      name: '群发失败',
      type: 'bar',
      symbol: 'none',
      itemStyle: {
        color: chartColors.danger,
        normal: {
          barBorderRadius: [50, 50, 0, 0],
        },
      },
      data: [],
    },
  ],
});

// 拥有账号分布
const accountAreaCodeOption = ref({
  tooltip: {
    trigger: 'item',
    formatter: (params) => {
      const percent = ((params.data.value / params.data.total) * 100).toFixed(2);
      return `${params.name}<br/>数量：${params.data.value}个<br/>占比：${percent}%`;
    }
  },
  grid: {
    top: '80px',
    bottom: '120px',
    left: '5%',
    right: '5%',
    containLabel: true,
    width: '200%'  // 设置为容器宽度的两倍
  },
  dataZoom: [{
    type: 'slider',
    show: true,
    xAxisIndex: [0],
    bottom: 20,
    height: 20,
    start: 0,
    end: 50,  // 默认显示前50%的数据
    borderColor: 'transparent',
    backgroundColor: '#f5f5f5',
    fillerColor: 'rgba(83, 157, 255, 0.2)',
    handleStyle: {
      color: '#539dff',
      borderColor: '#539dff'
    },
    moveHandleStyle: {
      color: '#539dff'
    },
    selectedDataBackground: {
      lineStyle: {
        color: '#539dff'
      },
      areaStyle: {
        color: '#539dff'
      }
    }
  }, {
    type: 'inside',  // 启用内部缩放
    xAxisIndex: [0],
    start: 0,
    end: 50,
    zoomOnMouseWheel: 'shift'  // 按住shift键滚动鼠标滚轮时缩放
  }],
  xAxis: {
    type: 'category',
    data: [],
    axisLabel: {
      interval: 0,
      rotate: 45,
      formatter: (value) => {
        return value.split('[')[0];
      },
      fontSize: 12,
      color: '#666',
      margin: 20
    },
    axisTick: {
      show: false
    },
    axisLine: {
      show: false
    }
  },
  yAxis: {
    type: 'value',
    splitLine: {
      lineStyle: {
        type: 'dashed',
        color: '#E5E7EB'
      }
    },
    axisLabel: {
      formatter: '{value}个'
    }
  },
  series: [{
    type: 'scatter',
    symbolSize: function (data) {
      // 调整气泡大小计算方式，使大小差异更合理
      return Math.sqrt(data) * 4 + 10;
    },
    label: {
      show: true,
      position: 'top',
      formatter: '{@value}个',
      fontSize: 12,
      color: '#666',
      distance: 5
    },
    itemStyle: {
      color: function (params) {
        // 根据数值大小设置不同的颜色深度
        const value = params.data.value;
        const max = Math.max(...accountAreaCodeRes.value.map(item => item.value));
        const opacity = 0.3 + (value / max) * 0.5;
        return new echarts.graphic.RadialGradient(0.5, 0.5, 1, [{
          offset: 0,
          color: `rgba(83, 157, 255, ${opacity + 0.2})`
        }, {
          offset: 1,
          color: `rgba(83, 157, 255, ${opacity})`
        }]);
      },
      borderColor: '#539dff',
      borderWidth: 1,
      shadowBlur: 10,
      shadowColor: 'rgba(83, 157, 255, 0.3)'
    },
    data: []
  }]
});

// 新增/异常/群发统计
const accountStatisticsOption = ref({
  grid: {
    top: 60,
    left: 30,
    right: 50,
    bottom: 50,
    containLabel: true,
  },
  tooltip: {
    trigger: 'axis',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderColor: '#eee',
    borderWidth: 1,
    textStyle: {
      color: '#666',
    },
  },
  legend: {
    data: ['上号', '异常', '群发'],
    top: 20,
    textStyle: {
      color: '#666',
    },
    itemStyle: {
      borderWidth: 0,
    },
  },
  xAxis: {
    name: '时间',
    nameLocation: 'center', // 将名称放在轴的中间
    nameGap: 35, // 调整名称与轴的距离
    boundaryGap: false,
    type: 'category',
    data: [],
    splitLine: {
      show: true,
      lineStyle: {
        type: 'dashed',
        color: '#E5E7EB',
      },
    },
  },
  yAxis: [
    {
      type: 'value',
      name: '数量',
      splitLine: {
        show: true,
        lineStyle: {
          type: 'dashed',
          color: '#E5E7EB',
        },
      },
    },
  ],
  series: [
    {
      name: '上号',
      type: 'line',
      symbol: 'circle',
      symbolSize: 6,
      itemStyle: {
        color: chartColors.primary,
      },
      lineStyle: {
        width: 2,
        color: chartColors.primary,
      },
      areaStyle: {
        opacity: 0.1,
        color: chartColors.primary,
      },
      data: [],
    },
    {
      name: '异常',
      type: 'line',
      symbol: 'circle',
      symbolSize: 6,
      itemStyle: {
        color: chartColors.danger,
      },
      lineStyle: {
        width: 2,
        color: chartColors.danger,
      },
      areaStyle: {
        opacity: 0.1,
        color: chartColors.danger,
      },
      data: [],
    },
    {
      name: '群发',
      type: 'line',
      symbol: 'circle',
      symbolSize: 6,
      itemStyle: {
        color: chartColors.warning,
      },
      lineStyle: {
        width: 2,
        color: chartColors.warning,
      },
      areaStyle: {
        opacity: 0.1,
        color: chartColors.warning,
      },
      data: [],
    },
  ],
});

// 新增响应式变量
const replyCountOption = ref({
  title: {
    text: '统计趋势',
    left: 'center',
    top: 20,
    textStyle: {
      fontSize: 16,
      color: '#333'
    }
  },
  tooltip: {
    trigger: 'axis',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderColor: '#eee',
    borderWidth: 1,
    textStyle: {
      color: '#666'
    }
  },
  grid: {
    top: 80,
    left: '3%',
    right: '4%',
    bottom: '60px', // 减小底部间距
    containLabel: true
  },
  xAxis: {
    type: 'category',
    data: [],
    axisLabel: {
      formatter: (value: string) => dayjs(value).format('MM-DD'),
      margin: 14, // 增加标签与轴的距离
      rotate: 0 // 确保标签水平显示
    }
  },
  yAxis: {
    type: 'value',
    name: '回复数量',
    splitLine: {
      lineStyle: {
        type: 'dashed'
      }
    }
  },
  dataZoom: [{
    type: 'slider',
    show: true,
    bottom: 5, // 调整滑块位置
    height: 20,
    start: 0,
    end: 100,
    left: '15%', // 增加左侧边距
    right: '15%', // 增加右侧边距
    borderColor: 'transparent',
    backgroundColor: '#f5f5f5',
    fillerColor: 'rgba(83, 157, 255, 0.2)',
    handleStyle: {
      color: '#539dff',
      borderColor: '#539dff'
    },
    moveHandleStyle: {
      color: '#539dff'
    },
    textStyle: {
      color: '#666'
    },
    handleIcon: 'M10.7,11.9v-1.3H9.3v1.3c-4.9,0.3-8.8,4.4-8.8,9.4c0,5,3.9,9.1,8.8,9.4v1.3h1.3v-1.3c4.9-0.3,8.8-4.4,8.8-9.4C19.5,16.3,15.6,12.2,10.7,11.9z M13.3,24.4H6.7V23h6.6V24.4z M13.3,19.6H6.7v-1.4h6.6V19.6z',
    handleSize: '80%'
  }],
  series: [{
    name: '回复总量',
    type: 'line',
    smooth: true,
    symbol: 'circle',
    symbolSize: 6,
    data: [],
    itemStyle: {
      color: '#539dff'
    },
    areaStyle: {
      color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{
        offset: 0,
        color: 'rgba(83, 157, 255, 0.3)'
      }, {
        offset: 1,
        color: 'rgba(83, 157, 255, 0.1)'
      }])
    }
  }]
});

// 修改第二个图表的配置
const replyLteOption = ref({
  title: {
    text: '统计趋势',
    left: 'center',
    top: 20,
    textStyle: {
      fontSize: 16,
      color: '#333'
    }
  },
  tooltip: {
    trigger: 'axis',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderColor: '#eee',
    borderWidth: 1,
    textStyle: {
      color: '#666'
    }
  },
  legend: {
    data: [],
    bottom: 40
  },
  grid: {
    top: 80,
    left: '3%',
    right: '4%',
    bottom: '60px',
    containLabel: true
  },
  xAxis: {
    type: 'category',
    data: [],
    axisLabel: {
      formatter: (value: string) => dayjs(value).format('MM-DD'),
      margin: 14, // 增加标签与轴的距离
      rotate: 0 // 确保标签水平显示
    }
  },
  yAxis: {
    type: 'value',
    name: '会话数量',
    splitLine: {
      lineStyle: {
        type: 'dashed'
      }
    }
  },
  dataZoom: [{
    type: 'slider',
    show: true,
    bottom: 5,
    height: 20,
    start: 0,
    end: 100,
    left: '15%',
    right: '15%',
    borderColor: 'transparent',
    backgroundColor: '#f5f5f5',
    fillerColor: 'rgba(83, 157, 255, 0.2)',
    handleStyle: {
      color: '#539dff',
      borderColor: '#539dff'
    },
    moveHandleStyle: {
      color: '#539dff'
    },
    textStyle: {
      color: '#666'
    }
  }],
  series: []
});

// 新增响应式变量
const replyLteRef = ref();
const replyLteHistoryData = ref<any[]>([]);
const isLoadingLte = ref(false);

const lteOptions = [
  { label: '1回', value: 1 },
  { label: '2回', value: 2 },
  { label: '3回', value: 3 },
  { label: '4回', value: 4 },
  { label: '4回+', value: 5 }
];

// 修改 lteValue 的默认值为 0 或 undefined
const lteValue = ref<number | undefined>(undefined);

// 分别为两个图表创建日期范围变量
const replyCountDateRange = ref<[dayjs.Dayjs, dayjs.Dayjs]>([null, null]);
const replyLteDateRange = ref<[dayjs.Dayjs, dayjs.Dayjs]>([null, null]);

// 修改日期选择限制函数
// const disabledDate: RangePickerProps['disabledDate'] = (current) => {
// };

const disabledDate1 = (current) => {
  // 禁用未来的日期
  if (current && current.isAfter(dayjs(), 'day')) {
    return true;
  }
  if (!replyCountDateRange.value || replyCountDateRange.value.length === 0) {
    return false;
  }
  const diffDate = current.diff(replyCountDateRange.value[0], 'days');
  return Math.abs(diffDate) > 14;
};

const onCalendarChange = (val) => {
  replyCountDateRange.value = val;
};

const onCalendarChange2 = (val) => {
  replyLteDateRange.value = val;
};

const disabledDate2 = (current) => {
  // 禁用未来的日期
  if (current && current.isAfter(dayjs(), 'day')) {
    return true;
  }
  if (!replyLteDateRange.value || replyLteDateRange.value.length === 0) {
    return false;
  }
  const diffDate = current.diff(replyLteDateRange.value[0], 'days');
  return Math.abs(diffDate) > 14;
};

// 修改日期范围变化的处理函数
const handleReplyCountRangeChange = async (dates: [dayjs.Dayjs, dayjs.Dayjs]) => {
  if (!dates || !dates[0] || !dates[1]) return;

  try {
    loading.chart1 = true;
    // 确保使用 dayjs 包装日期对象
    const endDate = dayjs(dates[1]).format('YYYY-MM-DD');
    const days = dayjs(dates[1]).diff(dayjs(dates[0]), 'day') + 1;

    historyData = await fetchDateRangeData(endDate, days);
    updateChartData(historyData);
  } catch (error) {
    console.error('Error updating reply count data:', error);
  } finally {
    loading.chart1 = false;
  }
};

const handleReplyLteRangeChange = async (dates: [dayjs.Dayjs, dayjs.Dayjs]) => {
  if (!dates || !dates[0] || !dates[1]) return;

  try {
    loading.chart2 = true;
    const endDate = dayjs(dates[1]).format('YYYY-MM-DD');
    const days = dayjs(dates[1]).diff(dayjs(dates[0]), 'day') + 1;

    replyLteHistoryData.value = await fetchLteDateRangeData(endDate, days);
    updateLteChartData(replyLteHistoryData.value);

    // 重置滑块位置以显示完整数据范围
    const chart = echarts.getInstanceByDom(replyLteRef.value);
    if (chart) {
      chart.dispatchAction({
        type: 'dataZoom',
        start: 0,
        end: 100
      });
    }
  } catch (error) {
    console.error('Error updating reply lte data:', error);
  } finally {
    loading.chart2 = false;
  }
};


// 修改获取数据的函数，使用传入的 lteValue
const fetchLteDateRangeData = async (startDate: string, days: number) => {
  const dates = Array.from({ length: days }, (_, i) => {
    return dayjs(startDate).subtract(i, 'day').format('YYYY-MM-DD');
  }).reverse();

  const promises = dates.map(date =>
    getReplyLteBIApi({ date, lte: 4 }).then(res => {
      return {
        date,
        values: res
      }
    })
  );

  return Promise.all(promises);
};

// 更新第二个图表数据
const updateLteChartData = (newData: any[]) => {
  if (!replyLteRef.value) {
    console.warn('Reply LTE chart reference is not available');
    return;
  }

  const dates = newData.map(item => item.date);
  const selectedLte = lteValue.value;

  // 使用 lteOptions 生成所有图例和系列数据
  const seriesData = lteOptions.map(option => ({
    name: option.label,
    type: 'line',
    smooth: true,
    symbol: 'circle',
    symbolSize: 6,
    data: newData.map(item => item.values[option.value - 1] || 0),
    itemStyle: {
      color: getSeriesColor(option.value)
    },
    areaStyle: {
      opacity: 0.1,
      color: getSeriesColor(option.value)
    },
    lineStyle: {
      width: 2,
      // 如果没有选择值，显示所有线条；如果有选择值，只显示选中的线条
      opacity: selectedLte === undefined ? 1 : (option.value === selectedLte ? 1 : 0)
    },
    emphasis: {
      focus: 'series'
    }
  }));

  // 更新图表配置
  replyLteOption.value = {
    ...replyLteOption.value,
    legend: {
      data: lteOptions.map(option => option.label),
      bottom: 40,
      selected: lteOptions.reduce((acc, option) => {
        // 如果没有选择值，显示所有图例；如果有选择值，只显示选中的图例
        acc[option.label] = selectedLte === undefined ? true : (option.value === selectedLte);
        return acc;
      }, {})
    },
    xAxis: {
      ...replyLteOption.value.xAxis,
      data: dates
    },
    series: seriesData
  };

  const chart = echarts.getInstanceByDom(replyLteRef.value);
  if (chart) {
    chart.setOption(replyLteOption.value, true);
  }
};

// 获取系列颜色的辅助函数
const getSeriesColor = (index: number) => {
  const colors = [
    '#FF9800', // 橙色
    '#2196F3', // 蓝色
    '#4CAF50', // 绿色
    '#9C27B0', // 紫色
    '#E91E63', // 粉色
    '#FF5722'  // 深橙色
  ];
  return colors[(index - 1) % colors.length];
};

// 修改 handleLteDataZoom 函数
const handleLteDataZoom = async (params: any) => {
  // 不再执行任何数据加载操作
  // 仅用于同步日期范围的显示
  if (!replyLteDateRange.value || !replyLteDateRange.value[0] || !replyLteDateRange.value[1]) return;

  const totalDays = replyLteHistoryData.value.length;
  const startIndex = Math.floor((params.start / 100) * totalDays);
  const endIndex = Math.ceil((params.end / 100) * totalDays);

  // 更新日期范围
  if (replyLteHistoryData.value[startIndex] && replyLteHistoryData.value[endIndex - 1]) {
    replyLteDateRange.value = [
      dayjs(replyLteHistoryData.value[startIndex].date),
      dayjs(replyLteHistoryData.value[endIndex - 1].date)
    ];
  }
};

// 获取指定日期范围的数据
const fetchDateRangeData = async (startDate: string, days: number) => {
  const dates = Array.from({ length: days }, (_, i) => {
    return dayjs(startDate).subtract(i, 'day').format('YYYY-MM-DD');
  }).reverse();

  const promises = dates.map(date =>
    getReplyCountBIApi({ date }).then(res => {
      return {
        date,
        value: res
      }
    })
  );

  return Promise.all(promises);
};

// 更新图表数据
const updateChartData = (newData: any[]) => {
  if (!replyCountRef.value) {
    console.warn('Reply count chart reference is not available');
    return;
  }

  const dates = newData.map(item => item.date);
  const values = newData.map(item => item.value);

  replyCountOption.value.xAxis.data = dates;
  replyCountOption.value.series[0].data = values;

  const chart = echarts.getInstanceByDom(replyCountRef.value);
  if (chart) {
    chart.setOption(replyCountOption.value);
    // 设置滑块位置显示所有数据
    chart.dispatchAction({
      type: 'dataZoom',
      start: 0,
      end: 100
    });
  } else {
    console.warn('Failed to get chart instance');
  }
};

// 使用 ref 来跟踪加载状态
const isLoading = ref(false);
let historyData: any[] = [];


// 修改加载更多数据的具体实现
const loadMoreData = async (chart: echarts.ECharts, start: number) => {
  try {
    isLoading.value = true;
    loading.chart1 = true;

    if (!replyCountDateRange.value || !replyCountDateRange.value[0] || !replyCountDateRange.value[1]) return;

    const startRangeDate = dayjs(replyCountDateRange.value[0]);
    const lastLoadedDate = dayjs(historyData[0].date);

    // 计算还需要加载多少天
    const daysToLoad = lastLoadedDate.diff(startRangeDate, 'day');

    // 如果已经加载到范围开始日期或更早，则不需要继续加载
    if (daysToLoad <= 0) return;

    // 确定本次需要加载的天数（不超过15天，且不超过剩余未加载的天数）
    const daysToFetch = Math.min(15, daysToLoad);

    const newData = await fetchDateRangeData(
      dayjs(lastLoadedDate).subtract(1, 'day').format('YYYY-MM-DD'),
      daysToFetch
    );

    historyData = [...newData, ...historyData];
    updateChartData(historyData);
  } catch (error) {
    console.error('Error loading more data:', error);
  } finally {
    isLoading.value = false;
    loading.chart1 = false;
  }
};

// 处理数据缩放事件
const handleDataZoom = async (params: any) => {
  const chart = echarts.getInstanceByDom(replyCountRef.value);
  if (!chart) return;

  // 确保 replyCountDateRange.value 存在且是有效的日期范围
  if (!replyCountDateRange.value || !replyCountDateRange.value[0] || !replyCountDateRange.value[1]) return;

  // 将日期值转换为 dayjs 对象
  const startDate = dayjs(replyCountDateRange.value[0]);
  const endDate = dayjs(replyCountDateRange.value[1]);

  // 只有当数据量小于选择的日期范围时才加载更多
  if (params.start < 20 && !isLoading.value && historyData.length < endDate.diff(startDate, 'day') + 1) {
    await loadMoreData(chart, params.start);
  }
};

// Initialize charts function
const initializeCharts = () => {
  const lineChart = echarts.init(lineChartRef.value);
  const accountStatisticsChart = echarts.init(accountStatisticsRef.value);
  const replyCountChart = echarts.init(replyCountRef.value);
  const replyLteChart = echarts.init(replyLteRef.value);

  // Add resize handler
  const handleResize = () => {
    // Check if chart containers exist before resizing
    if (lineChartRef.value) lineChart.resize();
    if (accountStatisticsRef.value) accountStatisticsChart.resize();
    if (replyCountRef.value) replyCountChart.resize();
    if (replyLteRef.value) replyLteChart.resize();

    // Re-render charts with current options
    lineChart.setOption(lineChartOption.value);
    accountStatisticsChart.setOption(accountStatisticsOption.value);
    replyCountChart.setOption(replyCountOption.value);
    replyLteChart.setOption(replyLteOption.value);
  };

  // Add debounced resize listener
  const debouncedResize = useDebounceFn(handleResize, 100);
  window.addEventListener('resize', debouncedResize);

  // Store cleanup function for onUnmounted
  const cleanup = () => {
    window.removeEventListener('resize', debouncedResize);
    lineChart.dispose();
    accountStatisticsChart.dispose();
    replyCountChart.dispose();
    replyLteChart.dispose();
  };

  return {
    lineChart,
    accountStatisticsChart,
    replyCountChart,
    replyLteChart,
    cleanup
  };
};

// Fetch account and batch send data
const fetchAccountData = async () => {
  try {
    loading.chart3 = true;
    const [accountRes, batchSendRes] = await Promise.all([
      getAccountBIApi(),
      getBatchSendBIApi()
    ]);

    return { accountRes, batchSendRes };
  } catch (error) {
    console.error('Error loading account data:', error);
    throw error;
  } finally {
    loading.chart3 = false;
  }
};

// Initialize reply count chart data
const initReplyCountChart = async (chart: echarts.ECharts) => {
  try {
    loading.chart1 = true;
    // 默认显示最近7天的数据
    const endDate = dayjs();
    const startDate = endDate.subtract(6, 'day');
    replyCountDateRange.value = [startDate, endDate];

    historyData = await fetchDateRangeData(endDate.format('YYYY-MM-DD'), 7);
    updateChartData(historyData);
  } catch (error) {
    console.error('Error loading reply count data:', error);
    throw error;
  } finally {
    loading.chart1 = false;
  }
};

// Initialize reply LTE chart data
const initReplyLteChart = async (chart: echarts.ECharts) => {
  try {
    loading.chart2 = true;
    // 默认显示最近7天的数据
    const endDate = dayjs();
    const startDate = endDate.subtract(6, 'day');
    replyLteDateRange.value = [startDate, endDate];

    replyLteHistoryData.value = await fetchLteDateRangeData(endDate.format('YYYY-MM-DD'), 7);
    updateLteChartData(replyLteHistoryData.value);
  } catch (error) {
    console.error('Error loading reply lte data:', error);
    throw error;
  } finally {
    loading.chart2 = false;
  }
};

// Update line and statistics charts
const updateMainCharts = (charts: { lineChart: echarts.ECharts, accountStatisticsChart: echarts.ECharts },
  data: { accountRes: any[], batchSendRes: any[] }) => {
  const { accountRes, batchSendRes } = data;

  // Reset chart data arrays
  lineChartOption.value.xAxis.data = [];
  lineChartOption.value.series.forEach(series => series.data = []);
  accountStatisticsOption.value.xAxis.data = [];
  accountStatisticsOption.value.series.forEach(series => series.data = []);

  // Update with account data
  accountRes.forEach(element => {
    lineChartOption.value.xAxis.data.push(element.date);
    lineChartOption.value.series[0].data.push(element.c);
    lineChartOption.value.series[1].data.push(element.e);

    accountStatisticsOption.value.xAxis.data.push(element.date);
    accountStatisticsOption.value.series[0].data.push(element.c);
    accountStatisticsOption.value.series[1].data.push(element.e);
  });

  // Update with batch send data
  batchSendRes.forEach(element => {
    lineChartOption.value.series[2].data.push(element.c);
    lineChartOption.value.series[3].data.push(element.o);
    lineChartOption.value.series[4].data.push(element.e);
    accountStatisticsOption.value.series[2].data.push(element.c);
  });

  charts.lineChart.setOption(lineChartOption.value);
  charts.accountStatisticsChart.setOption(accountStatisticsOption.value);
};

const handleLteChange = (value: number | undefined) => {
  lteValue.value = value;
  // 直接使用当前的历史数据更新图表，不需要重新请求数据
  if (replyLteHistoryData.value && replyLteHistoryData.value.length > 0) {
    updateLteChartData(replyLteHistoryData.value);
  }
};

onMounted(async () => {
  const { lineChart, accountStatisticsChart, replyCountChart, replyLteChart, cleanup } = initializeCharts();

  try {
    const accountData = await fetchAccountData();
    updateMainCharts({ lineChart, accountStatisticsChart }, accountData);

    await Promise.all([
      initReplyCountChart(replyCountChart),
      initReplyLteChart(replyLteChart)
    ]);
  } catch (error) {
    console.error('Error initializing charts:', error);
  }

  // Store cleanup function for onUnmounted
  onUnmounted(cleanup);
});
</script>

<template>
  <div class="datacenter-container">
    <!-- 上部分三个图表 -->
    <div class="chart-row">
      <Card class="chart-card bgCon">
        <Spin class="w-full h-full" :spinning="loading.chart3">
          <div class="card-own-title text-center">
            <span class="title-text">账号运营趋势</span>
            <span class="title-desc">近30天账号运营状态分析</span>
          </div>
          <div ref="lineChartRef" class="chart-wrapper"></div>
        </Spin>
      </Card>

      <Card class="chart-card bgCon">
        <Spin class="w-full h-full" :spinning="loading.chart3">
          <div class="card-own-title  text-center">
            <span class="title-text">数据统计趋势</span>
            <span class="title-desc">近30天运营数据分析</span>
          </div>
          <div ref="accountStatisticsRef" class="chart-wrapper"></div>
        </Spin>
      </Card>
    </div>

    <!-- 下部分两个数据统计板块 -->
    <div class="chart-row">
      <Card class="chart-card bgCon">
        <Spin :spinning="loading.chart1">
          <div class="card-own-title text-center">
            <div class="flex justify-between items-center px-4">
              <span class="title-text">回复量统计</span>
              <Tooltip title="选择一个时间范围，这个范围就是最多能显示的日期范围">
                <DatePicker.RangePicker v-model:value="replyCountDateRange" :disabled-date="disabledDate1"
                  :format="'YYYY-MM-DD'" range-separator="至" value-format="YYYY-MM-DD"
                  @calendarChange="onCalendarChange" @change="handleReplyCountRangeChange" />
              </Tooltip>
            </div>
          </div>
          <div ref="replyCountRef" class="chart-wrapper"></div>
        </Spin>
      </Card>

      <Card class="chart-card bgCon">
        <Spin :spinning="loading.chart2">
          <div class="card-own-title text-center">
            <div class="flex flex-wrap justify-between items-center px-4">
              <span class="title-text">会话回复分布</span>
              <div class="flex  items-center gap-4">
                <div class="flex items-center gap-2">
                  <Tooltip title="设置需要统计的回复次数阈值">
                    <div class="flex items-center gap-2">
                      <Select v-model:value="lteValue" style="width: 100px" @change="handleLteChange"
                        placeholder="请选择回复数" allowClear>
                        <SelectOption v-for="option in lteOptions" :key="option.value" :value="option.value">
                          {{ option.label }}
                        </SelectOption>
                      </Select>
                    </div>
                  </Tooltip>
                </div>
                <Tooltip title="选择一个时间范围，这个范围就是最多能显示的日期范围">
                  <DatePicker.RangePicker v-model:value="replyLteDateRange" :disabled-date="disabledDate2"
                    :format="'YYYY-MM-DD'" range-separator="至" value-format="YYYY-MM-DD"
                    @calendarChange="onCalendarChange2" @change="handleReplyLteRangeChange" />
                </Tooltip>
              </div>
            </div>
          </div>
          <div ref="replyLteRef" class="chart-wrapper"></div>
        </Spin>
      </Card>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.datacenter-container {
  padding: 24px;
  height: calc(100vh - 88px);
  overflow-y: auto;

  /* Scrollbar styling */
  &::-webkit-scrollbar {
    width: 8px;
  }

  &::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: #ccc;
    border-radius: 4px;

    &:hover {
      background: #ccc;
    }
  }
}

.chart-row {
  display: flex;
  gap: 24px;
  height: 48%;
  margin-bottom: 24px;
  min-height: 500px;

  &:last-child {
    margin-bottom: 0;
  }
}

.chart-card {
  flex: 1;
  min-width: 600px;
  min-height: 500px;

  :deep(.ant-card-body) {
    height: 100%;
    padding: 8px;
  }

  :deep(.ant-spin-nested-loading) {
    height: 100%;

    .ant-spin-container {
      height: 100%;
    }
  }
}

.chart-wrapper {
  height: calc(100% - 80px);
  width: 100%;
  padding: 0 16px;
}

.bgCon {
  background-color: var(--bg-color);
}

.card-own-title {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 0 24px;
  margin-top: 15px;

  /* 添加左右内边距 */
}

.title-text {
  font-size: 16px;
  font-weight: 500;
  color: var(--txt-color);
  white-space: nowrap;
}

.title-desc {
  font-size: 12px;
  color: #6b7280;
}

:deep(.vben-card-header) {
  padding: 16px 24px;
  border-bottom: 1px solid #f3f4f6;
}

:deep(.vben-card-content) {
  padding: 24px;

  /* 增加卡片内容区域的内边距 */
}

.chart-container {
  overflow-x: auto;
  overflow-y: hidden;
}

/* 自定义滚动条样式 */
.chart-container::-webkit-scrollbar {
  height: 8px;
}

.chart-container::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

.chart-container::-webkit-scrollbar-thumb {
  background: #539dff;
  border-radius: 4px;
}

.chart-container::-webkit-scrollbar-thumb:hover {
  background: #4080ff;
}

/* 添加日期范围选择器样式 */
:deep(.ant-picker) {
  width: 280px;
}

:deep(.ant-picker-input) {
  font-size: 12px;
}

/* 添加输入框样式 */
:deep(.ant-input-number) {
  width: 80px;
}

/* 调整控件布局样式 */
.flex.items-center.gap-4 {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.flex.items-center.gap-2 {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
</style>
