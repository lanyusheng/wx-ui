<template>
  <div class="chat-list-container">
    <div class="chat-list-header">
      <div class="search-container">
<!--        <input type="text" placeholder="手机号/联系人/备注" class="search-input" />-->
<!--        <span class="search-icon">-->
<!--          <i class="icon-search">🔍</i>-->
<!--        </span>-->
<!--        <div class="filter-btn">-->
<!--          全部筛选 <i class="icon-down">▼</i>-->
<!--        </div>-->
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
        :class="{ 'chat-item-active': selectedItemIndex === index }"
        @click="selectItem(index)"
      >
        <div class="avatar-container">
          <div class="online-status" :class="{ 'status-online': item.online }"></div>
          <img src="/man.png" class="avatar" />
        </div>
        <div class="chat-info">
          <!-- 如果有昵称，显示昵称，否则只显示ID -->
          <div class="chat-header">
            <div class="chat-name" v-if="item.name">
              <span class="name-text">{{ item.name }}</span>
<!--              <span v-if="item.tag" class="user-tag" :class="item.tagType">{{ item.tag }}</span>-->
              <img src="/chat_label_vip@2x.png" class="vip-icon" />
              <img src="/chat_label_new@2x.png" class="vip-icon" />
            </div>
            <div class="chat-time">{{ item.time }}</div>
          </div>

          <!--          &lt;!&ndash; 始终显示ID信息 &ndash;&gt;-->
          <!--          <div class="chat-id">-->
          <!--            <div class="id-container">-->
          <!--              <span class="id-label">我:</span>-->
          <!--              <span class="id-value">{{ item.myId }}</span>-->
          <!--            </div>-->
          <!--            <div class="id-container">-->
          <!--              <span class="id-label">对方:</span>-->
          <!--              <span class="id-value">{{ item.contactId }}</span>-->
          <!--            </div>-->
          <!--          </div>-->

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
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ChatListLongId',
  data() {
    return {
      // 定义标签页
      tabs: [
        { name: '会话', type: 'chat' },
        { name: '账号', type: 'account' },
        { name: '联系人', type: 'contact' }
      ],
      activeTabIndex: 0, // 当前激活的标签索引
      selectedItemIndex: 1, // 当前选中的列表项索引
      chatList: [
        {
          name: '麦麦',
          tag: 'VIP',
          tagType: 'vip',
          time: '12:00',
          myId: '13812345678901234',
          contactId: '13987654321098765',
          lastMessage: '坐席号隐藏显示',
          unread: 1,
          online: true,
          reactions: ['🍎', '🎁', '❤️', '📢']
        },
        {
          // 无昵称的情况
          time: '12:00',
          myId: '13812345678901234',
          contactId: '13900001111222333',
          lastMessage: '点击，头像边框颜色区分被动主动...',
          unread: 1,
          online: true,
          reactions: ['🍎', '🎁', '❤️', '📢']
        },
        {
          name: '麦麦',
          tag: 'VIP',
          tagType: 'vip',
          time: '12:00',
          myId: '13812345678901234',
          contactId: '13922223333444555',
          lastMessage: '鼠标移入展示标签内容',
          unread: 999,
          online: true,
          reactions: ['🍎', '🎁', '❤️', '📢']
        }
      ]
    };
  },
  methods: {
    // 切换标签页
    switchTab(index) {
      this.activeTabIndex = index;
      // 可以在这里根据不同的标签类型加载不同的数据
      // this.loadDataByTabType(this.tabs[index].type);
    },

    // 选择列表项
    selectItem(index) {
      this.selectedItemIndex = index;
      // 可以在这里触发事件或执行其他操作
      this.$emit('item-selected', this.chatList[index]);
    },

    // 根据标签类型加载数据的方法（示例）
    loadDataByTabType(type) {
      // 这里可以根据不同的标签类型加载不同的数据
      console.log(`加载${type}类型的数据`);
      // 实际项目中可能需要调用API或从store获取数据
    }
  }
};
</script>

<style lang="scss" scoped>
// 定义变量
$primary-color: #07c160;
$border-color: #e0e0e0;
$text-color: #333;
$text-light: #666;
$text-lighter: #999999;
$bg-hover: #f0f0f0;
$bg-active: #E9FFEF;
$badge-color: #FC2C77;
$vip-color: #ff9c00;

.chat-list-container {
  width: 100%;
  height: 100%;
  //background-color: #f5f5f5;
  //border-right: 1px solid $border-color;
  display: flex;
  flex-direction: column;
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;

  .chat-list-header {
    padding: 10px;
    border-bottom: 1px solid $border-color;
    height: 63px;
    background: #FFFFFF;
    border-radius: 0px 0px 10px 10px;
    margin-top: 1px;

  }

  .tab-container {
    display: flex;
    border-bottom: 1px solid $border-color;
    margin-bottom: 10px;

    .tab {
      flex: 1;
      text-align: center;
      padding: 8px 0;
      font-size: 15px;
      color: $text-light;
      cursor: pointer;
      transition: color 0.3s, border-bottom 0.3s;

      &:hover {
        color: lighten($primary-color, 10%);
      }

      &.active {
        color: $primary-color;
        border-bottom: 2px solid $primary-color;
      }
    }
  }

  .search-container {
    position: relative;
    margin-bottom: 10px;
    display: flex;
    align-items: center;

    .search-input {
      flex: 1;
      padding: 8px 30px 8px 10px;
      border-radius: 4px;
      border: 1px solid $border-color;
      font-size: 14px;
      background-color: #fff;
    }

    .search-icon {
      position: absolute;
      right: 80px;
      color: $text-lighter;
      font-size: 14px;
    }

    .filter-btn {
      margin-left: 5px;
      white-space: nowrap;
      color: $text-light;
      font-size: 13px;
      cursor: pointer;

      .icon-down {
        font-size: 10px;
      }
    }
  }

  .contact-count {
    font-size: 12px;
    color: $text-lighter;
    display: flex;
    justify-content: space-between;
    align-items: center;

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
  }

  .chat-list {
    flex: 1;
    overflow-y: auto;
    background: white;
    border-radius: 10px 10px 10px 10px;
    margin-top: 6px;

    .chat-item {
      display: flex;
      padding: 10px;
      height: 100px;
      //border-bottom: 1px solid #f0f0f0;
      cursor: pointer;
      transition: background-color 0.2s;
      border-radius: 8px;

      &:not(.chat-item-active):hover {
        background-color: $bg-hover;
      }

      &-active {
        background-color: $bg-active;
      }

      .avatar-container {
        position: relative;
        margin-right: 8px;
        flex-shrink: 0;

        .avatar {
          width: 50px;
          height: 50px;
          border-radius: 50%;
          object-fit: cover;
          position: relative;
          z-index: 1;
          //background: red;
          //padding: 2px;
        }

        //&::before {
        //  content: '';
        //  position: absolute;
        //  top: -4px;
        //  left: -4px;
        //  right: -4px;
        //  bottom: -4px;
        //  border-radius: 50%;
        //  background-color: rgba(100, 180, 255, 0.3);
        //  z-index: 0;
        //}

        .online-status {
          position: absolute;
          width: 11.5px;
          height: 11.5px;
          border-radius: 50%;
          background-color: #ccc;
          border: 2px solid #f5f5f5;
          left: -1px;
          top: 4px;
          z-index: 2;

          &.status-online {
            background-color: $primary-color;
          }
        }
      }

      .chat-info {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;

        .chat-header {
          display: flex;
          justify-content: space-between;
          margin-bottom: 2px;
          align-items: center;

          .chat-name {
            display: flex;
            align-items: center;
            max-width: 70%;
            .vip-icon{
              width: 32px;
              height: 16px;
              object-fit: cover;
              margin-left: 6px;
            }

            .name-text {
              font-size: 14px;
              font-weight: 500;
              color: $text-color;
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

              &.vip {
                background-color: $vip-color;
              }

              &.new {
                background-color: $primary-color;
              }
            }
          }

          .chat-time {
            font-size: 11px;
            color: $text-lighter;
            white-space: nowrap;
          }
        }

        .chat-id {
          display: flex;
          flex-direction: column;
          margin-bottom: 2px;
          font-size: 11px;
          color: $text-light;

          .id-container {
            display: flex;
            align-items: center;
            overflow: hidden;

            .id-label {
              flex-shrink: 0;
              margin-right: 4px;
              font-weight: 500;
            }

            .id-value {
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
            }
          }
        }

        .chat-content {
          display: flex;
          justify-content: space-between;
          margin-bottom: 4px;
          align-items: center;

          .last-message {
            font-size: 12px;
            color: $text-lighter;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            flex: 1;
            margin-top: 3px;
          }

          .unread-badge {
            min-width: 18px;
            height: 18px;
            border-radius: 9px;
            background-color: $badge-color;
            color: white;
            font-size: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 0 4px;
            margin-left: 5px;
            flex-shrink: 0;

            &.large-badge {
              min-width: 22px;
            }
          }
        }

        .chat-reactions {
          display: flex;
          gap: 5px;
          overflow: hidden;

          .reaction-icon {
            font-size: 16px;
          }
        }
      }
    }
  }
}
</style>
