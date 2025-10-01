<script setup lang="ts">
/**
 * 坐席表单抽屉组件
 * 用于新增和编辑坐席信息
 */

// 基础导入
import { computed, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';
import { $t } from '@vben/locales';
import { cloneDeep } from '@vben/utils';

// 表单相关
import { useVbenForm } from '#/adapter/form';
import { externalAiRoleAdd, externalSysUserBaseInfo } from '#/api';

import { formDrawerSchema } from './data';

// 定义事件
const emit = defineEmits<{
  reload: [];
}>();

/**
 * 状态管理
 */
const isUpdate = ref(false);
const title = computed(() => {
  return isUpdate.value ? $t('page.编辑') : $t('page.新增');
});

/**
 * 表单初始化
 */
const [BasicForm, formApi] = useVbenForm({
  commonConfig: {
    formItemClass: 'col-span-2',
    labelWidth: 100,
    componentProps: {
      class: 'w-full',
    },
  },
  schema: formDrawerSchema(),
  showDefaultActions: false,
  wrapperClass: 'grid-cols-2',
});

/**
 * 初始化下拉选项
 * TODO: 当前未使用，根据需要启用
 */
async function setupPackageSelect() {
  const tenantPackageList = await packageSelectList();
  const options = tenantPackageList.map((item) => ({
    label: item.packageName,
    value: item.packageId,
  }));

  formApi.updateSchema([
    {
      componentProps: {
        optionFilterProp: 'label',
        optionLabelProp: 'label',
        options,
        showSearch: true,
      },
      fieldName: 'packageId',
    },
  ]);
}

/**
 * 抽屉初始化
 */
const formData = ref({});
const [BasicDrawer, drawerApi] = useVbenDrawer({
  onCancel: handleCancel,
  onConfirm: handleConfirm,
  async onOpenChange(isOpen) {
    if (!isOpen) return null;

    try {
      drawerApi.drawerLoading(true);
      const { id } = drawerApi.getData() as { id?: number | string };
      isUpdate.value = !!id;

      // 编辑模式下加载数据
      if (isUpdate.value && id) {
        let record = await externalSysUserBaseInfo(id);
        record = drawerApi.getData();
        formData.value = record;
        await formApi.setValues(record);
      }

      // 更新表单字段属性
      formApi.updateSchema([
        {
          fieldName: 'id',
          componentProps: {
            disabled: isUpdate.value,
          },
        },
      ]);
    } catch (error) {
      console.error('初始化抽屉失败:', error);
    } finally {
      drawerApi.drawerLoading(false);
    }
  },
});

/**
 * 处理表单提交
 */
async function handleConfirm() {
  try {
    drawerApi.drawerLoading(true);

    // 表单验证
    const { valid } = await formApi.validate();
    if (!valid) return;

    // 获取表单数据并提交
    const data = cloneDeep(await formApi.getValues());
    await externalAiRoleAdd(
      isUpdate.value ? { ...formData.value, ...data } : data,
    );

    // 提交成功后的处理
    emit('reload');
    await handleCancel();
  } catch (error) {
    console.error('提交表单失败:', error);
  } finally {
    drawerApi.drawerLoading(false);
  }
}

/**
 * 处理取消操作
 */
async function handleCancel() {
  drawerApi.close();
  await formApi.resetForm();
}
</script>

<template>
  <BasicDrawer :close-on-click-modal="false" :title="title" class="w-[600px]">
    <BasicForm />
  </BasicDrawer>
</template>

<style lang="scss" scoped>
:deep(.ant-divider) {
  margin: 8px 0;
}
</style>
