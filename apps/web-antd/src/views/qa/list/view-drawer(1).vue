<script setup lang="ts">
/**
 * 知识库预览抽屉组件
 * 仅用于查看数据，不包含编辑功能
 */
import { computed, ref } from "vue";
import { useVbenDrawer } from "@vben/common-ui";
import { $t } from "@vben/locales";
// import axios from 'axios';

// 表单相关
import { useVbenForm } from "#/adapter/form";
import { formDrawerSchema } from "./data";
import { useVbenVxeGrid } from "#/adapter/vxe-table";

// 定义 props
interface QARecord {
    name: string;
    file: string;
    desc: string | null;
    tenantId: string | null;
    id: string;
}

const props = defineProps<{
    record: QARecord;
}>();

/**
 * 表单初始化 - 只读模式
 */
const [BasicForm, formApi] = useVbenForm({
    commonConfig: {
        formItemClass: "col-span-2",
        labelWidth: 110,
        componentProps: {
            class: "w-full",
            disabled: true // 所有表单项都设置为禁用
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
    async onOpenChange(isOpen) {
        if (!isOpen) return null;

        try {
            drawerApi.drawerLoading(true);

            const { record } = drawerApi.getData() as { record: QARecord };

            if (!record) {
                throw new Error('Record data is missing');
            }

            await formApi.setValues({
                name: record.name,
                desc: record.desc
            });

            if (record.file) {
                // 将 OSS URL 转换为使用代理的 URL
                const proxyUrl = record.file
                    .replace('http://nb666-2.oss-cn-hongkong.aliyuncs.com', '/oss-proxy')
                    .replace('http://nb666-2.oss-cn-hongkong-internal.aliyuncs.com', '/oss-proxy');

                // const response = await axios.get(proxyUrl);

                const response = await fetch(proxyUrl, {
                    method: 'GET', // *GET, POST, PUT, DELETE, etc.
                    mode: 'cors', // no-cors, *cors, same-origin
                    credentials: 'include', // include, *same-origin, omit
                    headers: {
                        'Content-Type': 'application/json'
                    }
                });
                // 检查请求是否成功
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const jsonData = await response.json();
                console.log("jsonData", jsonData);
                // const jsonData = response.body;

                console.log("jsonData", jsonData);
                if (jsonData && Array.isArray(jsonData)) {
                    gridApi.setGridOptions({ data: convertToTreeData(jsonData) });
                }
            }
        } catch (error) {
            console.error("初始化预览抽屉失败:", error);
        } finally {
            drawerApi.drawerLoading(false);
        }
    }
});

// 将 JSON 数据转换为树形结构
function convertToTreeData(data: any[]) {
    return data.map(item => {
        // 创建问题节点
        const questionNode = {
            id: Date.now() + Math.random(),
            parentId: null,
            name: item.A,
            children: []
        };

        // 创建答案节点
        questionNode.children = (item.A || []).map(answer => ({
            id: Date.now() + Math.random(),
            parentId: questionNode.id,
            name: answer,
            parentName: item.Q
        }));

        return questionNode;
    });
}

// 表格配置
const gridOptions = {
    columns: [
        {
            treeNode: true,
            field: "name",
            title: "知识库",
            align: "left",
            showOverflow: false,
            cellStyle: {
                'white-space': 'pre-wrap',
                'word-break': 'break-word'
            }
        }
    ],
    showOverflow: false,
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
        rowField: "id",
        expandAll: true,
        childrenField: "children"
    },
    tooltipConfig: {
        showAll: true
    },
    toolbarConfig: {
        enabled: false
    }
};

const [Grid, gridApi] = useVbenVxeGrid({ gridOptions });

</script>

<template>
    <BasicDrawer :close-on-click-modal="false" :title="$t('查看知识库')" class="w-[1200px]">
        <div>
            <BasicForm />
            <Grid />
        </div>
        <template #footer>
            <div></div>
        </template>
    </BasicDrawer>
</template>

<style lang="scss" scoped>
:deep(.ant-divider) {
    margin: 8px 0;
}
</style>
