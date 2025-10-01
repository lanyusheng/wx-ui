<script setup lang="ts">
/**
 * 坐席详情抽屉组件
 * 用于展示坐席详细信息
 */

// 基础导入
import { computed, ref,reactive } from 'vue';
import { useVbenDrawer } from '@vben/common-ui';
import { $t } from '@vben/locales';
import { cloneDeep } from '@vben/utils';

// 组件和配置导入
import { Description, useDescription } from '#/components/description';
import { descDrawerSchema } from './data';
import { useVbenForm } from '#/adapter/form';
import { externalSysUserBaseInfo } from '#/api';
import { toRaw } from 'vue'

/**
 * 描述列表配置初始化
 */
const [registerDescription, { setDescProps }] = useDescription({
  column: 1,
  labelStyle: {
    minWidth: '150px',
    width: '150px',
  },
  schema: descDrawerSchema,
});

// 定义事件
const emit = defineEmits<{
  reload: []
}>();

/**
 * 状态管理
 */
const isUpdate = ref(false);
const title = computed(() => $t('page.详情'));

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
  schema: descDrawerSchema,
  showDefaultActions: false,
  wrapperClass: 'grid-cols-2',
});

/**
 * 抽屉初始化
 */
const [BasicDrawer, drawerApi] = useVbenDrawer({
  onCancel: handleCancel,
  onConfirm: handleConfirm,
  async onOpenChange(isOpen) {
    if (!isOpen) return null;

    try {
      drawerApi.drawerLoading(true);

      // 获取详情数据
      const { id,status } = drawerApi.getData() ;
      isUpdate.value = !!id;
      //console.log("externalSysUserBaseInfo",id)
      if ( id) {
        // 加载详情数据
         const record = await externalSysUserBaseInfo(id);
        const record2 =drawerApi.getData();
        const record2Re = reactive(record2);
         // const rawRecord = toRaw(record);
          setDescProps({ data: record2});
      }

      // 更新表单字段属性
      formApi.updateSchema([
        {
          fieldName: 'packageId',
          componentProps: {
            disabled: isUpdate.value,
          },
        },
      ]);
    } catch (error) {
      console.error('加载详情数据失败:', error);
    } finally {
      drawerApi.drawerLoading(false);
    }
  },
});

/**
 * 处理确认操作
 * TODO: 当前未使用 tenantUpdate 和 tenantAdd，需要根据实际需求实现
 */
async function handleConfirm() {
  try {
    drawerApi.drawerLoading(true);

    // 表单验证
    const { valid } = await formApi.validate();
    if (!valid) return;

    // 获取表单数据并提交
    const data = cloneDeep(await formApi.getValues());
    await (isUpdate.value ? tenantUpdate(data) : tenantAdd(data));

    // 提交成功后的处理
    emit('reload');
    await handleCancel();

    // 重新加载租户信息
    // tenantStore.initTenant();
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
}
</script>

<template>
  <BasicDrawer
    :close-on-click-modal="true"
    :show-cancel-button="false"
    :show-confirm-button="false"
    :title="title"
    class="w-[600px]"
  >
    <Description @register="registerDescription" />
  </BasicDrawer>
</template>

<style lang="scss" scoped>
:deep(.ant-divider) {
  margin: 8px 0;
}
</style>
