// src/stores/cart.js
import { defineStore } from 'pinia';
// API 导入
import {
  externalCustomerSystemUsersPage,
  externalCustomerSystemPage
} from '#/api/';
import { useAccessStore, useUserStore } from '@vben/stores';
const userStore = useUserStore();
import {getTextAvatar,groupArrayByKey} from '#/utils/uUid'
export const useChatStore = defineStore('chat', {
  // 1. 定义状态 (state)
  state: () => ({
    loading: false,

    UidGroupList:[],// uid分组
    UidGroupMap: new Map<string, any>(),// uid分组map,key是groupId value是group对象
    selectedGroupId: '', //当前选中的group组

    UidList: [], // uid账号list
    UidMap: new Map<string, any>(),// uid账号map key是uid value是对象
    selectedUid: '',  // 当前选中的uid

  }),

  // 2. 定义 getters (计算属性)
  getters: {
    // 获取所有账号
    getUidList: (state) => state.UidList,
    // totalItems: (state) =>{
    //  return  state.cartItems.reduce((sum, item) => sum + item.quantity, 0)
    // }

    // // 计算购物车中商品的总数量
    // totalItems: (state) =>
    //   state.cartItems.reduce((sum, item) => sum + item.quantity, 0),
    //
    // // 计算购物车中商品的总价
    // totalPrice: (state) =>
    //   state.cartItems.reduce(
    //     (sum, item) => sum + item.price * item.quantity,
    //     0
    //   ),
    //
    // // 获取购物车中某个商品的数量
    // getItemQuantity: (state) => (id) =>
    //   state.cartItems.find((item) => item.id === id)?.quantity || 0,
    //
    // // 检查购物车是否为空
    // isCartEmpty: (state) => state.cartItems.length === 0,
  },

  // 3. 定义 actions (处理逻辑)
  actions: {
    // 选择账号
    selectUidGroup(groupId: string) {
      // 开始时间
      const startTime = performance.now()
      this.selectedGroupId=groupId;
      // 执行操作
      this.UidGroupList = this.UidGroupList.map(group => ({
        ...group,
        isSelected: group.groupId === groupId
      }));


      //查询当前group的List中有没有选中的





      // 结束时间
      const endTime = performance.now()
      // 计算执行时间（毫秒）
      const executionTime = endTime - startTime

      // 打印执行时间
      //console.log(`selectAccount 执行时间: ${executionTime.toFixed(2)}ms`)
      //console.log(`选中分组操作:处理的数量: ${this.UidGroupList.length}`);
    },

    //初始化UidList
    // 使用 async/await 语法定义异步 action
    async initUidList() {
      try {
        // 可以在 action 开始时设置加载状态
        this.loading = true;

        // 调用 API 接口
        const response = await externalCustomerSystemUsersPage({
          page: 1,
          pageSize: 10000000,
          allBinds:true,
          bindSeats:userStore.userInfo.userId
        })

        //增加前端属性
        // 使用 map 为每个项目添加前端属性
        // let UidList = response.items.map(item => ({
        //   ...item,  // 保留原有属性
        //   isSelected: false , // 是否选中
        //   headImage:!item.headImage? getTextAvatar(item.Uid):item.headImage
        // }))


        this.UidList = response.items.map(item => {
          const processedItem = {
            ...item,
            isSelected: false,
            headImage: !item.headImage ? getTextAvatar(item.Uid) : item.headImage
          }

          // 处理分组 - 直接使用 this 访问 store 状态
          if (!this.UidGroupMap.has(item.groupId)) {
            this.UidGroupMap.set(item.groupId, [])
            this.UidGroupList.push({
              groupId: item.groupId,
              groupName: item.groupName,
              count: 0
            })
          }
          this.UidGroupMap.get(item.groupId).push(processedItem)

          return processedItem
        })



        // let UidGroup=groupArrayByKey(UidList,"groupId","children");
        //
        //  UidGroup= UidGroup.map(item => ({
        //    ...item,  // 保留原有属性
        //     isSelected: false , // 是否选中
        //    headImage: getTextAvatar(item.groupName)
        //  }))
        //  //console.log("UidGroup",UidGroup);




        //
        // this.UidList=UidList;

      } catch (error) {
        // 错误处理
        console.error('初始化账号列表失败:', error)
        throw error
      } finally {
        // 完成后重置加载状态
        this.loading = false
      }
    },
    // 选择账号
    selectUid(uid: string) {
      // 开始时间
      const startTime = performance.now()
      this.selectedUid=uid;
      // 执行操作
      this.UidList = this.UidList.map(account => ({
        ...account,
        isSelected: account.uid === uid
      }))

      // 结束时间
      const endTime = performance.now()
      // 计算执行时间（毫秒）
      const executionTime = endTime - startTime

      // 打印执行时间
      //console.log(`selectAccount 执行时间: ${executionTime.toFixed(2)}ms`)
      //console.log(`选中账号操作:处理的数量: ${this.UidList.length}`)
      // 如果执行时间超过某个阈值，可以打印警告
      if (executionTime > 100) {
        console.warn('selectAccount 执行时间过长，可能需要优化')
        console.table(this.UidList) // 打印当前账号列表状态
      }
    },

    // 清除选中状态
    clearUidSelection() {
      this.UidList = this.UidList.map(account => ({
        ...account,
        isSelected: false
      }))
    }



    // // 添加商品到购物车
    // addToCart(product) {
    //   const existingItem = this.cartItems.find(
    //     (item) => item.id === product.id
    //   );
    //
    //   if (existingItem) {
    //     existingItem.quantity += 1;
    //   } else {
    //     this.cartItems.push({ ...product, quantity: 1 });
    //   }
    // },
    //
    // // 增加商品数量
    // increaseQuantity(id) {
    //   const item = this.cartItems.find((item) => item.id === id);
    //   if (item) {
    //     item.quantity += 1;
    //   }
    // },
    //
    // // 减少商品数量
    // decreaseQuantity(id) {
    //   const item = this.cartItems.find((item) => item.id === id);
    //   if (item && item.quantity > 1) {
    //     item.quantity -= 1;
    //   } else if (item && item.quantity === 1) {
    //     // 如果数量为 1，则从购物车中移除该商品
    //     this.cartItems = this.cartItems.filter(
    //       (item) => item.id !== id
    //     );
    //   }
    // },
    //
    // // 清空购物车
    // clearCart() {
    //   this.cartItems = [];
    // },
  },
});
