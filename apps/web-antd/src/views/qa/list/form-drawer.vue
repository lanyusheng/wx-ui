<script setup lang="ts">
/**
 * 坐席表单抽屉组件
 * 用于新增和编辑坐席信息
 */
import {
  Upload,
  Button
} from "ant-design-vue";


// 基础导入
import { computed, nextTick, ref } from "vue";
import { useVbenDrawer } from "@vben/common-ui";
import { $t } from "@vben/locales";
import { cloneDeep } from "@vben/utils";

// 表单相关
import { useVbenForm } from "#/adapter/form";
import {
  externalSysUserBaseInfo,
  externalQAKeyWordAdd
} from "#/api";
import { formDrawerSchema } from "./data";

// 定义事件
const emit = defineEmits<{
  reload: []
}>();

/**
 * 状态管理
 */
const isUpdate = ref(false);
const title = computed(() => {
  return isUpdate.value ? $t("page.编辑") : $t("page.新增");
});

/**
 * 表单初始化
 */
const [BasicForm, formApi] = useVbenForm({
  commonConfig: {
    formItemClass: "col-span-2",
    labelWidth: 110,
    componentProps: {
      class: "w-full"
    }
  },
  schema: formDrawerSchema(),
  showDefaultActions: false,
  wrapperClass: "grid-cols-2"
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
      const { id } = drawerApi.getData() as { id?: number | string };
      isUpdate.value = !!id;

      // 编辑模式下加载数据
      if (isUpdate.value && id) {
        let record = await externalSysUserBaseInfo(id);
        record = drawerApi.getData();
        await formApi.setValues(record);
      }

      // 更新表单字段属性
      formApi.updateSchema([
        {
          fieldName: "id",
          componentProps: {
            disabled: isUpdate.value
          }
        }
      ]);
    } catch (error) {
      console.error("初始化抽屉失败:", error);
    } finally {
      drawerApi.drawerLoading(false);
    }
  }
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
    const data = await formApi.getValues();
    console.log("formApi.data",data)

    // 获取表单数据并提交
    const tablbData = cloneDeep(await gridApi.grid.getCheckboxRecords(true));
    if(tablbData.length==0){
      message.error("请按照模版导入Ai情景分析词组")
      return;
    }
    // console.log("getCheckboxRecords", tablbData);
    // console.log("getCheckboxRecords", convertFlatToQAList(tablbData));
    // console.log("getCheckboxRecords", convertFlatToQAList(data));
    data.data=convertFlatToQAList(tablbData)
    await externalQAKeyWordAdd(data);

    // 提交成功后的处理
    emit("reload");
    await handleCancel();
  } catch (error) {
    console.error("提交表单失败:", error);
  } finally {
    drawerApi.drawerLoading(false);
  }
}

// 定义接口
// 定义接口
interface QAItem {
  q: string;
  a: string[];
}

// 扁平结构转换为QA列表

const convertFlatToQAList = (flatData: any[]): QAItem[] => {
  const qaMap = new Map<string, QAItem>();

  flatData.forEach(item => {
    // 只处理有 parentId 的项（即子节点）
    if (item.parentId !== null && item.parentName) {
      if (!qaMap.has(item.parentName)) {
        qaMap.set(item.parentName, {
          q: item.parentName,
          a: []
        });
      }

      // 将当前项的 name 添加到对应 parentName 的答案数组中
      qaMap.get(item.parentName)?.a.push(item.name);
    }
  });

  return Array.from(qaMap.values());
};

/**
 * 处理取消操作
 */
async function handleCancel() {
  drawerApi.close();
  await formApi.resetForm();
}


import { read, utils, writeFile } from "xlsx";
import type { UploadProps } from "ant-design-vue";
import { message } from "ant-design-vue";
// import { UploadOutlined } from '@ant-design/icons-vue'

const qaMap = ref<Map<string, string[]>>(new Map());

// 安全地转换值为字符串
const safeToString = (value: any): string => {
  if (value === null || value === undefined) return "";
  // 处理数字、布尔值等
  return String(value).trim();
};

// const handleBeforeUpload: UploadProps['beforeUpload'] = (file) => {
//   const isExcel = /\.(xlsx|xls)$/.test(file.name.toLowerCase())
//   if (!isExcel) {
//     message.error('只能上传 Excel 文件！')
//     return false
//   }
//
//   const reader = new FileReader()
//   reader.onload = (e) => {
//     try {
//       const data = e.target?.result
//       const workbook = read(data, { type: 'array' })
//       const worksheet = workbook.Sheets[workbook.SheetNames[0]]
//
//       // 获取所有数据
//       const jsonData = utils.sheet_to_json(worksheet, {
//         header: 1,
//         defval: ''
//       })
//
//       if (jsonData.length === 0) {
//         message.warning('Excel 文件为空')
//         return
//       }
//
//       // 清空现有数据
//       qaMap.value.clear()
//
//       // 处理每一行数据
//       jsonData.forEach((row: any[]) => {
//         if (!row[0]) return  // 跳过空问题
//
//         const question = safeToString(row[0])
//         if (!question) return  // 跳过空问题
//
//         const answers = row.slice(1)
//           .map(safeToString)  // 安全地转换为字符串
//           .filter(Boolean)    // 过滤空答案
//
//         if (answers.length > 0) {
//           qaMap.value.set(question, answers)
//         }
//       })
//
//       message.success(`成功导入 ${qaMap.value.size} 个问题`)
//     } catch (error) {
//       console.error('解析 Excel 失败:', error)
//       message.error('解析 Excel 失败')
//     }
//   }
//
//   reader.readAsArrayBuffer(file)
//   return false
// }

// 获取某个问题的所有答案
const getAnswers = (question: string): string[] => {
  return qaMap.value.get(question) || [];
};

// 添加新的问答
const addQA = (question: string, answers: string[]) => {
  if (!question || answers.length === 0) return false;
  qaMap.value.set(safeToString(question), answers.map(safeToString));
  return true;
};

// 删除问答
const deleteQA = (question: string) => {
  return qaMap.value.delete(question);
};


// 生成随机ID
const generateRandomId = () => {
  return Math.random().toString(36).substr(2, 9);
};
// 生成随机Long类型ID (模拟雪花算法ID)

let treeData2 = ref([]);
// 处理上传的树形结构数据
// 生成1-1000范围内的随机ID
const generateId = (): number => {
  return Math.floor(Math.random() * 1000) + 1;
};

// 确保ID不重复的生成方法
const usedIds = new Set<number>();
const generateUniqueId = (): number => {
  let id = generateId();
  while (usedIds.has(id)) {
    id = generateId();
  }
  usedIds.add(id);
  return id;
};

// 处理上传的Excel文件
const handleBeforeUpload: UploadProps["beforeUpload"] = (file) => {
  const isExcel = /\.(xlsx|xls)$/.test(file.name.toLowerCase());
  if (!isExcel) {
    message.error("只能上传 Excel 文件！");
    return false;
  }

  // 每次上传前清空已使用的ID集合
  usedIds.clear();

  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = e.target?.result;
      const workbook = read(data, { type: "array" });
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];

      const jsonData = utils.sheet_to_json(worksheet, {
        header: 1,
        defval: ""
      });

      if (jsonData.length === 0) {
        message.warning("Excel 文件为空");
        return;
      }

      // 转换为树形结构
      const treeData = [];

      jsonData.forEach((row: any[]) => {
        if (!row[0]) return;  // 跳过空行

        // 创建问题节点（父节点）
        const questionId = generateUniqueId();
        const questionNode = {
          id: questionId,
          parentId: null,  // 问题节点没有父节点
          name: safeToString(row[0]),
          children: []
        };

        // 处理答案（子节点）
        const answers = row.slice(1).filter(Boolean);  // 过滤空值
        questionNode.children = answers.map(answer => ({
          id: generateUniqueId(),
          parentId: questionId,  // 答案节点的父ID是问题节点的ID
          name: safeToString(answer),
          parentName: questionNode.name
        }));

        treeData.push(questionNode);
      });
      gridApi.setGridOptions({ data: treeData, showOverflow: "tooltip" });
      console.log("转换后的树形结构:", treeData);
      message.success(`成功导入 ${treeData.length} 个问题`);

      // 输出扁平结构
      const flatData = treeData.reduce((acc, question) => {
        // 添加问题节点
        acc.push({
          id: question.id,
          parentId: null,
          name: question.name
        });

        // 添加答案节点
        question.children.forEach(answer => {
          acc.push({
            id: answer.id,
            parentId: answer.parentId,
            name: answer.name,
            parentName: question.name
          });
        });

        return acc;
      }, []);
      // treeData2.value=flatData;

      // nextTick(()=>{
      //   gridApi.grid?.setAllTreeExpand(true);
      // })

      console.log("扁平结构数据:", flatData);

    } catch (error) {
      console.error("解析 Excel 失败:", error);
      message.error("解析 Excel 失败");
    }
  };

  reader.readAsArrayBuffer(file);
  return false;
};

// 下载模板
const downloadTemplate = () => {
  // 示例数据：两行，每行答案数量不同
  const templateData = [
    ["针对客户说你是谁时：", "回答1", "回答2", "回答3", "回答4"],
    ["针对客户说不要浪费我的时间时：", "回答1", "回答2"],
    ["针对客户说不相信时：", "回答1"]
  ];

  try {
    // 创建工作簿
    const workbook = utils.book_new();

    // 创建工作表
    const worksheet = utils.aoa_to_sheet(templateData);

    // 设置列宽
    const colWidth = 20;
    worksheet["!cols"] = Array(5).fill({ wch: colWidth });

    // 添加工作表到工作簿
    utils.book_append_sheet(workbook, worksheet, "AI情景分析问答库模板");

    // 下载文件
    writeFile(workbook, "AI情景分析问答库模板.xlsx");

    message.success("AI情景分析问答库模板下载成功");
  } catch (error) {
    console.error("AI情景分析问答库模板下载失败:", error);
    message.error("AI情景分析问答库模板下载失败");
  }
};


import type { VxeGridProps } from "#/adapter/vxe-table";

import { useVbenVxeGrid } from "#/adapter/vxe-table";


const gridOptions: VxeGridProps<RowType> = {
  columns: [
    { treeNode: true, type: "checkbox", field: "name", title: "AI情景分析问答库", align: "left" }
    // { field: "name",  title: "Name" , minWidth: 300,showOverflow:'tooltip'}
    // { type: 'seq', width: 70 },
    // { field: 'name', title: 'Name', minWidth: 300, treeNode: true },
    // { field: 'size', title: 'Size' },
    // { field: 'type', title: 'Type' },
    // { field: 'date', title: 'Date' }

  ],
  // data:[{ "id": 1740864913810701, "parentId": 0, "name": "问题1" }, { "id": 1740864913810416, "parentId": 1740864913810701, "name": "哈哈哈1" }, { "id": 1740864913810861, "parentId": 1740864913810701, "name": "嘎嘎噶2" }, { "id": 1740864913810108, "parentId": 1740864913810701, "name": "是是是3" }, { "id": 1740864913810427, "parentId": 0, "name": "问题2" }, { "id": 1740864913810356, "parentId": 1740864913810427, "name": "为啥发生" }, { "id": 1740864913810426, "parentId": 1740864913810427, "name": "发的发" }, { "id": 1740864913810225, "parentId": 1740864913810427, "name": "肥儿丸" }, { "id": 17408649138100, "parentId": 1740864913810427, "name": "阿斯顿发斯蒂芬" } ],
  showOverflow: "tooltip",
  // columnConfig: {
  //   resizable: true
  // },
  //虚拟滚动
  scrollY: {
    enabled: true,
    gt: 0
  },
  cellConfig: {
    height: 1000
  },
  pagerConfig: {
    enabled: false
  },
  treeConfig: {
    // parentField: "parentId",
    rowField: "id",
    // transform: true,
    expandAll: false,
    childrenField: "children"
  },
  checkboxConfig: {
    labelField: "name",
    highlight: true,
    checkAll: true
  },
  tooltipConfig: {
    showAll: true
  }
};

const [Grid, gridApi] = useVbenVxeGrid({ gridOptions });


const expandAll = () => {
  gridApi.grid?.setAllTreeExpand(true);
};

const collapseAll = () => {
  gridApi.grid?.setAllTreeExpand(false);
};


</script>

<template>
  <BasicDrawer
    :close-on-click-modal="false"
    :title="title"
    class="w-[1200px]"
  >
    <div>

      <!--    {{treeData2}}-->
      <!-- 预览数据 -->

      <Grid>
        <template #toolbar-tools>
          <Button class="mr-2" type="primary" @click="expandAll">
            展开全部
          </Button>
          <Button type="primary" class="mr-2" @click="collapseAll"> 折叠全部</Button>

          <!-- 下载模板按钮 -->
          <Button type="primary" class="mr-2" @click="downloadTemplate">
            <download-outlined />
            下载模板
          </Button>

          <Upload
            accept=".xlsx,.xls"
            :before-upload="handleBeforeUpload"
            :show-upload-list="false"
          >
            <Button type="primary">
              <upload-outlined />
              上传知识库
            </Button>
          </Upload>

        </template>
      </Grid>
      <BasicForm />
    </div>
  </BasicDrawer>
</template>

<style lang="scss" scoped>
:deep(.ant-divider) {
  margin: 8px 0;
}
</style>
