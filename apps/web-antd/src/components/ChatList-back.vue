<template>
  <div class="chat-list-container">
    <div class="chat-list-header">
      <div class="tab-container">
        <div class="tab active">会话</div>
        <div class="tab">联系人</div>
      </div>
      <div class="search-container">
        <input type="text" placeholder="手机号/联系人/备注" class="search-input" />
        <span class="search-icon">
          <i class="icon-search">🔍</i>
        </span>
        <div class="filter-btn">
          全部筛选 <i class="icon-down">▼</i>
        </div>
      </div>
      <div class="contact-count">
        <div class="count-text">共100个 在线109 离线8 好友3 异常5 拉黑2</div>
        <span class="refresh-icon">🔄</span>
      </div>
    </div>

    <div class="chat-list">
      <div
        class="chat-item"
        v-for="(item, index) in chatList"
        :key="index"
        :class="{ 'chat-item-active': item.active, 'chat-item-hover': item.name.includes('hover') }"
      >
        <div class="avatar-container">
          <div class="online-status" :class="{ 'status-online': item.online }"></div>
          <img src="/avator.png" class="avatar" />
        </div>
        <div class="chat-info">
          <div class="chat-header">
            <div class="chat-name">
              <span class="name-text">{{ item.name }}</span>
              <span v-if="item.tag" class="user-tag" :class="item.tagType">{{ item.tag }}</span>
            </div>
            <div class="chat-time">{{ item.time }}</div>
          </div>
          <div class="chat-content">
            <div class="last-message">{{ item.lastMessage }}</div>
            <div v-if="item.unread" class="unread-badge" :class="{'large-badge': item.unread > 99}">
              {{ item.unread > 99 ? '99+' : item.unread }}
            </div>
          </div>
          <div class="chat-reactions">
            <span v-for="(reaction, rIndex) in item.reactions" :key="rIndex" class="reaction-icon">
              {{ reaction }}
            </span>
          </div>
        </div>
        <div class="hover-actions" v-if="item.name.includes('hover')">
          <span class="action-icon">⭐</span>
          <span class="action-icon">↗</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ChatList',
  data() {
    return {
      chatList: [
        {
          name: '麦麦',
          tag: 'VIP',
          tagType: 'vip',
          time: '12:00',
          lastMessage: '坐席号隐藏显示',
          unread: 1,
          online: true,
          reactions: ['🍎', '🎁', '❤️', '📢']
        },
        {
          name: '得得点击，头像边框颜色区分被动主动...点击，头像边框颜色区分被动主动...点击，头像边框颜色区分被动主动...点击，头像边框颜色区分被动主动...',
          tag: 'NEW',
          tagType: 'new',
          time: '12:00',
          lastMessage: '点击，头像边框颜色区分被动主动...点击，头像边框颜色区分被动主动...点击，头像边框颜色区分被动主动...点击，头像边框颜色区分被动主动...',
          unread: 1,
          online: true,
          active: true,
          reactions: ['🍎', '🎁', '❤️', '📢','🍎', '🎁', '❤️', '📢','🍎', '🎁', '❤️', '📢','🍎', '🎁', '❤️', '📢']
        },
        {
          name: '麦麦',
          tag: 'VIP',
          tagType: 'vip',
          time: '12:00',
          lastMessage: '鼠标移入展示标签内容',
          unread: 999,
          online: true,
          reactions: ['🍎', '🎁', '❤️', '📢']
        },
        {
          name: '麦麦',
          time: '12:00',
          lastMessage: '拉黑也可以在名字后面打标签',
          online: true,
          reactions: ['🍎']
        },
        {
          name: '群聊1',
          time: '12:00',
          lastMessage: '鼠标移入卡片显示置顶等',
          online: false,
          reactions: ['🎁', '❤️', '📢']
        },
        {
          name: '麦麦hover状态',
          time: '12:00',
          lastMessage: '鼠标移入卡片显示置顶等',
          online: true,
          reactions: ['🍎', '🎁', '❤️', '📢']
        },
        {
          name: '麦麦',
          time: '12:00',
          lastMessage: '拉黑也可以在名字后面打标签拉黑也可以在名字后面打标签拉黑也可以在名字后面打标签',
          online: true,
          reactions: ['🍎']
        }
      ]
    };
  }
};
</script>

<style scoped>
.chat-list-container {
  width: 100%;
  height: 100%;
  //background-color: #f5f5f5;
  //border-right: 1px solid #e0e0e0;
  display: flex;
  flex-direction: column;
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.chat-list-header {
  padding: 10px;
  border-bottom: 1px solid #e0e0e0;
}

.tab-container {
  display: flex;
  border-bottom: 1px solid #e0e0e0;
  margin-bottom: 10px;
}

.tab {
  flex: 1;
  text-align: center;
  padding: 8px 0;
  font-size: 15px;
  color: #666;
  cursor: pointer;
}

.tab.active {
  color: #07c160;
  border-bottom: 2px solid #07c160;
}

.search-container {
  position: relative;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
}

.search-input {
  flex: 1;
  padding: 8px 30px 8px 10px;
  border-radius: 4px;
  border: 1px solid #e0e0e0;
  font-size: 14px;
  background-color: #fff;
}

.search-icon {
  position: absolute;
  right: 80px;
  color: #999;
  font-size: 14px;
}

.filter-btn {
  margin-left: 5px;
  white-space: nowrap;
  color: #666;
  font-size: 13px;
  cursor: pointer;
}

.icon-down {
  font-size: 10px;
}

.contact-count {
  font-size: 12px;
  color: #999;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.count-text {
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.refresh-icon {
  cursor: pointer;
  margin-left: 5px;
}

.chat-list {
  flex: 1;
  overflow-y: auto;
}

.chat-item {
  display: flex;
  padding: 10px;
  //border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  transition: background-color 0.2s;
  position: relative;
}

.chat-item:hover {
  background-color: #f0f0f0;
}

.chat-item-active {
  background-color: #e6f7ff;
}

.chat-item-hover {
  background-color: #f0f0f0;
}

.avatar-container {
  position: relative;
  margin-right: 10px;
  flex-shrink: 0;
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 4px;
  object-fit: cover;
}

.online-status {
  position: absolute;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background-color: #ccc;
  border: 2px solid #f5f5f5;
  left: -2px;
  top: -2px;
  z-index: 1;
}

.status-online {
  background-color: #07c160;
}

.chat-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.chat-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 4px;
  align-items: center;
}

.chat-name {
  display: flex;
  align-items: center;
  max-width: 70%;
}

.name-text {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-tag {
  font-size: 10px;
  padding: 1px 4px;
  border-radius: 2px;
  margin-left: 5px;
  color: white;
  flex-shrink: 0;
}

.vip {
  background-color: #ff9c00;
}

.new {
  background-color: #07c160;
}

.chat-time {
  font-size: 12px;
  color: #999;
  white-space: nowrap;
}

.chat-content {
  display: flex;
  justify-content: space-between;
  margin-bottom: 4px;
  align-items: center;
}

.last-message {
  font-size: 13px;
  color: #999;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
}

.unread-badge {
  min-width: 18px;
  height: 18px;
  border-radius: 9px;
  background-color: #f43530;
  color: white;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 4px;
  margin-left: 5px;
  flex-shrink: 0;
}

.large-badge {
  min-width: 22px;
}

.chat-reactions {
  display: flex;
  gap: 5px;
  overflow: hidden;
}

.reaction-icon {
  font-size: 16px;
}

.hover-actions {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  gap: 10px;
}

.action-icon {
  font-size: 16px;
  color: #666;
}
</style>
