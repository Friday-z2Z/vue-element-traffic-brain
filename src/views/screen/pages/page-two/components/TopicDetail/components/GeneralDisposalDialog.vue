<template>
    <ScreenDialog :visible.sync="currentVisible" title="重载普货预警处置" :width="1180">
        <div class="general-disposal-dialog">
            <ScreenModule title="预警处置" class="general-disposal-dialog__module general-disposal-dialog__module--chart">
                <template #extra>
                    <div class="general-disposal-dialog__tags">
                        <i>!</i>
                        <span>智慧运管</span>
                        <span>实时</span>
                    </div>
                </template>
                <div class="general-disposal-dialog__overview">
                    <div class="general-disposal-dialog__donut">
                        <GeneralFlatDonut
                            :data="disposalPie"
                            :center-value="formatNumber(disposalTotal)"
                            center-label="合计"
                            :show-label="false"
                        />
                    </div>
                    <ul class="general-disposal-dialog__legend">
                        <li v-for="item in disposalPie" :key="item.name">
                            <i :style="{ backgroundColor: item.color }" />
                            <span>{{ item.name }}</span>
                            <em>{{ item.value }}</em>
                            <strong>{{ item.percent }}%</strong>
                        </li>
                    </ul>
                </div>
            </ScreenModule>

            <ScreenModule
                title="预警处置清单"
                class="general-disposal-dialog__module general-disposal-dialog__module--table"
            >
                <template #extra>
                    <div class="general-disposal-dialog__table-extra">
                        <span>共 {{ rows.length }} 条</span>
                        <el-button size="mini" type="primary" plain @click="exportCsv">导出</el-button>
                    </div>
                </template>
                <div class="general-disposal-dialog__filters">
                    <span>预警编号</span>
                    <el-input v-model="keyword" size="mini" placeholder="请输入关键词" clearable class="general-disposal-dialog__keyword" />
                    <span>状态</span>
                    <el-select v-model="status" size="mini" class="general-disposal-dialog__select">
                        <el-option label="全部状态" value="" />
                        <el-option label="待处置" value="待处置" />
                        <el-option label="处置中" value="处置中" />
                        <el-option label="已办结" value="已办结" />
                    </el-select>
                </div>
                <el-table :data="filteredRows" size="mini" height="248" border>
                    <el-table-column prop="code" label="预警编号" min-width="140" />
                    <el-table-column prop="type" label="预警类型" min-width="130" />
                    <el-table-column prop="plate" label="车牌" min-width="130" />
                    <el-table-column prop="owner" label="处置责任人" min-width="130" />
                    <el-table-column prop="deadline" label="处置时限" min-width="150" align="center" />
                    <el-table-column label="状态" min-width="110" align="center">
                        <template slot-scope="scope">
                            <span :class="['general-disposal-dialog__status', statusTone(scope.row)]">{{ scope.row.status }}</span>
                        </template>
                    </el-table-column>
                </el-table>
            </ScreenModule>
        </div>
    </ScreenDialog>
</template>

<script>
import { ScreenDialog, ScreenModule } from '@/views/screen/components'
import GeneralFlatDonut from './GeneralFlatDonut'

const disposalTotal = 396
const disposalPie = [
    { name: '已办结', value: 326, percent: '82.3', color: '#2D7CFF' },
    { name: '处置中', value: 48, percent: '12.1', color: '#1F5FD0' },
    { name: '待处置', value: 22, percent: '5.6', color: '#14B8B3' }
]

const ROWS = [
    { code: 'CZ20261001', type: '经营资质', plate: '浙BT4XY3', owner: '王强', deadline: '2026-10-18', status: '待处置' },
    { code: 'CZ20261002', type: '违规营运', plate: '浙BTC855', owner: '李伟', deadline: '2026-10-19', status: '处置中' },
    { code: 'CZ20261003', type: '经营资质', plate: '浙BR1D2F', owner: '张军', deadline: '2026-10-20', status: '已办结' },
    { code: 'CZ20261004', type: '违规营运', plate: '浙BZK67C', owner: '陈磊', deadline: '2026-10-21', status: '待处置' },
    { code: 'CZ20261005', type: '经营资质', plate: '浙BZ6470', owner: '刘勇', deadline: '2026-10-22', status: '处置中' },
    { code: 'CZ20261006', type: '违规营运', plate: '浙BE8250', owner: '杨涛', deadline: '2026-10-23', status: '已办结' },
    { code: 'CZ20261007', type: '经营资质', plate: '浙BN272E', owner: '赵明', deadline: '2026-10-24', status: '待处置' },
    { code: 'CZ20261008', type: '违规营运', plate: '浙BK8D15', owner: '周刚', deadline: '2026-10-25', status: '待处置' }
]

export default {
    name: 'GeneralDisposalDialog',
    components: { ScreenDialog, ScreenModule, GeneralFlatDonut },
    props: {
        visible: { type: Boolean, default: false }
    },
    data() {
        return {
            keyword: '',
            status: '',
            disposalTotal,
            disposalPie,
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
        formatNumber(value) {
            return Number(value).toLocaleString('en-US')
        },
        statusTone(row) {
            if (row.status === '已办结') return 'is-done'
            if (row.status === '处置中') return 'is-doing'
            return 'is-pending'
        },
        exportCsv() {
            const header = ['预警编号', '预警类型', '车牌', '处置责任人', '处置时限', '状态']
            const lines = this.filteredRows.map(row => [row.code, row.type, row.plate, row.owner, row.deadline, row.status])
            const csv = '\uFEFF' + [header, ...lines].map(line => line.join(',')).join('\n')
            const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
            const link = document.createElement('a')
            link.href = url
            link.download = '重载普货预警处置清单.csv'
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

.general-disposal-dialog__module--chart {
    height: 420px;
}

.general-disposal-dialog__module--table {
    height: 380px;
    margin-top: 12px;
}

.general-disposal-dialog__tags {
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

.general-disposal-dialog__overview {
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 80px;
}

.general-disposal-dialog__donut {
    width: 420px;
    height: 320px;
}

.general-disposal-dialog__legend {
    width: 180px;
    margin: 0;
    padding: 0;
    list-style: none;

    li {
        display: grid;
        grid-template-columns: 10px 1fr auto auto;
        align-items: center;
        gap: 8px;
        margin-bottom: 14px;
        font-size: 12px;
        color: #5b7295;
    }

    i {
        width: 8px;
        height: 8px;
        border-radius: 2px;
    }

    em {
        font-style: normal;
        color: #1b3a63;
    }

    strong {
        color: #5b7295;
        text-align: right;
    }
}

.general-disposal-dialog__table-extra {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 12px;
    color: #6b7c99;
}

.general-disposal-dialog__filters {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 10px;
    font-size: 12px;
    color: #5b7295;
}

.general-disposal-dialog__keyword {
    width: 140px;
}

.general-disposal-dialog__select {
    width: 130px;
}

.general-disposal-dialog__status {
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
