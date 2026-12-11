<template>
    <ScreenDialog :visible.sync="currentVisible" title="重载普货违规营运行为监测" :width="1180">
        <div class="general-violation-dialog">
            <ScreenModule title="违规营运行为监测" class="general-violation-dialog__module general-violation-dialog__module--chart">
                <template #extra>
                    <div class="general-violation-dialog__tags">
                        <i>!</i>
                        <span>联调联控</span>
                        <span>实时</span>
                    </div>
                </template>
                <GeneralBarChart
                    :labels="warningLabels"
                    :values="warningValues"
                    :min="0"
                    :max="20"
                    :interval="5"
                    color="#FF4D5A"
                />
            </ScreenModule>

            <ScreenModule
                title="违规营运行为明细"
                class="general-violation-dialog__module general-violation-dialog__module--table"
            >
                <template #extra>
                    <div class="general-violation-dialog__table-extra">
                        <span>共 {{ rows.length }} 条</span>
                        <el-button size="mini" type="primary" plain @click="exportCsv">导出</el-button>
                    </div>
                </template>
                <div class="general-violation-dialog__filters">
                    <span>预警编号</span>
                    <el-input v-model="keyword" size="mini" placeholder="请输入关键词" clearable class="general-violation-dialog__keyword" />
                    <span>状态</span>
                    <el-select v-model="status" size="mini" class="general-violation-dialog__select">
                        <el-option label="全部状态" value="" />
                        <el-option label="待处置" value="待处置" />
                        <el-option label="处置中" value="处置中" />
                        <el-option label="已办结" value="已办结" />
                    </el-select>
                </div>
                <el-table :data="filteredRows" size="mini" height="248" border>
                    <el-table-column prop="code" label="预警编号" width="130" />
                    <el-table-column prop="plate" label="车牌" width="110" />
                    <el-table-column prop="company" label="所属企业" min-width="200" />
                    <el-table-column prop="type" label="预警类型" width="150" />
                    <el-table-column prop="time" label="预警时间" width="120" align="center" />
                    <el-table-column label="状态" width="100" align="center">
                        <template slot-scope="scope">
                            <span :class="['general-violation-dialog__status', statusTone(scope.row)]">{{ scope.row.status }}</span>
                        </template>
                    </el-table-column>
                </el-table>
            </ScreenModule>
        </div>
    </ScreenDialog>
</template>

<script>
import { ScreenDialog, ScreenModule } from '@/views/screen/components'
import GeneralBarChart from './GeneralBarChart'

const warningLabels = ['超速驾驶', '长时间驾驶', '未开启卫星定位', '违规上高速']
const warningValues = [15, 6, 9, 4]

const ROWS = [
    { code: 'WY20261001', plate: '浙BNG745', company: '宁波众联运输有限公司', type: '超速驾驶', time: '10-10 14:20', status: '待处置' },
    { code: 'WY20261002', plate: '浙BB37F2', company: '宁波天航供应链有限公司', type: '长时间驾驶', time: '10-11 14:20', status: '处置中' },
    { code: 'WY20261003', plate: '浙BU0Z3X', company: '宁波安能联运有限公司', type: '未开启卫星定位', time: '10-12 14:20', status: '已办结' },
    { code: 'WY20261004', plate: '浙BQ1TE4', company: '宁波金通货运有限公司', type: '违规上高速', time: '10-13 14:20', status: '待处置' },
    { code: 'WY20261005', plate: '浙BY8N76', company: '宁波天航物流有限公司', type: '超速驾驶', time: '10-14 14:20', status: '处置中' },
    { code: 'WY20261006', plate: '浙BX4465', company: '宁波天航供应链有限公司', type: '长时间驾驶', time: '10-15 14:20', status: '已办结' },
    { code: 'WY20261007', plate: '浙BF4229', company: '宁波捷通货运有限公司', type: '未开启卫星定位', time: '10-16 14:20', status: '待处置' },
    { code: 'WY20261008', plate: '浙BK7M21', company: '宁波宏远运输有限公司', type: '超速驾驶', time: '10-17 14:20', status: '待处置' }
]

export default {
    name: 'GeneralViolationDialog',
    components: { ScreenDialog, ScreenModule, GeneralBarChart },
    props: {
        visible: { type: Boolean, default: false }
    },
    data() {
        return {
            keyword: '',
            status: '',
            warningLabels,
            warningValues,
            rows: ROWS
        }
    },
    computed: {
        currentVisible: {
            get() { return this.visible },
            set(value) { this.$emit('update:visible', value) }
        },
        filteredRows() {
            const keyword = this.keyword.trim()
            return this.rows.filter(row => {
                const matchKeyword = !keyword || row.code.includes(keyword) || row.plate.includes(keyword)
                const matchStatus = !this.status || row.status === this.status
                return matchKeyword && matchStatus
            })
        }
    },
    methods: {
        statusTone(row) {
            if (row.status === '已办结') return 'is-done'
            if (row.status === '处置中') return 'is-doing'
            return 'is-pending'
        },
        exportCsv() {
            const header = ['预警编号', '车牌', '所属企业', '预警类型', '预警时间', '状态']
            const lines = this.filteredRows.map(row => [row.code, row.plate, row.company, row.type, row.time, row.status])
            const csv = '\uFEFF' + [header, ...lines].map(line => line.join(',')).join('\n')
            const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
            const link = document.createElement('a')
            link.href = url
            link.download = '重载普货违规营运行为明细.csv'
            link.click()
            URL.revokeObjectURL(url)
        }
    }
}
</script>

<style lang="scss" scoped>
::v-deep .screen-dialog__card {
    height: 820px;
    overflow: hidden;
}

::v-deep .screen-dialog__frame,
::v-deep .screen-dialog__box {
    height: 100%;
    min-height: 0;
}

::v-deep .screen-dialog__body {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
}

.general-violation-dialog__module--chart {
    height: 420px;
}

.general-violation-dialog__module--table {
    height: 340px;
    margin-top: 12px;
}

.general-violation-dialog__tags {
    display: flex;
    align-items: center;
    gap: 6px;

    i {
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: #dbeafe;
        color: #2d87ff;
        font-size: 10px;
        font-style: normal;
        font-weight: 700;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    span {
        padding: 2px 6px;
        border: 1px solid #d7e7fa;
        border-radius: 4px;
        font-size: 11px;
        color: #6b7c99;
        white-space: nowrap;
    }
}

.general-violation-dialog__table-extra {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 12px;
    color: #6b7c99;
}

.general-violation-dialog__filters {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 10px;
    font-size: 12px;
    color: #5b7295;
}

.general-violation-dialog__keyword {
    width: 140px;
}

.general-violation-dialog__select {
    width: 130px;
}

.general-violation-dialog__status {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 46px;
    height: 22px;
    padding: 0 8px;
    border-radius: 11px;
    font-size: 12px;
    font-weight: 700;

    &.is-pending {
        color: #f0821e;
        background: rgba(240, 130, 30, 0.14);
    }

    &.is-doing {
        color: #2d87ff;
        background: rgba(45, 135, 255, 0.12);
    }

    &.is-done {
        color: #18a058;
        background: rgba(24, 160, 88, 0.12);
    }
}
</style>
