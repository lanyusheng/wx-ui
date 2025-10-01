<script setup>
import { computed } from 'vue';

import { useChatWindowStore } from '#/store/chatWindow';

const props = defineProps({
  uid: {
    type: [String, Number],
    required: true,
  },
  contactId: {
    type: [String, Number],
    required: true,
  },
  fontSize: {
    type: [String, Number],
    default: 12,
  },
  contactPushName:{
    type: [String, Number],
    default: "",
  },
});

const chatWindowStore = useChatWindowStore();

const getDisplayName = computed(() => {
  // console.log("getDisplayName",props.contactPushName)
  const contactInfo = chatWindowStore.getContactInfo(
    props.uid,
    props.contactId,
  );

  if (contactInfo?.remarks) {
    return `(${contactInfo.remarks})`;
  } else if (props?.contactPushName) {
    return `(${props.contactPushName})`;
  } else if (contactInfo?.nickName) {
    return `(${contactInfo.nickName})`;
  }


  return '';
});
</script>

<template>
  <div class="contact-display" :style="{ fontSize: `${fontSize}px` }">
    {{ contactId }}
    {{ getDisplayName }}
  </div>
</template>

<style scoped>
.contact-display {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.4;
}
</style>
