<script setup lang="ts">
import type { IUpdateSysUserRequest, SysUser } from '#/api/core/sys/user/model.d';

import { useVbenModal, z } from '@vben/common-ui';
import { message } from 'ant-design-vue';
import { useVbenForm } from '#/adapter/form';
import { addressBookGroups, initChatConversation,rdInitChatConversation } from "#/api";
import { Description, useDescription } from '#/components/description';
import {$t} from "@vben/locales";
import { useAppConfig } from '@vben/hooks';
import { sm2 } from 'sm-crypto';
const { sm2PublicKey } = useAppConfig(import.meta.env, import.meta.env.PROD);
const emit = defineEmits<{ reload: [] }>();

const [BasicModal, modalApi] = useVbenModal({
  onCancel: handleCancel,
  onConfirm: handleSubmit,
  onOpenChange: handleOpenChange,
});
import {useChatStore} from '#/store/chat'
const chatStore = useChatStore()
const [registerDescription, { setDescProps }] = useDescription({
  column: 1,
  schema: [
    {
      field: 'uid',
      label: $t('坐席号'),
    },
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
      component: 'Switch',
      fieldName: 'isRandom',
      label: '是否随机添加',
      rules: 'required',
      defaultValue:false
    },

    {
      component: 'Input',
      fieldName: 'payload.of',
      label: '手机号',
      rules: 'required',
      dependencies: {
        show: (val) => {
          if(val.isRandom){
            return false;
          }else {
            return true;
          }

        },
        triggerFields: ['isRandom'],
        // trigger:'change',
      },
    },

    {
      component: 'Input',
      fieldName: 'text',
      label: '打招呼内容',
      rules: 'required',
    },

    {
      component: 'Select',
      // componentProps: {
      //   options: sourceLanguageOptions,
      // },
      wrapperClass:'w-full ',
      formItemClass:'col-span-2 w-full',
      controlClass:'col-span-2 w-full',
      fieldName: 'payload.datagroupid',
      label: $t('联系人仓储'),
      rules: 'required',
      dependencies: {
        show: (val) => {
          if(val.isRandom){
            return true;
          }else {
            return false;
          }
        },
        triggerFields: ['isRandom'],
      },
    },
    {
      component: 'Switch',
      fieldName: 'payload.noadd',
      label: '特殊通道',
      rules: 'required',
      defaultValue:true
    },
  ],
  showDefaultActions: false,
  commonConfig: {
    // formItemClass: "col-span-2 ",
    labelWidth: 100,
    // componentProps: {
    //   class: "w-full mt1"
    // },
  },
});

async function setupAddressBookGroups() {
  const list = await addressBookGroups({
    page: 1,
    pageSize: 100000
  });
  const options = list.map((item) => ({
    label: item.label,
    value: item.id
  }));
  formApi.updateSchema([
    {
      componentProps: {
        optionFilterProp: "label",
        optionLabelProp: "label",
        options,
        showSearch: true
      },
      fieldName: "payload.datagroupid"
    }
  ]);
}


async function handleOpenChange(open: boolean) {
  if (!open) {
    return null;
  }
  await setupAddressBookGroups();
  const record = modalApi.getData() as { record: SysUser };
  setDescProps({ data: record }, true);
  await formApi.setValues({ id: record.id,uid: record.uid,payload:{
      of:null,
      noadd:true
    } });
}
import { useChatWindowStore } from '#/store/chatWindow'
import { nextTick } from "vue";
import { sourceLanguageOptions } from "#/views/whatsapp/accoutConfig/data";
const chatWindowStore = useChatWindowStore()
async function handleSubmit() {
  try {
    modalApi.modalLoading(true);
    const { valid } = await formApi.validate();
    if (!valid) {
      return;
    }
    const record = modalApi.getData() as { record: SysUser };
    const data = await formApi.getValues();
    let  dataTemp = JSON.parse(JSON.stringify(data));
    // data.passwordNew = sm2.doEncrypt(data.passwordNew, sm2PublicKey);
    dataTemp.uid=record.uid;
    let result={}
    if(!data.isRandom){
      result=await initChatConversation(dataTemp as IUpdateSysUserRequest);
      console.log("添加好友返回",result)
      if(result.success){
        // chatWindowStore.createNewChat({
        //   uid:dataTemp.uid,
        //   contactId:dataTemp.payload.of
        // })

        emit('reload');
        message.success($t('page.操作成功'));
        handleCancel();


        //主动初始化好友
        chatStore.initializeContacts();

        //
        let newChat=await chatWindowStore.createNewChat({
          uid:dataTemp.uid,
          contactId:dataTemp.payload.of
        })

        console.log("newChat",newChat);
        //主动发送消息
        chatWindowStore.sendMessage(newChat.packedid, {
          text: dataTemp.text,
          trtext: null,
          trText: null,
        });
        // await chatWindowStore.initChatList()

        return;
      }
    }else {
      delete dataTemp.payload.of;
      // delete dataTemp.payload.noadd;
       result=await rdInitChatConversation(dataTemp as IUpdateSysUserRequest);
      console.log("添加好友返回",result)
      if(result.success){
        emit('reload');
        message.success($t('page.操作成功'));
        handleCancel();
        //主动初始化好友
        chatStore.initializeContacts();

        //
       let newChat=await chatWindowStore.createNewChat({
          uid:dataTemp.uid,
          contactId:result.data.contactId
        })
        console.log("newChat",newChat);
        //主动发送消息
        chatWindowStore.sendMessage(newChat.packedid, {
          text: dataTemp.text,
          trtext: null,
          trText: null,
        });


        return;
      }
    }

    message.error(result.errmsg|| $t('page.操作失败'))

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
    :title="$t('添加联系人')"
  >
    <div class="flex flex-col gap-[12px]">
      <Description @register="registerDescription" />
      <BasicForm />
    </div>
  </BasicModal>
</template>
