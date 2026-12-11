<template>
    <ScreenDialog :visible.sync="currentVisible" title="重载普货经营资质预警" :width="1180">
        <div class="general-qualification-dialog">
            <ScreenModule title="经营资质预警" class="general-qualification-dialog__module general-qualification-dialog__module--chart">
                <template #extra>
                    <div class="general-qualification-dialog__tags">
                        <i>!</i>
                        <span>智慧运管</span>
                        <span>实时</span>
                    </div>
                </template>
                <GeneralBarChart
                    :labels="warningLabels"
                    :values="warningValues"
                    :min="0"
                    :max="30"
                    :interval="10"
                    color="#F5A623"
                />
            </ScreenModule>

            <ScreenModule
                title="经营资质预警明细"
                class="general-qualification-dialog__module general-qualification-dialog__module--table"
            >
                <template #extra>
                    <div class="general-qualification-dialog__table-extra">
                        <span>共 {{ rows.length }} 条</span>
                        <el-button size="mini" type="primary" plain @click="exportCsv">导出</el-button>
                    </div>
                </template>
                <div class="general-qualification-dialog__filters">
                    <span>预警编号</span>
                    <el-input v-model="keyword" size="mini" placeholder="请输入关键词" clearable class="general-qualification-dialog__keyword" />
                    <span>状态</span>
                    <el-select v-model="status" size="mini" class="general-qualification-dialog__select">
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
                            <span :class="['general-qualification-dialog__status', statusTone(scope.row)]">{{ scope.row.status }}</span>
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
import heavyDialogMixin from './heavyDialogMixin'

export default {
    name: 'GeneralQualificationDialog',
    components: { ScreenDialog, ScreenModule, GeneralBarChart },
    mixins: [heavyDialogMixin],
    props: {
        visible: { type: Boolean, default: false }
    },
    data() {
        return { keyword: '', status: '', card: 'qualification-warnings' }
    },
    computed: {
        currentVisible: {
            get() { return this.visible },
            set(value) { this.$emit('update:visible', value) }
        },
        warningAxes() {
            return this.axes(['资质', '到期'], 0)
        },
        warningLabels() {
            return this.warningAxes.labels
        },
        warningValues() {
            return this.warningAxes.values
        },
        filteredRows() {
            const keyword = this.keyword.trim()
            return this.rows.filter(row => {
                const matchKeyword = !keyword || String(row.code).includes(keyword) || String(row.plate).includes(keyword)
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
            link.download = '重载普货经营资质预警明细.csv'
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

.general-qualification-dialog__module--chart {
    height: 420px;
}

.general-qualification-dialog__module--table {
    height: 340px;
    margin-top: 12px;
}

.general-qualification-dialog__tags {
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

.general-qualification-dialog__table-extra {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 12px;
    color: #6b7c99;
}

.general-qualification-dialog__filters {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 10px;
    font-size: 12px;
    color: #5b7295;
}

.general-qualification-dialog__keyword {
    width: 140px;
}

.general-qualification-dialog__select {
    width: 130px;
}

.general-qualification-dialog__status {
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
