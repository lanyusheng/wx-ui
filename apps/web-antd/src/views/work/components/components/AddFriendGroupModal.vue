<script setup lang="ts">
import type { IUpdateSysUserRequest, SysUser } from '#/api/core/sys/user/model.d';

import { useVbenModal, z } from '@vben/common-ui';
import { Col, Input, message, Row } from "ant-design-vue";
import { useVbenForm } from '#/adapter/form';
import { externalSysUserResetPwd,initChatConversation,groupList,batchSetGroup  } from '#/api';
import { Description, useDescription } from '#/components/description';
import {$t} from "@vben/locales";
import { useAppConfig } from '@vben/hooks';
import { sm2 } from 'sm-crypto';
const { sm2PublicKey } = useAppConfig(import.meta.env, import.meta.env.PROD);
const emit = defineEmits<{ reload: [] }>();

import addGroupModal from "#/views/work/components/components/AddGroupModal.vue";
const [AddGroupModal, addGroupModalApi] = useVbenModal({
  connectedComponent: addGroupModal,
});
async function handleAddGroupModal(record: SysUser) {

  addGroupModalApi.setData({  });
  addGroupModalApi.open();
}



const [BasicModal, modalApi] = useVbenModal({
  onCancel: handleCancel,
  onConfirm: handleSubmit,
  onOpenChange: handleOpenChange,
});

const [registerDescription, { setDescProps }] = useDescription({
  column: 1,
  schema: [
    // {
    //   field: 'uid',
    //   label: $t('坐席号'),
    // },
  ],
});






const [BasicForm, formApi] = useVbenForm({
  schema: [
    // {
    //   component: 'Input',
    //   dependencies: {
    //     show: () => false,
    //     triggerFields: [''],
    //   },
    //   fieldName: 'uid',
    //   label: '用户ID',
    //   rules: 'required',
    // },
    {
      component: 'Select',
      fieldName: 'groupId',
      label: '联系人分组',
      rules: 'required',

    },
  ],
  showDefaultActions: false,
  commonConfig: {
    formItemClass: 'col-span-2',
    labelWidth: 90,
    componentProps: {
      class: 'w-full mt-2',
    },
  },
});


/**
 *
 * 初始化分组
 * */
async function setupFriendGroupOptions() {
  const listResp = await groupList({
    page: 1,
    pageSize: 10000,
  });
  //console.log("setupGroupListOptions",listResp)
  const options = listResp.map((item) => ({
    label: item.groupName,
    value: item.id,
  }));
  // options.unshift({
  //   label: item.groupName,
  //   value: item.id,
  // })

  const placeholder = options.length > 0 ? '请选择' : '暂无分组';
  formApi.updateSchema([
    {
      componentProps: { options, placeholder },
      fieldName: 'groupId',
      wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
    },
  ]);
}


async function handleOpenChange(open: boolean) {
  if (!open) {
    return null;
  }
  await setupFriendGroupOptions();
  const record = modalApi.getData() as { record: SysUser };
  setDescProps({ data: record }, true);
  await formApi.setValues({ id: record.id,uid: record.uid,payload:{
      of:null,
      noadd:true
    } });
}

async function handleSubmit() {
  try {
    modalApi.modalLoading(true);
    const { valid } = await formApi.validate();
    if (!valid) {
      return;
    }
    const record = modalApi.getData() as { record: SysUser };
    const data = await formApi.getValues();
    // data.passwordNew = sm2.doEncrypt(data.passwordNew, sm2PublicKey);
    data.ids=record.ids;
    let result=await batchSetGroup(data as IUpdateSysUserRequest);
    emit('reload');
    message.success($t('page.操作成功'));
    handleCancel();
    return;

  } catch (error) {
    console.error(error);
  } finally {
    modalApi.modalLoading(false);
  }
}

async function handleCancel() {
  modalApi.close();
  await formApi.resetForm();
}
</script>

<template>
  <BasicModal
    :close-on-click-modal="false"
    :fullscreen-button="false"
    :title="$t('加入分组')"
  >
    <div class="flex flex-col gap-[12px]">
      <Row :gutter="8">
        <Col :span="12">
          <div class="flex gap-3 items-center align--center h-full ml-6 cursor-pointer" @click="handleAddGroupModal">
            <span class="icon-btn icon-[material-symbols--add-circle-outline] text-2xl cursor-pointer" @click="handleAddFriendGroupModal"></span>
            创建新的分组
          </div>
        </Col>
      </Row>
      <BasicForm />

      <AddGroupModal @reload="setupFriendGroupOptions" @reloadGroup="emit('reload');"/>


    </div>
  </BasicModal>
</template>
