<template>
    <ScreenDialog :visible.sync="currentVisible" title="重载普货企业底数" :width="1180">
        <div class="general-enterprise-dialog">
            <div class="general-enterprise-dialog__charts">
                <ScreenModule
                    title="普货企业月度变化量(近12个月)"
                    class="general-enterprise-dialog__module"
                >
                    <template #extra>
                        <div class="general-enterprise-dialog__tags">
                            <i>!</i>
                            <span>智慧运管</span>
                            <span>月更新</span>
                        </div>
                    </template>
                    <GeneralBarChart
                        :labels="monthLabels"
                        :values="monthValues"
                        :min="-10"
                        :max="30"
                        :interval="10"
                    />
                </ScreenModule>
                <ScreenModule
                    title="普货企业年度变化量(近5年)"
                    class="general-enterprise-dialog__module"
                >
                    <template #extra>
                        <div class="general-enterprise-dialog__tags">
                            <i>!</i>
                            <span>智慧运管</span>
                            <span>月更新</span>
                        </div>
                    </template>
                    <GeneralBarChart
                        :labels="yearLabels"
                        :values="yearValues"
                        :min="0"
                        :max="100"
                        :interval="25"
                    />
                </ScreenModule>
            </div>

            <ScreenModule
                title="重载普货企业明细（TOP8）"
                class="general-enterprise-dialog__module general-enterprise-dialog__module--table"
            >
                <template #extra>
                    <div class="general-enterprise-dialog__table-extra">
                        <span>共 {{ rows.length }} 条</span>
                        <el-button size="mini" type="primary" plain @click="exportCsv">导出</el-button>
                    </div>
                </template>
                <div class="general-enterprise-dialog__filters">
                    <span>企业名称</span>
                    <el-input v-model="keyword" size="mini" placeholder="请输入关键词" clearable class="general-enterprise-dialog__keyword" />
                    <span>所在区县</span>
                    <el-select v-model="district" size="mini" class="general-enterprise-dialog__district">
                        <el-option label="全部区县" value="" />
                        <el-option v-for="item in districts" :key="item" :label="item" :value="item" />
                    </el-select>
                </div>
                <el-table :data="filteredRows" size="mini" height="216" border>
                    <el-table-column prop="name" label="企业名称" min-width="180" />
                    <el-table-column prop="district" label="所在区县" width="110" />
                    <el-table-column prop="vehicles" label="运力(车辆数)" width="130" align="right" />
                    <el-table-column label="月均运量(万吨)" width="150" align="right">
                        <template slot-scope="scope">{{ scope.row.monthly.toFixed(1) }}</template>
                    </el-table-column>
                    <el-table-column label="经营状态" width="110" align="center">
                        <template slot-scope="scope">
                            <span :class="['general-enterprise-dialog__status', statusTone(scope.row)]">{{ scope.row.status }}</span>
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

const monthLabels = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
const monthValues = [18, 12, -5, 24, 16, 9, -4, 20, 14, 22, 8, 15]
const yearLabels = ['2020', '2021', '2022', '2023', '2024']
const yearValues = [48, 62, 36, 71, 56]

const ROWS = [
    { name: '宁波陆港联运有限公司', district: '海曙区', vehicles: 186, monthly: 12.6, status: '正常' },
    { name: '宁波捷通供应链有限公司', district: '江北区', vehicles: 162, monthly: 11.4, status: '正常' },
    { name: '宁波顺丰运输有限公司', district: '北仑区', vehicles: 148, monthly: 10.2, status: '正常' },
    { name: '宁波捷通货运有限公司', district: '镇海区', vehicles: 126, monthly: 9.0, status: '正常' },
    { name: '宁波中远运输有限公司', district: '鄞州区', vehicles: 108, monthly: 7.8, status: '正常' },
    { name: '宁波天航供应链有限公司', district: '奉化区', vehicles: 96, monthly: 6.6, status: '正常' },
    { name: '宁波天航联运有限公司', district: '象山县', vehicles: 82, monthly: 5.4, status: '整改中' },
    { name: '宁波宏远货运有限公司', district: '余姚市', vehicles: 76, monthly: 4.8, status: '正常' }
]

export default {
    name: 'GeneralEnterpriseDialog',
    components: { ScreenDialog, ScreenModule, GeneralBarChart },
    props: {
        visible: { type: Boolean, default: false }
    },
    data() {
        return {
            keyword: '',
            district: '',
            monthLabels,
            monthValues,
            yearLabels,
            yearValues,
            rows: ROWS
        }
    },
    computed: {
        currentVisible: {
            get() { return this.visible },
            set(value) { this.$emit('update:visible', value) }
        },
        districts() {
            return Array.from(new Set(this.rows.map(row => row.district)))
        },
        filteredRows() {
            const keyword = this.keyword.trim()
            return this.rows.filter(row => {
                const matchKeyword = !keyword || row.name.includes(keyword)
                const matchDistrict = !this.district || row.district === this.district
                return matchKeyword && matchDistrict
            })
        }
    },
    methods: {
        statusTone(row) {
            return row.status === '正常' ? 'is-normal' : 'is-warn'
        },
        exportCsv() {
            const header = ['企业名称', '所在区县', '运力(车辆数)', '月均运量(万吨)', '经营状态']
            const lines = this.filteredRows.map(row => [
                row.name,
                row.district,
                row.vehicles,
                row.monthly.toFixed(1),
                row.status
            ])
            const csv = '\uFEFF' + [header, ...lines].map(line => line.join(',')).join('\n')
            const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
            const link = document.createElement('a')
            link.href = url
            link.download = '重载普货企业明细.csv'
            link.click()
            URL.revokeObjectURL(url)
        }
    }
}
</script>

<style lang="scss" scoped>
::v-deep .screen-dialog__card {
    height: 700px;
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

.general-enterprise-dialog__charts {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
}

.general-enterprise-dialog__module {
    height: 264px;
}

.general-enterprise-dialog__module--table {
    height: 320px;
    margin-top: 12px;
}

.general-enterprise-dialog__tags {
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

.general-enterprise-dialog__table-extra {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 12px;
    color: #6b7c99;
}

.general-enterprise-dialog__filters {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 10px;
    font-size: 12px;
    color: #5b7295;
}

.general-enterprise-dialog__keyword {
    width: 180px;
}

.general-enterprise-dialog__district {
    width: 140px;
}

.general-enterprise-dialog__status {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 46px;
    height: 22px;
    padding: 0 8px;
    border-radius: 11px;
    font-size: 12px;
    font-weight: 700;

    &.is-normal {
        color: #18a058;
        background: rgba(24, 160, 88, 0.12);
    }

    &.is-warn {
        color: #f0821e;
        background: rgba(240, 130, 30, 0.14);
    }
}
</style>
