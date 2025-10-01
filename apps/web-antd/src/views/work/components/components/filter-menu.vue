<template>
  <div class="filter-menu">
    <div class="searchBox" v-if="hasSearchOption">
      <InputSearch
        :placeholder="searchPlaceholder"
        allowClear
        @change="handleSearchChange"
      >
      </InputSearch>
    </div>
    <div class="btnBox">
      <Popover placement="rightTop" @visibleChange="handleClickChange">
        <Button :type="getButtonType()">
          全部筛选
          <DownOutlined v-if="!filterVisible" />
          <UpOutlined v-else />
        </Button>
        <template #content>
          <div class="filter-menu-modal">
            <div
              class="show-box"
              v-for="(item, index) in filterOptionsWithoutSearch"
              :key="item.value"
            >
              <div class="show-box-label">
                <span>{{ item.label }}</span>
                <Button
                  type="text"
                  style="color: #999"
                  v-if="index === 0"
                  @click="handleReset"
                  >清空</Button
                >
              </div>
              <div class="show-box-content">
                <span
                  v-for="option in item.options"
                  :key="option.value"
                  :class="{ active: option.value === filterData[item.value] }"
                  @click="handleOptionChange(item.value, option.value)"
                  class="show-option"
                  :title="option.label"
                >
                  {{ option.label }}
                </span>
              </div>
            </div>
          </div>
        </template>
      </Popover>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { InputSearch, Button, Popover } from 'ant-design-vue';
import { ref, computed, defineProps, defineEmits } from 'vue';
import { DownOutlined, UpOutlined } from '@ant-design/icons-vue';

// 定义props的类型
interface FilterOption {
  label: string;
  value: string;
  isSearch?: boolean;
  options: { label: string; value: string }[];
}

const props = defineProps({
  filterOptions: {
    type: Array as () => FilterOption[],
    default: () => [],
  },
});

const emit = defineEmits<{
  (e: 'change', data: { [key: string]: string }): void;
}>();

// 筛选器显隐
const filterVisible = ref(false);
// 筛选器数据，确保初始化为对象类型
const filterData = ref<{ [key: string]: string }>({});

// 判断是否有isSearch为true的选项
const hasSearchOption = computed(() =>
  props.filterOptions.some((item) => item.isSearch),
);

// 查找搜索选项
const findSearchOption = () =>
  props.filterOptions.find((item) => item.isSearch);

// 搜索框占位符
const searchPlaceholder = computed(() => findSearchOption()?.label || '');

// 不包含搜索项的筛选选项
const filterOptionsWithoutSearch = computed(() =>
  props.filterOptions.filter((item) => !item.isSearch),
);

// 判断是否有筛选值
const hasFilterValue = computed(() =>
  Object.values(filterData.value).some((value) => value),
);

// 判断搜索框是否有内容
const hasSearchValue = computed(() => {
  const searchOption = findSearchOption();
  return searchOption ? !!filterData.value[searchOption.value] : false;
});

// 获取按钮的类型
const getButtonType = () => {
  // 调整判断逻辑，只要有筛选值（包括搜索框和全部筛选中的内容）且筛选框未打开时，也高亮
  if (
    filterVisible.value ||
    (hasFilterValue.value &&
      !(hasSearchValue.value && !hasFilterValueOtherThanSearch()))
  ) {
    return 'link';
  }
  return 'text';
};

// 判断除搜索框外是否有其他筛选值
const hasFilterValueOtherThanSearch = () => {
  const searchOption = findSearchOption();
  const otherFilterData = { ...filterData.value };
  if (searchOption) {
    delete otherFilterData[searchOption.value];
  }
  return Object.values(otherFilterData).some((value) => value);
};

// 筛选器显隐变化
const handleClickChange = (visible: boolean) => {
  filterVisible.value = visible;
};

// 处理搜索框内容变化
const handleSearchChange = (e: any) => {
  const searchOption = findSearchOption();
  if (searchOption) {
    handleFilterChange(searchOption.value, e.target.value);
  }
};

// 处理筛选选项点击
const handleOptionChange = (key: string, value: string) => {
  handleFilterChange(key, value);
};

// 筛选器选项改变
const handleFilterChange = (key: string, value: string) => {
  // 确保 filterData.value 始终为对象类型
  filterData.value = {
    ...filterData.value,
    [key]: filterData.value[key] !== value ? value : '',
  };
  // 明确传递对象类型给 emit
  emit('change', { ...filterData.value });
};

// 筛选器清空
const handleReset = () => {
  filterData.value = {};
  emit('change', { ...filterData.value });
};
</script>

<style lang="scss" scoped>
.filter-menu {
  display: flex;
  align-items: center;
  padding: 12px 8px;
  border-radius: 0px 0px 10px 10px;

  .searchBox {
    flex: 1;
    overflow: hidden;
  }

  .btnBox {
    width: 96px;
  }
}

.filter-menu-modal {
  width: 100%;
  max-height: 400px;
  overflow-y: auto;
  color: #333333;
  display: flex;
  flex-direction: column;
  gap: 24px;

  .show-box {
    .show-box-label {
      margin-bottom: 12px;
      font-weight: bold;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .show-box-content {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px 15px;

      .show-option {
        line-height: 28px;
        text-align: center;
        border-radius: 5px;
        background: #f1f4f9;
        user-select: none;
        cursor: pointer;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        padding: 0 10px;

        &.active {
          background: hsl(var(--primary));
          color: #ffffff;

          &:hover {
            opacity: 0.65;
          }
        }
      }
    }
  }
}
</style>
