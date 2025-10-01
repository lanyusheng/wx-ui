<template>
  <div class="chat-window" style="margin-left: 10px" :style="props?.customHeight
    ? { height: `${props.customHeight}px`, overflow: 'hidden' }
    : {}
    ">
    <div class="chat-container" :class="{ 'with-panel': true }">
      <!-- 聊天主体部分 -->
      <div class="chat-main">
        <!-- 聊天头部 -->
        <div class="chat-header" v-if="false">
          <!-- <TabBar
            :tabs="[chatWindowStore.selectedChat]"
            :current-tab="chatWindowStore.selectedChat"
            @switch="handleTabSwitch"
            @close="handleTabClose"
          /> -->
        </div>
        <!-- 聊天头部 -->
        <div class="chat-header">
          <div class="flex-center">
            <div style="width: 60px; height: 60px">
              <!--              <Badge style="-->
              <!--                  width: 10px;-->
              <!--                  height: 10px;-->
              <!--                  position: absolute;-->
              <!--                  margin-top: 0;-->
              <!--                  margin-left: 5px;-->
              <!--                  z-index: 2;-->
              <!--                  border-radius: 50%;-->
              <!--                " :style="{-->
              <!--                  background:-->
              <!--                    chatWindowStore.getUidInfo(chat.uid)?.online == '在线'-->
              <!--                      ? '#00a88b!important'-->
              <!--                      : chatWindowStore.getUidInfo(chat.uid)?.online == '异常'-->
              <!--                        ? '#ff4444!important'-->
              <!--                        : '#ccc!important',-->
              <!--                }" />-->
              <ContactAvatar :uid="chat.uid" :contactId="chat.contactId" :alt="chat.name" width="55px" height="55px" />
            </div>

            <div class="customer-details ml-2">
              <div>
                <!--                <h1 style="font-size: 18px; font-weight: bolder">-->
                <!--                  {{-->
                <!--                    chatWindowStore.getUidInfo(chat.uid)?.nickName-->
                <!--                      ? `${chatWindowStore.getUidInfo(chat.uid)?.nickName}`-->
                <!--                      : ''-->
                <!--                  }}-->
                <!--                </h1>-->
                <ContactDisplay :uid="chat.uid" :contactId="chat.contactId" :contactPushName="chat.contactPushName"
                  font-size="16" />
              </div>
              <div class="flex gap-[10px] mt-[5px]" style="color: #666666">
                <span class="flex-center vertical-center mr-2 gap-[6px]" style="font-size: 13px; align-items: center">
                  <div class="flex items-center gap-1">
                    <img class="h-[14px] w-[14px]" src="./assets/customer.png" /><span>{{ chat.uid }}</span>
                  </div>
                </span>
                <span class="flex-center vertical-center gap-[6px]" style="font-size: 13px; align-items: center">
                  <div class="flex items-center gap-1">
                    <img class="h-[14px] w-[14px]" src="./assets/contact.png" />
                    <span>{{ chat.contactId }}</span>
                  </div>
                </span>
              </div>
              <!-- <MarkTag
              v-if="selectedMessage && selectedMessage.tags"
              v-model="selectedMessage.tags"
              @tag-click="handleTagClick"
              @tag-add="tag => message.success(`添加了标签: ${tag.emoji} ${tag.text}`)"
            /> -->
              <!-- <span class="mt-2">
                <Tag color="orange" v-if="chat.isChat">群聊</Tag>
                <Tag color="green" v-if="!chat.isChat">单聊</Tag>
              </span> -->
            </div>
          </div>
<!--{{props.chat.isOpenAi}}-->
          <div class="chat-actions">
<!--            <Popconfirm-->
<!--              :get-popup-container="getVxePopupContainer"-->
<!--              placement="left"-->
<!--              :title="`${!props.chat.isOpenAi?'确认开启Ai助手':'确认关闭Ai助手'}？`"-->
<!--              @confirm=""-->
<!--            >-->
<!--             -->
<!--            </Popconfirm>-->
            <button :disabled="chatStore.UidMap.get(props.chat.uid)?.online != 100"
                    :class="[(isAiOpen && !props.chat.closeAi) ? 'icon-hover' : '']" class="action-btn" title="AI设置"
                    @click.stop="handleBotAiConfigFormModal">
              <span class="icon-[material-symbols--smart-toy-outline]"></span>
            </button>

            <button v-if="
              props?.customHeight
                ? props?.showSingleBtn && false
                : true && false
            " class="action-btn" title="小窗口" @click="handleOpenChat">
              <span class="icon-[material-symbols--window-outline]"></span>
            </button>
            <button class="action-btn" title="刷新" @click.stop="refreshMessage(props.chat.packedid)">
              <span class="icon-[material-symbols--refresh]"></span>
            </button>
            <button
             v-if="isErrorShow"
              class="action-btn"
              title="展开/折叠"
              @click.stop="isShow = !isShow"
            >
              <span class="icon-[material-symbols--menu]"></span>
            </button>
          </div>
        </div>

        <!-- 顶部加载状态 -->
        <div class="messages-loading-status" v-if="
          chatWindowStore.selectedChat &&
          chatWindowStore.selectedChat.isLoadingMore
        ">
          <template v-if="chatWindowStore.selectedChat.isLoadingMore">
            <span class="loading-status">
              <span class="icon-[line-md--loading-loop] loading-icon animate-spin"></span>
              加载更多消息...
            </span>
          </template>
          <template v-else-if="chatWindowStore.selectedChat.noMoreMessages">
            <span class="no-more-text">没有更多消息了</span>
          </template>
        </div>

        <!-- 消息列表 -->
        <div class="chat-messages" @scroll="handleMessagesScroll" ref="messagesContainer">
          <div class="no-more-text flex w-full justify-center text-base text-slate-400"
            v-if="sortedMessages.length == 0">
            没有更多消息了
          </div>

          <div v-for="message in sortedMessages" :key="message.packedid">
            <div class="message font-semibold" :class="{
              sent: message.dr === 0,
              received: message.dr === 1,
              error: message.status === MessageStatus.FAILED,
              isDel: message.isDel,
            }">
              <template v-if="message.dr === 1">
                <ContactAvatar :no-border="true" width="38px" height="38px" :uid="chat.uid" :contactId="chat.contactId"
                  :alt="chat.name" />
              </template>
              <template v-if="message.dr !== 1">
                <!-- <ContactAvatar
                  :no-border="true"
                  :url="'https://unpkg.com/@vbenjs/static-source@0.1.7/source/avatar-v1.webp'"
                  class="message-my-avatar"
                  width="42px"
                  height="42px"
                  :uid="chat.uid"
                  :contactId="chat.contactId"
                  :alt="chat.name"
                /> -->
                <UidAvatar :uid="chat.uid" :contactId="chat.contactId" :alt="chat.name" width="38px" height="38px"
                  class="message-my-avatar" />
              </template>
              <div class="message-content ml-2" :class="{ error: message.status === MessageStatus.FAILED }">
                <div v-if="message.isChat && message.dr === 1" class="message-username">
                  {{
                    message.pushname
                      ? message?.pushname
                      : message.dr === 1
                        ? message.from
                        : message.to
                  }}
                </div>
                <!-- 消息操作按钮 - 1固定显示在消息中间 只有自己发的 并且是在发送成功   -->
                <div class="message-actions" v-if="
                  (message.dr === 0 &&
                    (message.status === MessageStatus.SUCCESS ||
                      message.isRead) &&
                    !message.isDel) ||
                  (isTranslateOpen &&
                    message.dr === 1 &&
                    message.payload.context.text &&
                    !message.payload.context.trtext &&
                    (message.status === MessageStatus.SUCCESS ||
                      message.isRead) &&
                    !message.isDel)
                ">
                  <Dropdown trigger="click" placement="bottom">
                    <button class="message-more-btn">
                      <span style="
                          color: #666 !important;
                          font-size: 22px !important;
                        " class="icon-[material-symbols--more-horiz]"></span>
                    </button>
                    <template #overlay>
                      <Menu>
                        <MenuItem v-if="
                          message.dr === 0 &&
                          (message.status === MessageStatus.SUCCESS ||
                            message.isRead) &&
                          !message.isDel
                        " key="reply" @click="rowClick(message, 'removeMessageAsync')">
                        <div class="flex items-center gap-[4px]">
                          <span class="icon-[material-symbols--delete-outline]"></span>
                          删除
                        </div>
                        </MenuItem>

                        <MenuItem v-if="
                          isTranslateOpen &&
                          !message.payload.context.trtext &&
                          (message.payload.type == '0' ||
                            (message.payload.context.text &&
                              message.payload.type == MessageType.IMAGE) ||
                            (message.payload.context.text &&
                              message.payload.type == MessageType.VIDEO))
                        " key="recall" @click="rowClick(message, 'tarnsMessage')">
                        <div class="flex items-center gap-[4px]">
                          <span class="icon-[material-symbols--undo]"></span>
                          翻译
                        </div>
                        </MenuItem>
                      </Menu>
                    </template>
                  </Dropdown>
                </div>
                <!-- 消息文本内容 -->
                <template v-if="message.payload.type === MessageType.TEXT">
                  <!--                <p>{{ message.payload.context.text }}</p>-->

                  <!--                {{message.payload.context}}-->
                  <!-- 如果有翻译内容，显示翻译版本 -->
                  <div v-if="message.payload.context.trtext" class="translated-message-wrapper">
                    <!-- 原文 -->
                    <div style="font-size: 14px !important">
                      {{ message.payload.context.text }}
                    </div>

                    <!-- 分隔线 -->
                    <div class="translation-divider"></div>

                    <!-- 译文 -->
                    <div class="translated-text" style="font-size: 12px">
                      {{ message.payload.context.trtext }}
                    </div>
                  </div>
                  <!-- 如果没有翻译内容，显示普通消息 -->
                  <span :class="{
                    'send-text': message.dr === 1,
                    'receive-text': message.dr === 0,
                  }" v-else style="font-size: 14px !important">{{ message.payload.context.text }}</span>
                </template>

                <template v-else-if="message.payload.type === MessageType.IMAGE">
                  <Image v-for="(url, index) in message.payload.context.imgurls" :width="120" :height="120"
                    :src="url" />

                  <!-- 原文 -->
                  <div style="font-size: 14px !important">
                    {{ message.payload.context.text }}
                  </div>

                  <!-- 分隔线 -->
                  <div class="translation-divider">
                    <!--                    <span class="divider-text">译文</span>-->
                  </div>

                  <!-- 译文 -->
                  <div class="translated-text" style="font-size: 12px">
                    {{ message.payload.context.trtext }}
                  </div>
                </template>

                <template v-else-if="message.payload.type === MessageType.VOICE">
                  <!-- 发送的语音消息 -->
                  <AudioMessagePlayer :url="message.payload.context.audiourl" :isSent="true" />
                </template>

                <template v-else-if="message.payload.type === MessageType.VIDEO">
                  <!--                <video :src="message.payload.context.videourl" controls></video>-->
                  <MessageVideoPreview :url="message.payload.context.videourl" :isSent="true" />

                  <!-- 原文 -->
                  <div style="font-size: 14px !important">
                    {{ message.payload.context.text }}
                  </div>

                  <!-- 分隔线 -->
                  <div class="translation-divider">
                    <!--                    <span class="divider-text">译文</span>-->
                  </div>

                  <!-- 译文 -->
                  <div class="translated-text" style="font-size: 12px !important">
                    {{ message.payload.context.trtext }}
                  </div>
                </template>

                <template v-else-if="message.payload.type === MessageType.LINK">
                  <a :href="message.payload.context.linkurl" target="_blank">
                    {{
                      message.payload.context.text ||
                      message.payload.context.linkurl
                    }}
                  </a>
                </template>

                <template v-else-if="message.payload.type === MessageType.CARD">
                  <!-- 联系人卡片 -->
                  <div class="contact-card">
                    <div class="contact-header">
                      <span class="contact-title">名片信息</span>
                      <i class="icon-chat"></i>
                    </div>

                    <div class="contact-info">
                      <div class="contact-row" v-if="message.payload.context.contactsname">
                        <span class="icon-[material-symbols--person-outline]"></span>
                        <span class="contact-name">{{
                          message.payload.context.contactsname
                        }}</span>
                      </div>

                      <div class="contact-row" v-if="message.payload.context.contacts">
                        <span class="icon-[material-symbols--phone-forwarded]"></span>
                        <span class="contact-phone flex-center">
                          {{ message.payload.context.contacts }}
                          <span class="icon-[material-symbols--content-copy-outline] ml-2"
                            @click="copyEvent(message.payload.context.contacts)" title="复制号码"></span>
                        </span>
                      </div>
                    </div>
                  </div>
                </template>

                <template v-else-if="message.payload.type === MessageType.BUSINESS_LINK">
                  <div class="merchant-card">
                    <div class="card-header">
                      <span class="icon-[material-symbols--store]"></span>
                      <span class="header-text">商户超链</span>
                    </div>

                    <div class="card-content">
                      <div class="merchant-info">
                        <p class="merchant-desc">
                          {{ message?.payload?.context?.text }}
                        </p>
                        <h2 class="merchant-name">
                          ID: {{ message.payload.context?.bid }}
                        </h2>
                      </div>
                    </div>
                  </div>
                </template>

                <template v-else-if="message.payload.type === MessageType.IMAGE_LINK">
                  <div class="card-msg-product">
                    <h3 class="card-title-tip">图文超链</h3>
                    <div class="card-top">
                      <div class="card-img-product">
                        <img class="card-img-product-img" :src="message.payload.context?.image" alt="商品图片" />
                      </div>
                      <div class="card-content-product">
                        <h3>{{ message.payload.context?.title }}</h3>
                        <p>{{ message.payload.context?.body }}</p>
                        <a :href="message.payload.context?.link" target="_blank"
                          style="color: #1890ff; font-size: 14px">{{ message.payload.context?.link }}
                        </a>
                      </div>
                    </div>
                    <div class="card-text-product">
                      {{ message.payload.context?.text }}
                    </div>
                  </div>
                </template>

                <!-- 音视频通话记录 -->
                <template v-else-if="
                  [MessageType.VOICE_CALL, MessageType.VIDEO_CALL].includes(
                    message.payload.type,
                  )
                ">
                  <div class="call-record">
                    <span class="call-type">
                      {{
                        message.payload.type === MessageType.VOICE_CALL
                          ? '语音'
                          : '视频'
                      }}通话
                    </span>
                    <span class="call-duration" v-if="message.payload.context.duration">
                      时长: 0:00
                    </span>
                  </div>
                </template>

                <!-- 消息状态和时间 -->
              </div>
            </div>
            <div class="message-footer" :class="{
              'sent-footer': message.dr === 0,
              'received-footer': message.dr === 1,
            }">
              <span class="time">{{
                formatMessageTime(message.timestamp)
              }}</span>
              <template v-if="message.isReset || message.isDel">
                <span style="font-size: 10px; color: red"> 消息已删除</span>
              </template>

              <template v-else>
                <span v-if="message.dr === 0" class="message-status">
                  <!-- 发送中状态 -->
                  <template v-if="message.status === MessageStatus.SENDING">
                    <span style="font-size: 10px">发送中</span>
                    <span class="icon-[line-md--loading-loop] loading-icon animate-spin"></span>
                  </template>

                  <!-- 发送失败状态 -->
                  <template v-else-if="message.status === MessageStatus.FAILED">
                    <!--                    <span class="text-"></span>-->

                    <span style="font-size: 10px; color: red">
                      发送失败: {{ message.errInfo }}</span>
                    <span class="icon-[material-symbols--warning-outline] error-icon"></span>
                    <button v-if="
                      message.errInfo &&
                      message.errInfo.indexOf('账号已异常') == -1 &&
                      message.errInfo.indexOf('账号已离线') == -1
                    " class="retry-btn" @click="handleResendMessage(message.packedid)">
                      <span class="icon-[material-symbols--refresh]"></span>重试
                    </button>
                  </template>

                  <!-- 发送成功状态 -->
                  <template v-else>
                    <span style="font-size: 10px">
                      {{ message.isRead ? '已读' : '已发送' }}</span>
                    <span :style="{
                      color: message.isRead ? '#0EA70E' : '#7e899e',
                    }" :class="[
                      message.isRead
                        ? 'icon-[material-symbols--done-all]'
                        : 'icon-[material-symbols--done]',
                      'status-icon',
                    ]"></span>
                  </template>
                </span>
              </template>
            </div>
          </div>
        </div>

        <!-- 输入区域 -->
        <div
          class="chat-input"
          v-if="
            chatWindowStore.getUidInfoState(props.chat.uid) == '在线' &&
            chatWindowStore.getContactMode(
              props.chat.uid,
              props.chat.contactId,
            ) != '拉黑'
          "
        >
          <!-- 滚动到底部按钮 -->
          <div v-show="chat.showScrollButton" class="scroll-bottom-btn" @click="chatWindowStore.scrollToBottom()">
            <span class="icon-[material-symbols--arrow-downward]"></span>
          </div>
          <InputBox
            :chatId="props.chat.packedid"
            :chat="props.chat"
            placeholder="发送消息..."
            :minRows="2"
            :maxRows="6"
            :autofocus="true"
          />
        </div>

        <div v-else class="flex-center flex h-[80px] w-full text-red-500">
          <!--online: number     // 在线状态：100-在线，0-离线，1-异常
state: number      // 账号状态：0-正常，100-封号，其他-异常-->
          <template v-if="
            !props.chat.isChat &&
            chatWindowStore.getContactMode(
              props.chat.uid,
              props.chat.contactId,
            ) == '拉黑'
          ">
            <span title="联系人已拉黑,无法发送消息"> </span>
            <i class="icon-[material-symbols--block] mr-1" />
            联系人已拉黑，如需继续聊天请解封联系人
          </template>

          <template v-else>
            <span title="当前会话已被封禁,无法发送消息"> </span>
            <i class="icon-[material-symbols--block] mr-1" /> 账号已
            <!--            ischat， 如果是单聊的话。 改成账号已异常，如需继续聊天请继承聊天-->
            <span class="text-red-500" v-if="chatWindowStore.getUidInfoState(props.chat.uid) == '异常'">异常
              <template v-if="!props.chat.isChat">
                ，如需继续聊天请继承聊天</template>
            </span>
            <span class="text-red-500" v-if="chatWindowStore.getUidInfoState(props.chat.uid) == '离线'">离线</span>
           <span v-else>{{chatWindowStore.getUidInfoState(props.chat.uid)}}</span>
            <!--              <span class="text-red-500" v-if="chatWindowStore.getUidInfoState(props.chat.uid)=='在线'">坐席在线</span>-->
          </template>
        </div>

        <!-- 输入区域 -->
        <div v-if="false" class="chat-input">
          <!-- 滚动到底部按钮 -->
          <div v-show="chat.showScrollButton" class="scroll-bottom-btn" @click="chatWindowStore.scrollToBottom()">
            <span class="icon-[material-symbols--arrow-downward]"></span>
          </div>

          <!-- 翻译浮框 -->
          <div v-show="isTranslateOpen && messageInput" class="translation-popup">
            <div class="translation-content" style="height: 120px">
              <textarea v-model="translatedText" class="translated-textarea h-full" :rows="1"
                @input="autoResizeTranslation" ref="translationTextarea"></textarea>
            </div>
          </div>

          <div class="input-wrapper" v-if="
            chatWindowStore.getUidInfoState(props.chat.uid) == '在线' &&
            chatWindowStore.getContactMode(
              props.chat.uid,
              props.chat.contactId,
            ) != '拉黑'
          ">
            <!--            {{!props.chat.isChat&&chatWindowStore.getContactMode(props.chat.uid,props.chat.contactId)!='拉黑'}}-->
            <div class="min-h-36px flex-1">
              <TextArea style="border: none" v-model:value="messageInput" placeholder="发送消息..."
                :auto-size="{ minRows: 2, maxRows: 6 }" @pressEnter.prevent="handleEnterPress" @input="handleInput"
                ref="inputElement" :disabled="chatStore.UidMap.get(props.chat.uid)?.online != 100" />
            </div>

            <div class="input-actions">
              <Popover title="选择表情" placement="top" trigger="click">
                <template #content>
                  <!--                  <VEmojiPicker  @select="selectEmoji" />-->
                  <EmojiPicker :native="true" @select="onVue3EmojiPicker" :disable-skin-tones="true" />
                  <!--                  <emoji-picker class="light" :show="true"  @select="selectEmoji"></emoji-picker>-->
                </template>
                <button :disabled="chatStore.UidMap.get(props.chat.uid)?.online != 100
                  " class="emoji-btn" title="选择表情">
                  <span class="icon-[material-symbols--sentiment-satisfied-outline]"></span>
                </button>
              </Popover>

              <Dropdown :get-popup-container="getVxePopupContainer" placement="top" trigger="click">
                <template #overlay>
                  <Menu>
                    <MenuItem key="1" @click="imageUploadApi.open">
                    <span class="icon-[material-symbols--image-outline] mr-2" />
                    {{ $t('上传图片') }}
                    </MenuItem>

                    <MenuItem key="2" @click="fileUploadApi.open">
                    <span class="icon-[material-symbols--upload-file-outline] mr-2" />
                    {{ $t('上传视频') }}
                    </MenuItem>

                    <MenuItem key="3" @click="voiceUploadApi.open">
                    <span class="icon-[material-symbols--audio-file] mr-2" />
                    {{ $t('上传音频') }}
                    </MenuItem>

                    <MenuItem key="4" @click="
                      chatWindowStore.sendMessage(
                        props.chat.packedid,
                        {},
                        MessageType.VIDEO_CALL,
                      )
                      ">
                    <span class="icon-[material-symbols--video-call] mr-2" />
                    {{ $t('视频通话') }}
                    </MenuItem>

                    <MenuItem key="5" @click="
                      chatWindowStore.sendMessage(
                        props.chat.packedid,
                        {},
                        MessageType.VOICE_CALL,
                      )
                      ">
                    <span class="icon-[material-symbols--call] mr-2" />
                    {{ $t('语音通话') }}
                    </MenuItem>

                    <!-- 发送名片的菜单项 -->
                    <MenuItem key="6" @click="handleCardMsgModal">
                    <span class="icon-[material-symbols--contact-page-outline] mr-2" />
                    {{ $t('发送名片') }}
                    </MenuItem>
                  </Menu>
                </template>

                <button :disabled="chatStore.UidMap.get(props.chat.uid)?.online != 100
                  " class="attachment-btn" title="发送文件">
                  <span class="icon-[material-symbols--attach-file]"></span>
                </button>
              </Dropdown>

              <button :disabled="chatStore.UidMap.get(props.chat.uid)?.online != 100"
                :class="[isTranslateOpen ? 'icon-hover' : '']" class="translate-btn" title="翻译设置"
                @click.stop="handleBotEnConfigFormModal">
                <span class="icon-[material-symbols--translate] transition-opacity duration-300"></span>
                <!--                {{isTranslateOpen?'icon-hover':'node'}}-->
              </button>
              <!--强制发送对账号有一定影响。慎用-->

              <Popconfirm :get-popup-container="getVxePopupContainer" placement="left"
                :title="`${$t(isForceSend ? '确认关闭文字消息强制发送吗?' : '强制发送对账号有一定影响,确认开启文字消息强制发送吗？')}`"
                @confirm="handleForceSend()">
                <button :disabled="chatStore.UidMap.get(props.chat.uid)?.online != 100
                  " class="translate-btn ml-2" :class="[isForceSend ? 'icon-hover' : '']" title="文字消息强制发送">
                  <span class="icon-[material-symbols--electric-bolt] transition-opacity duration-300"></span>
                </button>
              </Popconfirm>

              <button class="send-btn" @click="handleSendMessage" :disabled="!messageInput.trim() || (isTranslateOpen && isTranslating)
                ">
                <template v-if="isTranslating">
                  <span class="icon-[line-md--loading-loop] animate-spin"></span>
                </template>
                <template v-else>
                  <span class="icon-[material-symbols--send]"></span>
                </template>
              </button>
            </div>
          </div>
          <div v-else class="flex-center flex w-full text-red-500">
            <!--online: number     // 在线状态：100-在线，0-离线，1-异常
  state: number      // 账号状态：0-正常，100-封号，其他-异常-->
            <template v-if="
              !props.chat.isChat &&
              chatWindowStore.getContactMode(
                props.chat.uid,
                props.chat.contactId,
              ) == '拉黑'
            ">
              <span title="联系人已拉黑,无法发送消息"> </span>
              <i class="icon-[material-symbols--block] mr-1" />
              联系人已拉黑，如需继续聊天请解封联系人
            </template>

            <template v-else>
              <span title="当前会话已被封禁,无法发送消息"> </span>
              <i class="icon-[material-symbols--block] mr-1" /> 账号已
              <!--            ischat， 如果是单聊的话。 改成账号已异常，如需继续聊天请继承聊天-->
              <span class="text-red-500" v-if="chatWindowStore.getUidInfoState(props.chat.uid) == '异常'">异常
                <template v-if="!props.chat.isChat">
                  ，如需继续聊天请继承聊天</template>
              </span>
              <span class="text-red-500" v-if="chatWindowStore.getUidInfoState(props.chat.uid) == '离线'">离线</span>
              <!--              <span class="text-red-500" v-if="chatWindowStore.getUidInfoState(props.chat.uid)=='在线'">坐席在线</span>-->
            </template>
          </div>
        </div>
      </div>

      <!-- 右侧面板 -->
      <div
        v-if="
          props?.customHeight
            ? props.showRight
              ? true
              : false
            : isErrorShow? (isShow
              ? true
              : false):false
        "
        class="chat-panel"
      >
        <!-- <div class="panel-header"> -->
        <!-- <h3>客户信息</h3> -->
        <!--          <button class="close-panel-btn" @click="handleTogglePanel">-->
        <!--            <span class="icon-[material-symbols&#45;&#45;close]"></span>-->
        <!--          </button>-->
        <!-- </div> -->

        <div class="panel-content">
          <!-- 客户信息表单  +groupInfo.chatTitle -->
          <div class="panel-section customer-info rounded-[10px] bg-[#fff]"
            v-if="chatStore.UidMap.get(props.chat.uid)?.online == 100">
            <!-- <h4 v-else>客户基本信息</h4> -->

            <!-- 群聊信息显示 -->
            <template v-if="props.chat.isChat">
              <MemberGroup :group-info="props.chat.groupInfo" />
            </template>

            <!-- 个人信息表单 -->
            <template v-if="
              !props.chat.isChat &&
              chatStore.UidMap.get(props.chat.uid)?.online == 100 &&
              chatWindowStore.getContactMode(
                props.chat.uid,
                props.chat.contactId,
              ) != '拉黑'
            ">
              <div class="px-[16px] py-[12px]">
                <h4 v-if="!props.chat.isChat">客户基本信息</h4>
                <Row :gutter="4">
                  <Col :span="24">
                  <div class="mb-1 text-sm">备注：</div>
                  <Input v-model:value="formState.remarks" placeholder="备注" allowClear />
                  </Col>
                  <Col :span="24" class="mt-4">
                  <div class="mb-1 text-sm">性别：</div>
                  <RadioGroup placeholder="分组搜索" ref="select" v-model:value="formState.gender" style="width: 100%"
                    :options="[
                      { label: '男', value: 1 },
                      { label: '女', value: 2 },
                    ]" allowClear></RadioGroup>
                  </Col>

                  <Col :span="24" class="flex-center mt-4">
                  <Button type="primary" @click="handleSaveRemark">保存</Button>
                  </Col>
                </Row>
              </div>
            </template>
          </div>

          <!-- 快捷回复和特别关注容器 -->
          <div class="panel-sections mt-[12px] rounded-[10px] bg-[#fff]" v-if="
            chatStore.UidMap.get(props.chat.uid)?.online == 100 &&
            chatWindowStore.getContactMode(
              props.chat.uid,
              props.chat.contactId,
            ) != '拉黑'
          ">
            <QuickReply @quickReply="handleQuickReply"></QuickReply>

            <!-- 快捷回复 -->
            <!-- 快捷回复区域 -->

            <!-- 特别关注 -->
            <!--            <div class="starred-chats-section">-->
            <!--              <h4>特别关注</h4>-->
            <!--              <div class="starred-chats-list">-->
            <!--                <a-card-->
            <!--                  v-for="chat in chatWindowStore.getSortedChatList().filter(c => c.isLike)"-->
            <!--                  :key="chat.packedid"-->
            <!--                  class="starred-chat-item"-->
            <!--                  size="small"-->
            <!--                  hoverable-->
            <!--                  @click="chatWindowStore.selectChat(chat.packedid)"-->
            <!--                >-->
            <!--                  <a-avatar :src="chat.avatar || '/avatar_default.png'" :alt="chat.pushname" />-->
            <!--                  <div class="starred-chat-info">-->
            <!--                    <h5>{{ chat.pushname }}</h5>-->
            <!--                    <p>{{ formatLastInteractionTime(chat.t) }}</p>-->
            <!--                  </div>-->
            <!--                </a-card>-->
            <!--              </div>-->
            <!--            </div>-->
          </div>
        </div>
      </div>
    </div>
    <!--@reload="tableApi.query"-->
    <ImageUploadModal @reload="(data) => handleSendUrlsMessage(data, MessageType.IMAGE)" />
    <FileUploadModal @reload="(data) => handleSendUrlsMessage(data, MessageType.VIDEO)" />
    <VoiceUploadModal @reload="(data) => handleSendUrlsMessage(data, MessageType.VOICE)" />

    <!--    <BotAiConfigModal @reload="(data)=>handleSendUrlsMessage(data,MessageType.VOICE)"  />-->
    <!--    <BotConfigFormModal @reload="initBotConfig" />-->

    <BotAiConfigFormModal @reload="initBotConfig" />

    <BotEnConfigFormModal @reload="initBotConfig" />

    <QuickRepliesModal @reload="getQuickReplies" />

    <CardMsgModal @reload="(data) => handleSendUrlsMessage(data, MessageType.CARD)" />

    <!--    <CallModal-->
    <!--      :visible="chatWindowStore.showCall"-->
    <!--      :is-video="chatWindowStore.isVideoCall"-->
    <!--      :caller="chatWindowStore.callerInfo"-->
    <!--      @accept="chatWindowStore.acceptCall"-->
    <!--      @decline="chatWindowStore.declineCall"-->
    <!--    />-->
    <CustomCallModal ref="callModalRef" :auto-close-delay="5000" />
  </div>
</template>

<script setup lang="ts">
import MessageImagePreview from '#/components/MessageImagePreview/index.vue';
import CustomCallModal from '#/views/work/components/CustomCallModal.vue';
import MessageVideoPreview from '#/components/MessageVideoPreview/index.vue';
import AudioMessagePlayer from '#/components/AudioMessagePlayer/index.vue';
import ContactAvatar from './ContactAvatar.vue';
import UidAvatar from './UidAvatar.vue';
import ContactDisplay from './components/ContactDisplay.vue';
import QuickReply from './components/quick-reply.vue';
import { useChatStore } from '#/store/chat';
import CallModal from '#/views/work/components/CallModal.vue';
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue';
import {
  formatChatTime,
  MessageStatus,
  MessageType,
  useChatWindowStore,
} from '#/store/chatWindow';
import type { Chat } from '#/store/chatWindow';
import { getVxePopupContainer } from '@vben/utils';
import { $t } from '@vben/locales';
import {
  Button,
  Col,
  Dropdown,
  Image,
  Input,
  Menu,
  MenuItem,
  message,
  Popconfirm,
  Popover,
  RadioGroup,
  Row,
  Tag,
  Tooltip,
} from 'ant-design-vue';
// import 'emoji-picker-element';
// import "vue3-emoji-picker/css";
// import "emoji-picker-element";
import fileUploadModal from './components/file-upload-modal.vue';
import imageUploadModal from './components/image-upload-modal.vue';

import voiceUploadModal from './components/voice-upload-modal.vue';
import MarkTag from './components/MarkTag.vue';
import TabBar from './components/TabBar.vue';
import { UserIcon, ChatBubbleIcon } from './components/icons';

import {
  contactDetails,
  editContactDetails,
  externalQuickMessagesAdd,
  externalQuickMessagesDelete,
  externalQuickMessagesList,
  googleTranslate,
  initChatConversation,
  externalCustomerConfigDetailInfo
} from '#/api/';

// import botConfigFormModal from "#/views/whatsapp/accoutConfig/bot-config-form-modal.vue";

import botAiConfigFormModal from '#/views/whatsapp/accoutConfig/bot-ai-config-form-modal.vue';
import botEnConfigFormModal from '#/views/whatsapp/accoutConfig/bot-en-config-form-modal.vue';
import { useVbenModal } from '@vben/common-ui';
import EmojiPicker from 'vue3-emoji-picker';
import { onActivated } from 'vue';
import 'vue3-emoji-picker/css';

import { debounce } from 'lodash-es';

import { VxeUI } from 'vxe-pc-ui';
import quickRepliesModal from './components/quick-replies-modal.vue';

import cardMsgModal from './components/CardMsgModal.vue';
import InputBox from './components/InputBox.vue';
import { Input as AntInput } from 'ant-design-vue';

const { TextArea } = AntInput; // 解构出 TextArea 组件

const chatStore = useChatStore();

const messageInput = ref('');
const translatedText = ref('');
const showTranslation = ref(false);
const isTranslating = ref(false);

const copyEvent = (val) => {
  VxeUI.clipboard.copy(val);
  message.success('复制成功');
};

// 快捷回复数据
const quickReplies = ref<QuickMessage[]>([]);

// 定义快捷回复类型
interface QuickMessage {
  id: number;
  content: string;
  sort?: number;
  createTime?: string;
}

// 获取快捷回复列表
const getQuickReplies = async () => {
  try {
    const res = await externalQuickMessagesList();
    quickReplies.value = res;
  } catch (error) {
    console.error('获取快捷回复失败:', error);
    message.error('获取快捷回复失败');
  }
};
// 打开小窗
const handleOpenChat = () => {
  chatWindowStore.openSingleChat(props.chat.packedid, true);
};
// 添加快捷回复
const handleAddQuickReply = async (content: string) => {
  try {
    await externalQuickMessagesAdd({
      content,
      sort: quickReplies.value.length + 1,
    });
    message.success('添加成功');
    getQuickReplies(); // 重新获取列表
  } catch (error) {
    console.error('添加快捷回复失败:', error);
    message.error('添加快捷回复失败');
  }
};

// 删除快捷回复
const handleDeleteQuickReply = async (id: number) => {
  try {
    await externalQuickMessagesDelete({ id });
    message.success('删除成功');
    getQuickReplies(); // 重新获取列表
  } catch (error) {
    console.error('删除快捷回复失败:', error);
    message.error('删除快捷回复失败');
  }
};

// 初始化获取列表
onMounted(() => {
  getQuickReplies();
});

onActivated(()=> {
  //如果有chat对象则刷新配置
  if(props.chat){
    initBotConfig();
  }
})
const refreshMessage = async () => {
  await chatWindowStore.refreshMessage(props.chat.packedid);
};

const [QuickRepliesModal, quickRepliesModalApi] = useVbenModal({
  connectedComponent: quickRepliesModal,
});

async function handleQuickRepliesModal(record: SysUser) {
  quickRepliesModalApi.setData({ context: '' });
  quickRepliesModalApi.open();
}

const [CardMsgModal, cardMsgModalApi] = useVbenModal({
  connectedComponent: cardMsgModal,
});

async function handleCardMsgModal(record: SysUser) {
  cardMsgModalApi.setData({ context: '' });
  cardMsgModalApi.open();
}

// 模拟群成员数据
const mockGroupMembers = [
  {
    id: 1,
    contactId: '8618666666666',
    pushname: '张三',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=1',
  },
  {
    id: 2,
    contactId: '8618777777777',
    pushname: '李四',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=2',
  },
  {
    id: 3,
    contactId: '8618888888888',
    pushname: '王五',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=3',
  },
  {
    id: 4,
    contactId: '8618999999999',
    pushname: '赵六',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=4',
  },
  {
    id: 5,
    contactId: '8617666666666',
    pushname: '小明',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=5',
  },
  {
    id: 6,
    contactId: '8617777777777',
    pushname: '小红',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=6',
  },
  {
    id: 7,
    contactId: '8617888888888',
    pushname: '小华',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=7',
  },
];
// 将tabs与实际聊天会话同步

const currentTabId = ref(0);

// 监听当前聊天变化，更新标签页
watch(
  () => chatStore.selectedChat,
  (newChat) => {
    if (newChat) {
      const tabs = chatWindowStore.getSingleChatList();
      // 检查标签是否已存在
      const existingTab = tabs.find((tab) => tab.id === newChat.id);
      if (!existingTab) {
        // 添加新标签
        tabs.push({
          id: newChat.id,
          packedid: newChat.packedid,
          title: chatWindowStore.getUidInfo(newChat.uid)?.nickName,
          nickName: chatWindowStore.getUidInfo(newChat.uid)?.nickName,
          icon: newChat.avatar,
          unread: newChat?.unRead || 0,
        });
      }
      currentTabId.value = newChat.id;
    }
  },
  { immediate: true },
);

function handleTabSwitch(tabId: number) {
  currentTabId.value = tabId;
  // 同步路由
  // router.push(`/chat/${tabId}`)
}

function handleTabClose(tabId: number) {
  let tabs = chatWindowStore.getChatTabList();
  const index = tabs.value.findIndex((tab) => tab.id === tabId);
  if (index !== -1) {
    tabs.value.splice(index, 1);
    if (currentTabId.value === tabId) {
      // 切换到前一个或后一个标签
      const nextTab = tabs.value[Math.max(0, index - 1)] || tabs.value[0];
      if (nextTab) {
        handleTabSwitch(nextTab.id);
      }
    }
  }
}
// 使用计算属性来获取群成员列表
const groupMembers = computed(() => {
  // if (!props.chat.isGroup) return []
  // 实际项目中这里应该从 API 获取数据
  return mockGroupMembers;
});

// 模拟翻译API调用
const translateText = async (text: string) => {
  // 这里替换为实际的翻译API调用
  // const config = chatStore.getUidConfigByUid(props.chat.uid)
  // if (!config?.translate?.base || !config?.translate?.to) {
  //   return
  // }
  // botConfig.value.translate.base
  if (!isTranslateOpen.value) {
    return;
  }
  return await googleTranslate({
    from: 'auto',
    to: botConfig.value.translate.to,
    text,
  });
};

// 翻译处理函数
// 自动调整高度的函数
const autoResizeTextarea = (event: Event) => {
  const textarea = event.target as HTMLTextAreaElement;
  textarea.style.height = 'auto'; // 先重置高度
  textarea.style.height = `${textarea.scrollHeight}px`; // 设置新高度
};

// 合并的输入处理函数
const handleInput = debounce(async (event: Event) => {
  // 自动调整高度
  autoResizeTextarea(event);
  // if(!showTranslation.value){
  //   return;
  // }

  try {
    console.log('handleInput', event.target.value);
    // 处理翻译
    const text = (event.target as HTMLTextAreaElement).value;
    if (!text.trim()) {
      showTranslation.value = false;
      translatedText.value = '';
      return;
    }

    showTranslation.value = true;
    // 开始翻译
    isTranslating.value = true;
    translatedText.value = await translateText(text);
    isTranslating.value = false;
  } catch (error) {
    console.error('翻译失败:', error);
    translatedText.value = '翻译失败';
  }
}, 300); // 减小延迟以提高响应速度
// 使用翻译结果
const useTranslation = () => {
  if (translatedText.value) {
    messageInput.value = translatedText.value.replace('翻译内容: ', '');
    showTranslation.value = false;
  }
};

const text_1 = ref('');
const onVue3EmojiPicker = (emoji) => {
  // text_1.value += emoji.i;
  console.log('s', emoji);
  messageInput.value += emoji.i;
  if (isTranslateOpen.value) {
    translatedText.value += emoji.i;
  } else {
    translatedText.value = '';
  }

  // {
  //     i: "ernes", // 表情图标
  //     n: ["kissing face"],
  //     r: "1f61a", // 包含肤色
  //     t: "neutral", // 肤色
  //     u: "1f61a" // 不带肤色
  // }
};
// Props
const props = defineProps<{
  chat: Chat;
  customHeight?: number;
  showRight?: boolean;
  showSingleBtn?: boolean;
}>();

const formState = ref<any>({
  remarks: '',
  gender: 1,
});

// const formState = () => {
//
// }

// ----------------标签部分
const selectedMessage = ref({
  tags: [],
  message: '',
});
const handleTagClick = (tag: any) => {
  console.log('tag', tag);
};

const handleSaveRemark = async () => {
  if (!formState.value?.remarks && !formState.value?.gender) {
    message.error('请输入客户信息');
    return;
  }
  // if()
  // 获取前端所有的联系人如果没在则主动调用一下初始化
  // let allContactsList=chatStore.getAllContacts();
  // console.log("allContactsList",allContactsList);
  //
  // const contact = allContactsList.find(c => c.uid === props.chat.uid && c.contactId === props.chat.contactId)
  // console.log("contact",contact);
  // return;
  // const result = await contactsPage({
  //   "uid":props.chat.uid,
  //   "contactId":props.chat.contactId,
  // })
  // console.log("res",result);
  //
  // const res = result.find(c => c.uid === props.chat.uid && c.baseUserId === props.chat.contactId)
  // console.log("res",res);

  const result = await contactDetails({
    baseUserId: props.chat.uid,
    uid: props.chat.uid,
    contactId: props.chat.contactId,
  });

  // /externalCustomerSystem/initChatConversation
  if (!result || result.contactMode == 0) {
    await initChatConversation({
      uid: props.chat.uid,
      payload: {
        of: props.chat.contactId,
        noadd: true,
      },
    });
    console.log('初始化好友', result);
  }

  // 修
  await editContactDetails({
    // id:res.id,
    baseUserId: props.chat.uid,
    contactId: props.chat.contactId,
    gender: formState.value?.gender,
    remarks: formState.value?.remarks,
  });
  chatStore.initializeContacts();
  // localStorage.setItem(
  //   `remark:${props.chat.contactId}`,
  //   JSON.stringify(props.chat.formState),
  // );
  message.success('保存成功');
};

const botConfig = reactive({
  isTranslating: false,
  text: '',
  count: 0,
});
// 是否开启ai
const isAiOpen = computed(() => {
  if (
    !botConfig.value ||
    !botConfig.value?.aiBot ||
    !botConfig.value?.aiBot?.open
  ) {
    return false;
  }
  console.log('isAiOpen', botConfig.value?.aiBot?.open ?? false);
  return true;
});

// 方式4：更安全的写法（防止空值）
const isTranslateOpen = computed(() => {
  if (
    !botConfig.value ||
    !botConfig.value?.translate ||
    !botConfig.value?.translate?.open
  ) {
    return false;
  }
  console.log('isTranslateOpen', botConfig.value?.translate?.open ?? false);
  return true;
});

const isForceSend = ref(false);
const handleForceSend = () => {
  isForceSend.value = !isForceSend.value;
  // console.log("'ForceSend:'+props.chat.uid+\":\"+props.chat.isChat?props.chat.chatId:props.chat.contactId",);
  localStorage.setItem(
    `ForceSend:${props.chat.uid}:${props.chat.isChat ? props.chat.contactId : props.chat.contactId
    }`,
    isForceSend.value,
  );
  message.success(
    isForceSend.value ? '文字消息强制发送开启成功' : '文字消息强制发送关闭成功',
  );
};

const initBotConfig = async () => {
  translatedText.value = '';
  messageInput.value = '';
  const botConfigResult = await externalCustomerConfigDetailInfo({
    id: props.chat.uid,
  });

  botConfig.value = botConfigResult;
  console.log('botConfigResult', botConfig.value);

  if (botConfig.value?.translate?.open) {
    // 如果是开启翻译并且翻译狂没有值
    if (messageInput.value && !translatedText.value) {
      isTranslating.value = true;
      translatedText.value = await translateText(messageInput.value);
      isTranslating.value = false;
    }
  } else {
    translatedText.value = '';
  }
  const ForceSendKey = `ForceSend:${props.chat.uid}:${props.chat.isChat ? props.chat.contactId : props.chat.contactId
    }`;
  //
  const isForceSendTemp = localStorage.getItem(ForceSendKey);
  console.log('isForceSendTemp', localStorage.hasOwnProperty(ForceSendKey));
  console.log('isForceSendTemp22', localStorage.getItem(ForceSendKey));
  isForceSend.value = localStorage.hasOwnProperty(ForceSendKey)
    ? isForceSendTemp != 'false'
    : false;
  // isTranslateOpen.value=botConfigResult.translate.open
};

import MemberGroup from './components/MemberGroup.vue';
interface GroupMember {
  uid: string;
  avatar: string;
  name: string;
  role: 'admin' | 'member' | 'owner';
  roleText: string;
  sortOrder: number; // 用于排序：群主 > 管理员 > 普通成员
}

interface GroupInfo {
  chatId: null | string;
  chatTitle: null | string;
  admins: null | string[];
  obs: null | string[];
  owner: null | string;
  addMode: boolean;
}

// function processGroupMembers(groupInfo: GroupInfo): GroupMember[] {
//   // 如果关键数据为空，返回空数组
//   if (!groupInfo.admins && !groupInfo.obs) {
//     return []
//   }
//
//   // 合并所有成员并去重
//   const allMembers = new Set([
//     ...(groupInfo.admins || []),
//     ...(groupInfo.obs || [])
//   ])
//
//   // 转换为对象数组并添加角色信息
//   return Array.from(allMembers).map(uid => {
//     let role: 'owner' | 'admin' | 'member'
//     let roleText: string
//     let sortOrder: number
//
//     // 判断角色
//     if (uid === groupInfo.owner) {
//       role = 'owner'
//       roleText = '群主'
//       sortOrder = 3
//     } else if (groupInfo.admins?.includes(uid)) {
//       role = 'admin'
//       roleText = '管理员'
//       sortOrder = 2
//     } else {
//       role = 'member'
//       roleText = '成员'
//       sortOrder = 1
//     }
//
//     return {
//       uid,
//       avatar:  '/avator.png',  // 这个函数需要你自己实现，获取头像URL
//       name: uid,   // 这个函数需要你自己实现，获取显示名称
//       role,
//       roleText,
//       sortOrder
//     }
//   }).sort((a, b) => {
//     // 首先按角色权重排序
//     if (a.sortOrder !== b.sortOrder) {
//       return b.sortOrder - a.sortOrder
//     }
//     // 如果角色相同，按uid排序
//     return a.uid.localeCompare(b.uid)
//   })
// }

// // 使用示例：
// const groupInfo = {
//   chatId: "group123",
//   chatTitle: "测试群",
//   admins: ["601135807500", "60142516014", "601169560597", "60102185701", "60173592986", "60122287137"],
//   obs: ["601136530812", "60108821981", "60103075423", "601151565829"],
//   owner: "60122287137",
//   addMode: true
// }
interface GroupMember {
  uid: string;
  avatar: string;
  name: string;
  role: 'admin' | 'member' | 'owner';
  roleText: string;
  sortOrder: number;
}

interface GroupMemberStats {
  ownerCount: number;
  adminCount: number;
  memberCount: number;
  totalCount: number;
}

interface GroupMemberResult {
  members: GroupMember[];
  stats: GroupMemberStats;
}

function processGroupMembers(
  groupInfo: GroupInfo,
  userInfoMap?: Map<string, UserInfo>, // 设为可选参数
): GroupMemberResult {
  // 初始化统计数据
  const stats: GroupMemberStats = {
    ownerCount: 0,
    adminCount: 0,
    memberCount: 0,
    totalCount: 0,
  };

  // 如果关键数据为空，返回空结果
  if (!groupInfo?.admins && !groupInfo?.obs) {
    return { members: [], stats };
  }

  // 合并所有成员并去重
  const allMembers = new Set([
    ...(groupInfo.admins || []),
    ...(groupInfo.obs || []),
  ]);

  // 处理成员列表
  const members = [...allMembers]
    .map((uid) => {
      // 安全地获取用户信息，如果没有则使用默认值
      const defaultUserInfo = {
        avatar: '/avator.png',
        name: `用户${uid}`,
      };
      const userInfo = userInfoMap?.get(uid) || defaultUserInfo;

      let role: 'admin' | 'member' | 'owner';
      let roleText: string;
      let sortOrder: number;

      // 判断角色并统计
      if (uid === groupInfo.owner) {
        role = 'owner';
        roleText = '群主';
        sortOrder = 3;
        stats.ownerCount++;
      } else if (groupInfo.admins?.includes(uid)) {
        role = 'admin';
        roleText = '管理员';
        sortOrder = 2;
        stats.adminCount++;
      } else {
        role = 'member';
        roleText = '成员';
        sortOrder = 1;
        stats.memberCount++;
      }

      return {
        uid,
        avatar: userInfo.avatar,
        name: userInfo.name,
        role,
        roleText,
        sortOrder,
      };
    })
    .sort((a, b) => {
      if (a.sortOrder !== b.sortOrder) {
        return b.sortOrder - a.sortOrder;
      }
      return a.uid.localeCompare(b.uid);
    });

  stats.totalCount = members.length;

  return {
    members,
    stats,
  };
}

// 快捷回复数据
const groupMeberList = ref<QuickMessage[]>([]);
const groupInfo = ref<GroupMemberResult>({
  members: [],
  stats: {
    ownerCount: 0,
    adminCount: 0,
    memberCount: 0,
    totalCount: 0,
  },
});
const isShow = ref(true);
const isErrorShow = computed(() => {
  return (
    chatWindowStore.getUidInfoState(props.chat.uid) == '在线' &&
    chatWindowStore.getContactMode(props.chat.uid, props.chat.contactId) !=
    '拉黑'
  );
}); //ref(true);

onMounted(() => {
  // initBotConfig()
  // messageInput.value = ""
  // translatedText.value = ""
});
// 监听 chat 变化
// 监听 chat 变化
watch(
  () => props.chat,
  async (newChat, oldChat) => {
    // 检查是否有效的 chat 对象
    if (!newChat) return;

    console.log('props.chat', chatStore.UidMap.get(props.chat.uid));
    // 重置状态

    initBotConfig();

    try {
      if (newChat.contactId) {
        if (newChat.isChat) {
          // // 群聊逻辑
          // const result = await chatInfoDeatil({
          //   uid: newChat.uid,
          //   chatid: newChat.chatId,
          //   isGroup: true,
          //   payload: {
          //     of: newChat.chatId
          //   }
          // })
          //
          // // 处理群信息
          // if (result.data) {
          //   groupInfo.value = processGroupMembers(result.data)
          //   console.info('groupMeberInfo:', groupInfo.value)
          // } else {
          //   // 重置群信息
          //   groupInfo.value = {
          //     members: [],
          //     stats: {
          //       ownerCount: 0,
          //       adminCount: 0,
          //       memberCount: 0,
          //       totalCount: 0
          //     }
          //   }
          // }
        } else {
          // 单聊逻辑
          // const result = await contactDetails({
          //   baseUserId: newChat.uid,
          //   uid: newChat.uid,
          //   contactId: newChat.contactId,
          // })
          //
          // formState.value = {
          //   remarks: result?.remarks || '',
          //   gender: result?.gender
          // }
          // console.log("初始化好友", formState.value)
          // console.log("chatWindowStore.getContactInfo(newChat.contactId)",chatWindowStore.getContactInfo(newChat.uid,newChat.contactId));
          setTimeout(() => {
            formState.value.remarks = chatWindowStore.getContactInfo(
              newChat.uid,
              newChat.contactId,
            )?.remarks
              ? `${chatWindowStore.getContactInfo(newChat.uid, newChat.contactId)?.remarks}`
              : '';
            formState.value.gender = chatWindowStore.getContactInfo(
              newChat.uid,
              newChat.contactId,
            )?.gender
              ? chatWindowStore.getContactInfo(newChat.uid, newChat.contactId)
                ?.gender
              : 1;
          }, 50);
        }
      }
    } catch (error) {
      console.error('获取联系人详情失败:', error);
      message.error('获取联系人详情失败');
    }
  },
  {
    immediate: true, // 立即执行
    // deep: true       // 深度监听
  },
);

// import packData from 'v-emoji-picker/data/emojis.json';

// 插入表情到消息
const selectEmoji = (emoji: string) => {
  // message.value += emoji
  // console.log("selectEmoji", emoji);
};
// const selectEmoji = (emoji) => {
//   //console.log("selectEmoji",emoji);
// }

// Store
const chatWindowStore = useChatWindowStore();

function isImageFile(ext: string) {
  const supportList = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
  return supportList.some((item) => ext.toLocaleLowerCase().includes(item));
}

// const [BotConfigFormModal, botConfigFormModalApi] = useVbenModal({
//   connectedComponent: botConfigFormModal
// });
//
// async function handleBotConfigFormModal(record: SysUser) {
//   botConfigFormModalApi.setData({ id: chatWindowStore.selectedChat.uid });
//   botConfigFormModalApi.open();
// }
const [BotAiConfigFormModal, botAiConfigFormModalApi] = useVbenModal({
  connectedComponent: botAiConfigFormModal,
});

async function handleBotAiConfigFormModal(record: SysUser) {
  // //如果不为空表示是从会话点击得 需要调用ai窗口
  //  let result = await externalCustomerConfigDetailInfo({ id:id });
  // let result = await externalCustomerConfigDetailInfo({ id:chatWindowStore.selectedChat.uid })
  // console.log(".handleBotAiConfigFormModal。result",result)
  //如果总得ai是开启得话 则需要根据会话调用更改
  console.log("修复",isAiOpen.value)
  if(isAiOpen.value){
    chatWindowStore.openAi(props.chat);
    return;
  }else {

  }

  botAiConfigFormModalApi.setData({ id: chatWindowStore.selectedChat.uid,chat:props.chat });
  botAiConfigFormModalApi.open();
}

const [BotEnConfigFormModal, botEnConfigFormModalApi] = useVbenModal({
  connectedComponent: botEnConfigFormModal,
});

async function handleBotEnConfigFormModal(record: SysUser) {
  botEnConfigFormModalApi.setData({ id: chatWindowStore.selectedChat.uid });
  botEnConfigFormModalApi.open();
}

const [ImageUploadModal, imageUploadApi] = useVbenModal({
  connectedComponent: imageUploadModal,
});

const [FileUploadModal, fileUploadApi] = useVbenModal({
  connectedComponent: fileUploadModal,
});

const [VoiceUploadModal, voiceUploadApi] = useVbenModal({
  connectedComponent: voiceUploadModal,
});

/**
 * 处理查看详情操作
 */
async function handleFileUpload(record: SysUser) {
  fileUploadApi.setData(record);
  fileUploadApi.open();
}

/**
 * 处理查看详情操作
 */
async function handleImageUpload(record: SysUser) {
  imageUploadApi.setData(record);
  imageUploadApi.open();
}

// Refs
// const messageInput = ref('')
const messagesContainer = ref<HTMLElement | null>(null);
const inputElement = ref<HTMLTextAreaElement | null>(null);

// 计算属性
const sortedMessages = computed(() => {
  return [...props.chat.messages.values()].sort(
    (a, b) => a.timestamp - b.timestamp,
  );
});
watch(
  sortedMessages,
  (newMessages) => {
    if (newMessages && newMessages.length > 0) {
      console.log('sortedMessages 有值了，开始检查消息:', newMessages);
      if(!isTranslateOpen.value){
        return;
      }

      // 循环处理每条消息，只有 trText 和 trtext 都不为空时才调用
      newMessages.forEach((message) => {
        // 检查 trText 和 trtext 字段都不为空
        if (    isTranslateOpen.value &&
          !message.payload.context.trtext &&
          (message.payload.type == '0' ||
            (message.payload.context.text &&
              message.payload.type == MessageType.IMAGE) ||
            (message.payload.context.text &&
              message.payload.type == MessageType.VIDEO)) ) {
          console.log('消息符合条件，调用 rowClick:', message);
          rowClick(message, 'tarnsMessage');
        } else {
          console.log('消息不符合条件，跳过:', message);
        }
      });
    }
  },
  { immediate: true }
);
// 快捷回复列表
// const quickReplies = [
//   "好的,我明白了",
//   "请稍等,我查看一下",
//   "这个问题我来处理",
//   "已经帮您处理好了",
//   "还有什么可以帮您的吗?",
//   "抱歉让您久等了"
// ];

// 监听 chat 属性变化
// watch(() => props.chat,
//   async (newChat) => {
//     if (!newChat) return
//
//     try {
//       // 获取用户配置
//       const uidConfig = await externalCustomerConfigDetailInfo({ id: newChat.uid })
//
//       // 设置翻译状态
//       showTranslation.value = !!(uidConfig?.translate?.open)
//
//     } catch (error) {
//       console.error('获取用户配置失败:', error)
//       showTranslation.value = false
//     }
//   },
//   {
//     immediate: true,  // 立即执行一次
//     deep: true       // 深度监听
//   }
// )
const screenshotStatus = ref<boolean>(false);
// 销毁组件函数
const destroyComponent = function (status: boolean) {
  screenshotStatus.value = status;
};
// 获取裁剪区域图片信息
const getImg = function (base64: string) {
  // console.log("截图组件传递的图片信息", base64);
};

/**
 * 发送消息
 */
const handleSendMessage = async () => {
  if (
    !messageInput.value.trim() ||
    (isTranslateOpen.value && isTranslating.value)
  )
    return;
  console.log(
    'handleSendMessage',
    !messageInput.value.trim() ||
    (isTranslateOpen.value && isTranslating.value),
  );
  // const newMessage: Message = {
  //   msgid: `msg_${Date.now()}`,
  //   packedId: props.chat.packedid,
  //   from: props.chat.uid,
  //   to: props.chat.contactId,
  //   dr: 0,
  //   msgType: MessageType.TEXT,
  //   content: messageInput.value,
  //   media: [],
  //   ts: Date.now(),
  //   t: Date.now(),
  //   isRead: false,
  //   isDel: false,
  //   status: MessageStatus.SENDING
  // };
  // if(isTranslateOpen&&!translatedText.value){
  //   return;
  // }
  if (!isTranslateOpen.value) {
    translatedText.value = '';
  }
  console.log('发送数据', {
    isTranslateOpen: isTranslateOpen.value,
    text: messageInput.value,
    trtext: translatedText.value,
    trText: translatedText.value,
  });
  chatWindowStore.sendMessage(props.chat.packedid, {
    text: messageInput.value,
    trtext: translatedText.value,
    trText: translatedText.value,
  });
  messageInput.value = '';
  showTranslation.value = false;
  translatedText.value = '';
  await nextTick();
  chatWindowStore.scrollToBottom();

  // try {
  //   // 开始翻译
  //   isTranslating.value = true;
  //
  //   // 模拟较长的翻译延迟 (2-4秒)
  //   await new Promise(resolve => setTimeout(resolve, 2000 + Math.random() * 2000));
  //
  //   // 60%概率发送失败
  //   if (Math.random() < 0.6) {
  //     newMessage.status = MessageStatus.FAILED;
  //   } else {
  //     newMessage.status = MessageStatus.SUCCESS;
  //     simulateReply();
  //   }
  // } finally {
  //   // 无论成功失败都要重置翻译状态
  //   isTranslating.value = false;
  // }
};

const handleSendUrlsMessage = (data, msgType) => {
  // if (!data.urls) return;
  console.log('handleSendUrlsMessage', data);
  // 发送消息并立即清空输入框
  chatWindowStore.sendMessage(props.chat.packedid, data, msgType);
};

/**
 * 处理回车发送
 */
const handleEnterPress = (e: KeyboardEvent) => {
  if (e.shiftKey) return;
  if (isTranslating.value) {
    return;
  }
  handleSendMessage();
};

/**
 * 发送快捷回复
 */
const handleQuickReply = async (content: string) => {
  // 调用翻译接口
  const config = chatStore.getUidConfigByUid(props.chat.uid);

  let trtext = null;
  // trtext =
  //   !config?.translate?.base || !config?.translate?.to
  //     ? ''
  //     : await translateText(content.text);
  //快捷回复不翻译
  content = {
    ...content,
    trtext,
  };
  chatWindowStore.sendMessage(props.chat.packedid, content);
};

/**
 * 重发消息
 */
const handleResendMessage = async (messageId: string) => {
  try {
    await chatWindowStore.resendMessage(props.chat.packedid, messageId);
  } catch (error) {
    console.error('重发消息失败:', error);
  }
};

/**
 * 切换右侧面板
 */
const handleTogglePanel = () => {
  chatWindowStore.updateChatField(
    props.chat.packedid,
    'isRightPanelOpen',
    !props.chat.isRightPanelOpen,
  );
};

/**
 * 处理消息滚动
 */
const handleMessagesScroll = (event: Event) => {
  chatWindowStore.handleMessagesScroll(event);
};

/**
 * 格式化消息时间
 */
const formatMessageTime = (timestamp: number) => {
  return formatChatTime(timestamp);
};

// 格式化通话时长
const formatDuration = (duration: string) => {
  const seconds = Number.parseInt(duration) / 1000;
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
};

const rowClick = (message: string, type) => {
  // message.value += emoji
  console.log('消息撤回||删除||翻译', message);
  chatWindowStore.sendDelAndResetApi(
    {
      ...message,
    },
    type,
    botConfig.value,
  );
};
</script>

<style lang="scss" scoped>
.title-with-icon {
  display: flex;
  align-items: center;
  gap: 8px; // 使用 gap 替代 margin

  .icon {
    font-size: 28px; // 显著增大图标尺寸
    color: #1890ff;
    display: flex;
    align-items: center;
  }

  .title-text {
    font-size: 16px; // 稍微增大文字尺寸
    display: flex;
    align-items: center;
    gap: 4px;

    .count {
      color: #999;
      font-size: 14px;
      font-weight: normal;
    }
  }
}

.contact-item {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: start;
  justify-content: space-between;
  border: 1.5px solid #e9edf1;
  border-radius: 16px;
  box-shadow: 0 2px #fff;
  cursor: pointer;
  gap: 13px;
  inline-size: 100%;
  margin-block-end: 8px;
  padding-block: 10px;
  padding-inline: 15px;
  transform: translateY(-2px);
  transition: all 0.3s ease;
  height: 60px;
  margin: 4px 0px;

  .chat-card-top {
    display: flex;
    gap: 13px;
    inline-size: 100%;
    border-bottom: 1px solid #f0f0f0;
    padding-bottom: 8px;

    .contact-info {
      display: flex;
      flex: 1;
      align-items: center;
      gap: 8px;

      .avatar-wrapper {
        position: relative;
        block-size: 40px;
        inline-size: 40px;

        img {
          height: 100%;
          width: 100%;
          border-radius: 100%;
        }

        .status-dot {
          position: absolute;
          border: 2px solid #fff;
          border-radius: 50%;
          background: #d9d9d9;
          block-size: 12px;
          inline-size: 12px;
          inset-block-end: -2px;
          inset-inline-end: -2px;
        }

        .online {
          background: #52c41a !important;
        }
      }

      .details {
        display: flex;
        flex-direction: column;
        font-weight: 500;

        .id-line {
          display: flex;
          align-items: center;
          gap: 1px;
        }
      }
    }

    .contact-actions-right {
      text-align: center;
      display: flex;
      justify-content: center;
      display: flex;
      justify-content: center;
      align-items: center;

      svg {
        display: inline;
      }

      svg:hover path {
        fill: hsl(var(--primary));
      }

      .add-chat-btn {
        border-radius: 15px;
        background: #000;
        block-size: 32px;
        inline-size: 40px !important;
      }

      .add-chat-btn:hover {
        //background: hsl(var(--primary) / 15%);

        //background-color: hsl(var(--primary) / 15%)!important;
        box-shadow: 0 2px 4px hsl(var(--primary));
        background: hsl(var(--primary) / 15%);
        color: hsl(var(--primary));

        svg:hover path {
          fill: hsl(var(--primary));
        }
      }
    }
  }
}

.group-members-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
  max-height: 300px;
  overflow-y: auto;
  padding-right: 4px;

  .member-item {
    display: flex;
    align-items: center;
    padding: 8px 12px;
    border-radius: 8px;
    background: #fafafa;
    transition: all 0.2s;
    border: 1px solid transparent;

    &:hover {
      background: #f0f7ff;
      border-color: #e6f4ff;
      transform: translateX(4px);
    }

    .member-info {
      margin-left: 12px;
      flex: 1;
      min-width: 0;

      .member-name {
        display: block;
        font-size: 14px;
        color: #333;
        font-weight: 500;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .member-id {
        display: block;
        font-size: 12px;
        color: #999;
        margin-top: 2px;
      }
    }
  }

  &::-webkit-scrollbar {
    width: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: #e8e8e8;
    border-radius: 2px;
  }

  &:hover::-webkit-scrollbar-thumb {
    background: #ccc;
  }
}

.right-panel {
  .contact-item.is-active {
    border: 2px solid #000;
    background: #fff;
    box-shadow: 0 2px #000;
  }

  .contact-item:hover {
    border: 2px solid #000;
    background: #fff;
    //box-shadow: 0 1px #000;
  }

  .customer-info {
    padding: 16px;
    background: #fff;
    border-radius: 8px;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);

    overflow-y: auto;

    h4 {
      margin-bottom: 16px;
      padding-bottom: 8px;
      border-bottom: 1px solid #f0f0f0;
      font-size: 15px;
      color: #333;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
  }
}
</style>

<style lang="scss" scoped>
/* 快捷回复区域样式优化 */
/* 快捷回复区域样式优化 */
.quick-reply-section {
  margin-bottom: 24px;
  background: #fff;
  border-radius: 8px;
  //padding: 16px;

  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
    padding-bottom: 8px;
    border-bottom: 1px solid #f0f0f0;

    h4 {
      margin: 0;
      color: #333;
      font-size: 15px;
      font-weight: 500;
    }

    .add-reply-btn {
      padding: 4px;
      height: auto;
      color: #1890ff;
      font-size: 20px; // 增大按钮尺寸

      &:hover {
        color: #40a9ff;
      }

      .icon-[material-symbols--add-circle-outline] {
        font-size: 24px; // 增大图标尺寸
      }
    }
  }

  .quick-reply-list {
    //display: flex;
    //flex-direction: column;
    //gap: 8px;
    max-height: 300px;
    overflow-y: auto;
    padding: 4px;

    .quick-reply-item {
      width: 100%;
      padding: 8px 12px;
      font-size: 13px;
      background: #f5f5f5;
      border: 1px solid #e8e8e8;
      border-radius: 6px;
      cursor: pointer;
      transition: all 0.2s ease;
      display: flex;
      justify-content: space-between;
      align-items: center;

      .reply-text {
        flex: 1;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        margin-right: 8px;
      }

      .delete-icon {
        color: #ff4d4f;
        font-size: 16px;
        opacity: 0;
        transition: all 0.2s;
        padding: 2px;
        border-radius: 4px;

        //&:hover {
        //  background-color: rgba(255, 77, 79, 0.1);
        //  transform: scale(1.1);
        //}
      }

      &:hover {
        background: #e6f7ff;
        border-color: #91d5ff;

        .reply-text {
          color: #1890ff;
        }

        .delete-icon {
          opacity: 1;
        }
      }
    }
  }
}
</style>
<!--聊天框翻译-->
<style lang="scss" scoped>
.chat-input {
  position: relative;
  border-bottom-right-radius: 8px;

  .input-wrapper {
    padding: 0;
    background: #fff;
    border-top: 1px solid #f0f0f0;
  }

  .input-container {
    position: relative;
    min-height: 24px;
    max-height: 150px; // 设置最大高度
    overflow-y: auto;
  }

  .message-textarea {
    width: 100%;
    min-height: 24px;
    max-height: 150px;
    padding: 4px 8px;
    line-height: 1.5;
    font-size: 14px;
    border: 1px solid #d9d9d9;
    border-radius: 4px;
    resize: none;
    overflow-y: auto;
    box-sizing: border-box;
    transition: all 0.3s;

    &:hover {
      border-color: #40a9ff;
    }

    &:focus {
      border-color: #40a9ff;
      outline: none;
      box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
    }

    &::placeholder {
      color: #bfbfbf;
    }
  }
}

/* 自定义滚动条样式 */
.message-textarea::-webkit-scrollbar {
  width: 4px;
}

.message-textarea::-webkit-scrollbar-thumb {
  background-color: #e8e8e8;
  border-radius: 2px;
}

.message-textarea::-webkit-scrollbar-track {
  background-color: transparent;
}
</style>
<style lang="scss" scoped>
$bgColor: #f7f8fa;

.chat-window {
  background: $bgColor;
}

.chat-input {
  position: relative;
  background-color: #e5ddd5f2 !important;
  background-image: url(/wsBg.png) !important;
  background-repeat: repeat;
  background-position: center;
  // block-size: calc(100vh - 347px);
  -webkit-box-flex: 2;
}

.translation-popup {
  position: absolute;
  bottom: 100%;
  left: 16px;
  right: 16px;
  margin-bottom: 8px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  border: 1px solid #f0f0f0;
  z-index: 2;

  .translation-content {
    padding: 12px;
  }

  .translated-textarea {
    width: 100%;
    min-height: 24px;
    max-height: 150px;
    padding: 4px 8px;
    border: none;
    background: transparent;
    color: #1890ff; // 蓝色文字
    font-size: 14px;
    line-height: 1.5;
    resize: none;
    overflow-y: auto;
    word-break: break-word;
    white-space: pre-wrap;

    &:focus {
      outline: none;
      border: none;
      box-shadow: none;
    }

    // 自定义滚动条
    &::-webkit-scrollbar {
      width: 4px;
    }

    &::-webkit-scrollbar-thumb {
      background-color: #e8e8e8;
      border-radius: 2px;
    }

    &::-webkit-scrollbar-track {
      background-color: transparent;
    }
  }
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>

<style lang="scss" scoped>
$bgColor: #f7f8fa;

.deleted-message {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 8px 16px;
  background: #f5f5f5 !important;
  border: none !important;

  .status-tag {
    display: flex;
    align-items: center;
    font-size: 12px;
    padding: 2px 8px;
    border-radius: 4px;

    // 撤回消息样式
    &:not(.ant-tag-error) {
      background: #e6f4ff;
      color: #1677ff;
      border-color: #91caff;
    }

    // 删除消息样式
    &.ant-tag-error {
      background: #fff2f0;
      color: #ff4d4f;
      border-color: #ffccc7;
    }
  }
}

// 确保撤回/删除消息的气泡样式统一
.message.sent .deleted-message,
.message.received .deleted-message {
  margin: 0 0px;
  background: #f5f5f5;
  color: #999;
}

/* 消息状态样式 */
.message-status {
  display: inline-flex;
  align-items: center;
  margin-left: 4px;
  font-size: 12px;

  /* 发送中状态 */
  .sending-status {
    display: inline-flex;
    align-items: center;

    .loading-dot {
      width: 4px;
      height: 4px;
      background: #999;
      border-radius: 50%;
      animation: loading 1s infinite;

      @keyframes loading {

        0%,
        100% {
          opacity: 0.2;
        }

        50% {
          opacity: 1;
        }
      }
    }
  }

  /* 发送成功状态 */
  .success-status {
    color: #52c41a;

    .icon-[material-symbols--done],
    .icon-[material-symbols--done-all] {
      font-size: 14px;
    }

    /* 已读状态图标颜色 */
    .icon-[material-symbols--done-all] {
      color: #1890ff;
    }
  }

  /* 发送失败状态 */
  .failed-status {
    display: inline-flex;
    align-items: center;
    color: #ff4d4f;

    .error-icon {
      font-size: 14px;
      margin-right: 4px;
    }

    .retry-btn {
      padding: 2px 6px;
      font-size: 12px;
      color: #ff4d4f;
      background: none;
      border: 1px solid #ff4d4f;
      border-radius: 4px;
      cursor: pointer;
      transition: all 0.2s;

      &:hover {
        color: #fff;
        background: #ff4d4f;
      }
    }
  }
}

/* 消息气泡样式调整 */
.message {
  &.sent {
    .message-status {
      margin-left: 8px;
    }
  }

  &.received {
    .message-status {
      margin-right: 8px;
    }
  }
}

.messages-loading-status {
  display: flex;
  justify-content: center;
  align-items: center;
  //padding: 4px 0;
  //background: transparent;
  background: none;

  .loading-status {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    color: #999;
    font-size: 12px;

    .loading-icon {
      font-size: 14px;
      color: #999;
    }
  }
}

.no-more-text {
  //color: #999;
  font-size: 12px;
  padding: 4px 8px;
  //background: rgba(0, 0, 0, 0.02);
  border-radius: 4px;
}

/* 确保loading状态显示在顶部但不影响布局 */
.chat-messages {
  display: flex;
  flex-direction: column;
  background-color: #e5ddd5f2 !important;
  background-image: url(/wsBg.png) !important;
  background-repeat: repeat;
  block-size: calc(100vh - 347px);
  -webkit-box-flex: 2;

  .messages-loading-status {
    position: sticky;
    top: 0;
    z-index: 1;
    margin: 4px 0;
  }
}
</style>

<style scoped>
.chat-window {
  height: 100%;
  /* background: #fff; */
  border-radius: 8px;
  overflow: hidden;
}

.chat-container {
  display: flex;
  height: 100%;
  gap: 10px;
}

.chat-main {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  min-width: 0;
  transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

/* 右侧面板样式 */
.chat-panel {
  flex: 0 0 320px;
  /* 固定宽度,不伸缩 */
  height: 100%;
  /* border-left: 1px solid #eee; */
  /* background: #fff; */
  display: flex;
  flex-direction: column;
  /* transform: translateX(320px); */
  /* transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); */
  /* margin-right: -320px; */
  /* 初始状态收起 */
  /* box-shadow: -2px 0 8px rgba(0, 0, 0, 0.05); */
}

.panel-header {
  padding: 16px;
  border-bottom: 1px solid #eee;
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 66px;

  h3 {
    margin: 0;
    font-size: 16px;
  }

  .close-panel-btn {
    background: none;
    border: none;
    cursor: pointer;
    color: #999;

    &:hover {
      color: #666;
    }
  }
}

.panel-content {
  flex: 1;
  /* overflow-y: auto; */
  /* padding: 16px; */
  opacity: 0;
  transition: opacity 0.2s ease;
  transition-delay: 0.1s;
}

.chat-main {
  background: #fff;
}

.chat-main,
.chat-panel {
  border-radius: 8px !important;
}

.chat-container.with-panel {
  .chat-main {
    width: calc(100% - 320px);
  }

  .chat-panel {
    transform: translateX(0);
    margin-right: 0;
  }
}

.chat-container.with-panel .panel-content {
  opacity: 1;
}

/* 聊天窗口布局 */
.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  border-bottom: 1px solid #e6e6e6;
}

.customer-details h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 500;
}

.status {
  font-size: 12px;
  color: #666;
  margin-left: 8px;
}

.chat-actions {
  display: flex;
  gap: 8px;
}

.action-btn,
.toggle-panel-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  background: none;
  border: none;
  color: #666;
}

.action-btn:hover,
.toggle-panel-btn:hover {
  background: #f5f5f5;
  color: #2196f3;
}

/* 统一图标大小 */
.action-btn span[class^='icon-'],
.toggle-panel-btn span[class^='icon-'],
.emoji-btn span[class^='icon-'],
.attachment-btn span[class^='icon-'],
.voice-btn span[class^='icon-'],
.translate-btn span[class^='icon-'] {
  font-size: 24px;
  /* 增大图标尺寸 */
}

/* 发送按钮图标 */
.send-btn span[class^='icon-'] {
  font-size: 22px;
}

/* 消息状态图标 */
.message-meta .status span[class^='icon-'] {
  font-size: 16px;
  vertical-align: middle;
}

/* 加载动画图标特殊处理 */
.icon-[line-md--loading-loop] {
  font-size: 18px;
  display: inline-flex;
}

/* 滚动到底部按钮图标 */
.scroll-bottom-btn span[class^='icon-'] {
  font-size: 24px;
}

/* 工具栏按钮样式 */
.input-actions button {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  color: #666;
  cursor: pointer;
  transition: all 0.2s;
}

.input-actions button:hover {
  background: rgba(0, 0, 0, 0.05);
  color: #2196f3;
}

/* 发送按钮特殊样式 */
.send-btn {
  width: 40px !important;
  /* 稍微大一点 */
  height: 40px !important;
  background: #2196f3 !important;
  color: white !important;
  margin-left: 4px;
}

.send-btn:hover {
  background: #1976d2 !important;
  transform: scale(1.05);
}

.send-btn:disabled {
  background: #ccc !important;
  cursor: not-allowed;
  transform: none;
}

/* 消息列表区域 */
.chat-messages {
  position: relative;
  flex: 1;
  padding: 20px;
  background: #e7ebf0;
  overflow-y: auto;
  overflow-x: hidden;
}

.message {
  display: flex;
  margin-top: 20px;
  /* margin-bottom: 20px; */
  align-items: flex-end;
  max-width: 85%;
  width: 100%;
}

.message.received {
  margin-right: auto;
}

.message.sent {
  margin-left: auto;
  flex-direction: row-reverse;
}

.message img {
  width: 35px;
  height: 35px;
  border-radius: 50%;
  margin: 0 8px;
}

.message-content {
  position: relative;
  max-width: 100%;
  padding: 12px 16px;
  border-radius: 0 18px 18px 18px !important;
  word-wrap: break-word;
  overflow-wrap: break-word;
  word-break: break-word;
  min-width: 150px;
}

.message-content p {
  margin: 0;
  white-space: pre-wrap;
  overflow-wrap: break-word;
  word-break: break-word;
}

.message {
  display: flex;
  align-items: flex-start;
}

.message-my-avatar {
  margin-left: 8px;
}

.message.received .message-content {
  background: #fff;
  border-bottom-left-radius: 4px;
  margin-right: 40px;
  border-radius: 0 18px 18px 18px !important;
}

.message.sent .message-content {
  /* #background: #2196f3; */
  border-radius: 18px 0 18px 18px !important;
  color: #444;
  border-bottom-right-radius: 4px;
  margin-left: 40px;
  background: #caf9d2 !important;
}

.message-footer {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 4px;
}

.message-timestamp-wrapper {
  width: 100%;
  display: flex;
  justify-content: flex-end;
  /* 右对齐时间和状态 */
  margin-top: 4px;
}

.message.sent .message-footer {
  justify-content: flex-end;
  /* //color: rgba(255, 255, 255, 0.7); */
  color: #444;
}

.time {
  font-size: 11px;
  color: #8e8e8e;
}

.message.sent .time {
  /* #color: rgba(255, 255, 255, 0.7); */
  color: #444;
}

.message-status {
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.message-status .status-icon {
  font-size: 18px;
  /* 增大已读/未读图标 */
}

.message.sent .message-status {
  color: #444;
}

/* 修改消息操作按钮样式 */
.message-actions {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  z-index: 1;
}

.message-actions button:hover {
  background: transparent !important;
}

/* 发送消息时按钮在左边 */
.message.sent .message-actions {
  left: -18px;
}

/* 接收消息时按钮在右边 */
.message.received .message-actions {
  right: -18px;
}

.message-more-btn {
  border-radius: 4px;
  background: transparent;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  rotate: 90deg;
  font-size: 20px;
  color: #d9d9d9 !important;
  /* box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1); */
}

.message-more-btn span {
  font-size: 16px;
  color: #666;
}

.message-more-btn:hover {
  background: #f5f5f5;
}

/* 错误消息样式 */
.message-content.error {
  border: 1px solid rgba(255, 68, 68, 0.3);
  background: rgba(255, 68, 68, 0.05) !important;
  color: #333 !important;
}

.message-error {
  color: #ff4444;
  font-size: 12px;
  margin-top: 8px;
  padding: 4px 8px;
  background: rgba(255, 68, 68, 0.1);
  border-radius: 4px;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.retry-btn {
  background: none;
  border: none;
  color: #2196f3;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 4px;
  transition: all 0.2s;
}

.retry-btn:hover {
  background: rgba(33, 150, 243, 0.1);
}

.retry-btn span {
  font-size: 14px;
}

/* 发送中状态 */
.message.sending .message-status {
  color: #999;
}

.message.sending .icon-[line-md--loading-loop] {
  font-size: 18px;
  display: inline-flex;
}

/* 发送失败状态 */
.message.failed .message-status {
  color: #ff4444;
}

.message.failed .icon-[material-symbols--warning-outline] {
  color: #ff4444;
  font-size: 18px;
}

/* 滚动按钮 */
.scroll-bottom-btn {
  position: absolute;
  right: 12px;
  top: -60px;
  /* 距离输入框的距离 */
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: white;
  border: none;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #666;
  transition: all 0.3s ease;
  z-index: 2000;
}

.scroll-bottom-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.15);
}

.unread-badge {
  position: absolute;
  top: -5px;
  right: -5px;
  min-width: 18px;
  height: 18px;
  background: #ff4444;
  color: white;
  border-radius: 9px;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 5px;
}

/* 输入区域 */
.chat-input {
  padding: 8px;
  background: transparent;
  /* border-top: 1px solid #e6e6e6; */
  position: relative;
}

.input-wrapper {
  display: flex;
  align-items: flex-end;
  background: #f5f5f5;
  border-radius: 16px;
  padding: 8px 15px;
  gap: 10px;
}

#messageInput {
  flex: 1;
  border: none;
  background: none;
  padding: 8px 0;
  max-height: 100px;
  min-height: 24px;
  resize: none;
  font-family: inherit;
  font-size: 14px;
  line-height: 1.5;
}

.input-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.emoji-btn,
.attachment-btn,
.voice-btn,
.translate-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  color: #666;
  cursor: pointer;
  transition: all 0.2s;
}

.emoji-btn:hover,
.attachment-btn:hover,
.voice-btn:hover,
.translate-btn:hover {
  background: rgba(0, 0, 0, 0.05);
  color: #2196f3;
}

/* 表单样式 */
.info-section {
  margin-bottom: 24px;

  .form-row {
    display: flex;
    gap: 16px;

    .ant-form-item {
      flex: 1;
    }
  }

  .full-width {
    width: 100%;
  }

  .save-btn {
    width: 100%;
    margin-top: 16px;
  }
}

/* 快捷回复和特别关注的容器 */
.panel-sections {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  /* 允许子元素收缩 */
}

/* 快捷回复区域 */
.quick-reply-section {
  margin-bottom: 24px;

  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
  }

  .quick-reply-list {
    //display: flex;
    //flex-wrap: wrap;
    //gap: 8px;
  }

  .quick-reply-item {
    cursor: pointer;
    transition: all 0.2s;
    margin-top: 6px;

    &:hover {
      background: #e6f7ff;
      border-color: #1890ff;
    }
  }
}

/* 特别关注区域 */
.starred-chats-section {
  .starred-chats-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .starred-chat-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px;
    cursor: pointer;

    .ant-avatar {
      flex-shrink: 0;
    }

    .starred-chat-info {
      flex: 1;
      min-width: 0;

      h5 {
        margin: 0;
        font-size: 14px;
        margin-bottom: 4px;
      }

      p {
        margin: 0;
        font-size: 12px;
        color: #999;
      }
    }
  }
}

/* 统一标题样式 */
h4 {
  margin: 0 0 15px 0;
  font-size: 14px;
  color: #333;
}

/* 恢复聊天区域的滚动条样式 */
.chat-messages::-webkit-scrollbar {
  width: 6px;
}

.chat-messages::-webkit-scrollbar-thumb {
  background: transparent;
  border-radius: 3px;
}

.chat-messages:hover::-webkit-scrollbar-thumb {
  background: rgba(0, 0, 0, 0.2);
}

/* 右侧面板的滚动条样式 */
.quick-reply-list::-webkit-scrollbar,
.starred-chats-list::-webkit-scrollbar {
  width: 4px;
}

.quick-reply-list::-webkit-scrollbar-thumb,
.starred-chats-list::-webkit-scrollbar-thumb {
  background: transparent;
  border-radius: 2px;
}

.quick-reply-list:hover::-webkit-scrollbar-thumb,
.starred-chats-list:hover::-webkit-scrollbar-thumb {
  background: rgba(0, 0, 0, 0.2);
}

/* 移除所有输入框的选中效果 */
input,
textarea,
.input-wrapper,
[contenteditable='true'] {
  outline: none !important;
  box-shadow: none !important;
  border-color: #ddd !important;

  &:focus,
  &:focus-visible,
  &:focus-within {
    outline: none !important;
    box-shadow: none !important;
    border-color: #ddd !important;
  }
}

/* 修改消息输入框样式 */
.chat-input {
  .input-wrapper {
    border: none !important;
    background: none;

    &:focus,
    &:focus-visible,
    &:focus-within {
      border: none !important;
      outline: none !important;
      box-shadow: none !important;
    }
  }

  [contenteditable='true'] {
    outline: none !important;
    border: none !important;
    box-shadow: none !important;

    &:focus,
    &:focus-visible {
      outline: none !important;
      border: none !important;
      box-shadow: none !important;
    }
  }
}

/* 修改表单输入框样式 */
.form-group {

  input,
  textarea {
    border: 1px solid #ddd;
    transition: border-color 0.2s;

    &:hover {
      border-color: #ccc;
    }

    &:focus,
    &:focus-visible {
      border-color: #ddd !important;
      outline: none !important;
      box-shadow: none !important;
    }
  }
}

/* 确保覆盖 ant-design-vue 的默认样式 */
:deep(.ant-input),
:deep(.ant-input-affix-wrapper) {

  &:focus,
  &-focused,
  &:hover {
    border-color: #ddd !important;
    box-shadow: none !important;
  }
}

.messages-loading-status {
  text-align: center;
  padding: 8px 0;
  color: #999;
  font-size: 12px;
}

.no-more-text {
  color: #999;
  font-size: 12px;
}

/* 确保loading状态显示在顶部 */
.chat-messages {
  display: flex;
  flex-direction: column;
}

.messages-loading-status {
  flex-shrink: 0;
}
</style>

<style lang="scss" scoped>
.message.sent {
  .isDel {
    background: rgba(0, 0, 0, 0) !important;
  }
}

.translated-message-wrapper {
  .original-text {
    color: #333;
    margin-bottom: 8px;
  }

  .translation-divider {
    position: relative;
    //height: 1px;
    background: repeating-linear-gradient(90deg,
        #e8e8e8 0px,
        #e8e8e8 4px,
        transparent 4px,
        transparent 8px);
    margin: 4px 0;

    .divider-text {
      position: absolute;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      background: white;
      padding: 0 8px;
      color: #999;
      font-size: 12px;
      font-weight: normal;
    }
  }

  .translated-text {
    // 下划线属性
    text-decoration: dotted;
    color: #7e899e;
    margin-top: 4px;
    font-size: 12px;
  }
}

.translated-text {
  text-decoration: dotted;
  color: #7e899e;
  margin-top: 4px;
  font-size: 12px;
}

// 修改消息气泡样式以适应翻译内容
.message {
  &.sent {
    .translated-message-wrapper {
      .translation-divider {
        .divider-text {
          background: #e6f7ff; // 发送消息的背景色
        }
      }
    }
  }

  &.received {
    .translated-message-wrapper {
      .translation-divider {
        .divider-text {
          background: white; // 接收消息的背景色
        }
      }
    }
  }

  .message-content {
    padding: 8px 12px;
    border-radius: 8px;
    max-width: 60%;
    word-break: break-word;

    &.sent {
      background: #e6f7ff;
    }

    &.received {
      background: white;
    }
  }
}

.icon-hover {
  background: rgba(0, 0, 0, 0.05) !important;
  color: #2196f3 !important;
}
</style>

<style>
/* 通用卡片样式 */
.contact-card,
.product-link-card,
.product-detail-card {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  max-width: 400px;
  overflow: hidden;
}

/* 联系人卡片 */
.contact-card {
  width: 180px;
  padding: 12px;
}

.contact-header {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12px;
  color: rgba(5, 185, 26, 1);
  font-size: 14px;
}

.icon-chat {
  margin-left: 20px;
  font-size: 24px;
  cursor: pointer;
}

.contact-row {
  display: flex;
  align-items: center;
  margin: 8px 0;
}

.contact-name {
  font-size: 14px;
  font-weight: bold;
  margin-left: 8px;
}

.contact-phone {
  font-size: 14px;
  font-style: italic;
  margin-left: 8px;
  cursor: pointer;
}

.icon-copy {
  margin-left: 8px;
  cursor: pointer;
  opacity: 0.8;
}

/* 商品链接卡片 */
.product-link-card {
  width: 100%;
}

.card-title {
  background: #f5f5f5;
  color: #666;
  font-size: 10px;
  padding: 8px 10px;
  margin: 0;
  border-bottom: 1px solid #eee;
}

.card-content {
  padding: 12px;
}

.product-desc {
  color: #666;
  font-size: 14px;
  margin: 0 0 10px;
}

.product-id {
  font-size: 14px;
  margin: 0;
}

/* 商品详情卡片 */
.product-detail-card {
  width: 100%;
}

.card-body {
  display: flex;
  padding: 12px;
  gap: 12px;
}

.product-image {
  width: 80px;
  height: 80px;
  flex-shrink: 0;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 4px;
}

.product-info {
  flex: 1;
}

.product-title {
  font-size: 16px;
  font-weight: 500;
  margin: 0 0 4px;
}

.product-desc {
  font-size: 13px;
  color: #666;
  margin: 0 0 4px;
}

.product-link {
  color: #1890ff;
  font-size: 14px;
  text-decoration: none;
}

.card-footer {
  padding: 12px;
  border-top: 1px solid #f0f0f0;
  color: #999;
  font-size: 13px;
}

/* 更新复制图标的样式 */
.icon-copy {
  cursor: pointer;
  fill: rgba(0, 0, 0, 1);
  margin-left: 8px;
  vertical-align: middle;
  transition: all 0.3s;
}

.icon-copy:hover {
  fill: #1890ff;
  transform: scale(1.1);
}
</style>
<style lang="scss" scoped>
.card-msg-product {
  overflow: hidden;
  /* 确保内容不会溢出圆角 */
  border-radius: 8px;
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 8%);
  inline-size: 100%;
  max-inline-size: 400px;
}

/* 标题样式 */
.card-title-tip {
  position: sticky;
  /* 固定在顶部 */
  z-index: 1;
  /* 确保标题始终在内容之上 */
  margin: 0;
  background: #f5f5f5;
  border-block-end: 1px solid #eee;
  border-start-end-radius: 8px;
  /* 与卡片右上角圆角一致 */
  border-start-start-radius: 8px;
  /* 与卡片左上角圆角一致 */
  color: #666;
  font-size: 10px;
  inset-block-start: 0;
  padding-block: 8px;
  padding-inline: 10px;
}

/* 内容区域样式 */
.card-top {
  display: flex;
}

.card-img-product {
  flex-shrink: 0;
  block-size: 80px;
  inline-size: 80px;
  //margin: 2px 12px;
  margin-right: 12px;
}

.card-img-product-img {
  border-radius: 4px;
  block-size: 100% !important;
  inline-size: 100% !important;
  width: 100% !important;
  height: 100% !important;
  object-fit: cover;
  //margin: 2px 4px;
  border-radius: 8px !important;
}

.card-text-product {
  padding: 12px;
  border-block-start: 1px solid #f0f0f0;
}

.card-content-product-text {
  display: -webkit-box;
  overflow: hidden;
  margin: 0;
  border-block-start: 1px solid #f0f0f0;
  -webkit-box-orient: vertical;
  color: #999 !important;
  font-size: 13px;
  padding-block: 10px 0;
  padding: 2px 2px;
}

/* 商品卡片图标 */
.card-msg-product {
  display: flex;
  flex-direction: column;
  border-radius: 8px;
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 8%);
  inline-size: 100%;
  max-inline-size: 400px;
  /* 可根据需要调整卡片最大宽度 */
  text-align: start !important;
}

/* 上部分容器 */
.card-top {
  display: flex;
  gap: 12px;
}

/* 商品图片容器 */
.card-img-product {
  flex-shrink: 0;
  block-size: 80px;
  inline-size: 80px;
}

.card-img-product img {
  border-radius: 4px;
  block-size: 100%;
  inline-size: 100%;
  object-fit: cover;
}

/* 右侧内容区 */
.card-content-product {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
}

/* 标题样式 */
.card-content-product h3 {
  display: -webkit-box;
  overflow: hidden;
  margin: 0;
  -webkit-box-orient: vertical;
  font-size: 16px;
  font-weight: 500;
}

//.card-content-product p {
//  display: -webkit-box;
//
//  // overflow: hidden;
//  margin: 0;
//  -webkit-box-orient: vertical;
//  color: #666;
//  font-size: 13px;
//
//  // -webkit-line-clamp: 2;
//  // text-overflow: ellipsis;
//}

/* 底部文本样式 */
.card-text-product {
  border-block-start: 1px solid #f0f0f0;
  color: #999;
  font-size: 13px;
  padding-block-start: 8px;
}

.merchant-card {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  max-width: 400px;
  overflow: hidden;
  transition: all 0.3s ease;
}

.merchant-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

/* 卡片头部 */
.card-header {
  background: #f5f5f5;
  border-bottom: 1px solid #eee;
  color: #666;
  font-size: 12px;
  padding: 8px 12px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.card-header .icon-[material-symbols--store] {
  font-size: 16px;
  color: #666;
}

.header-text {
  font-weight: 500;
}

/* 卡片内容区 */
.card-content {
  padding: 12px 16px;
}

.merchant-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.merchant-name {
  color: #333;
  font-size: 16px;
  font-weight: 500;
  margin: 0;
  /* 文本超出显示省略号 */
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.merchant-desc {
  color: #666;
  font-size: 12px;
  line-height: 1.5;
  margin: 0;
  /* 多行文本超出显示省略号 */
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}

.merchant-id {
  color: #999;
  font-size: 12px;
  margin-top: 4px;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .merchant-card {
    max-width: 100%;
  }

  .card-content {
    padding: 10px 12px;
  }

  .merchant-name {
    font-size: 15px;
  }

  .merchant-desc {
    font-size: 13px;
  }
}

/* 暗色主题适配 */
@media (prefers-color-scheme: dark) {
  .merchant-card {
    background: #1a1a1a;
  }

  .card-header {
    background: #2a2a2a;
    border-bottom-color: #333;
  }

  .merchant-name {
    color: #fff;
  }

  .merchant-desc {
    color: #999;
  }

  .merchant-id {
    color: #666;
  }
}

.send-text {
  // background: #caf9d2;
}

.receive-text {
  // background: #fff;
}

.sent-footer {
  justify-content: flex-end;
  /* //color: rgba(255, 255, 255, 0.7); */
  color: #444;
  margin-right: 50px;
}

.received-footer {
  justify-content: flex-start;
  /* //color: rgba(255, 255, 255, 0.7); */
  color: #444;
  margin-left: 60px;
}

.message-username {
  // position: relative;
  // top: 10px;
  // left: 50px;
  color: #76eb89 !important;
  font-size: 12px;
  border-left: 3px solid #76eb89;
  padding: 0;
  padding-left: 5px;
  margin-bottom: 1px;
}
</style>
