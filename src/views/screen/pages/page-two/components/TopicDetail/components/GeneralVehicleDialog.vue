<template>
    <ScreenDialog :visible.sync="currentVisible" title="重载普货车辆结构" :width="1180">
        <div class="general-vehicle-dialog">
            <div class="general-vehicle-dialog__charts">
                <ScreenModule title="普货车辆月度变化量(近12个月)" class="general-vehicle-dialog__module">
                    <template #extra>
                        <div class="general-vehicle-dialog__tags"><i>!</i><span>智慧运管</span><span>月更新</span></div>
                    </template>
                    <GeneralBarChart :labels="monthLabels" :values="monthValues" :min="-200" :max="400" :interval="200" />
                </ScreenModule>
                <ScreenModule title="普货车辆年度变化量(近5年)" class="general-vehicle-dialog__module">
                    <template #extra>
                        <div class="general-vehicle-dialog__tags"><i>!</i><span>智慧运管</span><span>月更新</span></div>
                    </template>
                    <GeneralBarChart :labels="yearLabels" :values="yearValues" :min="0" :max="1000" :interval="250" />
                </ScreenModule>
                <ScreenModule title="车龄分析" class="general-vehicle-dialog__module">
                    <template #extra><i class="general-vehicle-dialog__info">!</i></template>
                    <GeneralBarChart :labels="ageLabels" :values="ageValues" :min="0" :max="6000" :interval="2000" />
                </ScreenModule>
                <ScreenModule title="吨位分析" class="general-vehicle-dialog__module">
                    <template #extra><i class="general-vehicle-dialog__info">!</i></template>
                    <GeneralBarChart :labels="tonLabels" :values="tonValues" :min="0" :max="4000" :interval="1000" />
                </ScreenModule>
            </div>

            <ScreenModule title="注册地分析" class="general-vehicle-dialog__module general-vehicle-dialog__module--register">
                <div class="general-vehicle-dialog__register">
                    <div class="general-vehicle-dialog__register-chart">
                        <GeneralFlatDonut
                            :data="registerPie"
                            :center-value="formatNumber(vehicleTotal)"
                            center-label="合计"
                        />
                    </div>
                </div>
            </ScreenModule>

            <ScreenModule
                title="重载普货车辆明细（TOP8）"
                class="general-vehicle-dialog__module general-vehicle-dialog__module--table"
            >
                <template #extra>
                    <div class="general-vehicle-dialog__table-extra">
                        <span>共 {{ rows.length }} 条</span>
                        <el-button size="mini" type="primary" plain @click="exportCsv">导出</el-button>
                    </div>
                </template>
                <div class="general-vehicle-dialog__filters">
                    <span>车牌</span>
                    <el-input v-model="keyword" size="mini" placeholder="请输入关键词" clearable class="general-vehicle-dialog__keyword" />
                    <span>能源类型</span>
                    <el-select v-model="energy" size="mini" class="general-vehicle-dialog__select">
                        <el-option label="全部能源" value="" />
                        <el-option label="新能源" value="新能源" />
                        <el-option label="柴油" value="柴油" />
                    </el-select>
                    <span>注册地</span>
                    <el-select v-model="region" size="mini" class="general-vehicle-dialog__select">
                        <el-option label="全部注册地" value="" />
                        <el-option v-for="item in regions" :key="item" :label="item" :value="item" />
                    </el-select>
                </div>
                <el-table :data="filteredRows" size="mini" height="216" border>
                    <el-table-column prop="plate" label="车牌" width="110" />
                    <el-table-column prop="company" label="所属企业" min-width="180" />
                    <el-table-column prop="cargo" label="载货种类" width="110" />
                    <el-table-column prop="tons" label="核定吨位" width="100" align="right" />
                    <el-table-column prop="energy" label="能源类型" width="100" align="center" />
                    <el-table-column prop="region" label="注册地" width="120" />
                    <el-table-column prop="age" label="车龄" width="80" align="center" />
                    <el-table-column label="运行状态" width="100" align="center">
                        <template slot-scope="scope">
                            <span :class="['general-vehicle-dialog__status', statusTone(scope.row)]">{{ scope.row.status }}</span>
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
import GeneralFlatDonut from './GeneralFlatDonut'
import heavyDialogMixin from './heavyDialogMixin'

export default {
    name: 'GeneralVehicleDialog',
    components: { ScreenDialog, ScreenModule, GeneralBarChart, GeneralFlatDonut },
    mixins: [heavyDialogMixin],
    props: {
        visible: { type: Boolean, default: false }
    },
    data() {
        return { keyword: '', energy: '', region: '', card: 'vehicles' }
    },
    computed: {
        currentVisible: {
            get() { return this.visible },
            set(value) { this.$emit('update:visible', value) }
        },
        monthAxes() {
            return this.axes(['月度', '近12'], 0)
        },
        monthLabels() {
            return this.monthAxes.labels
        },
        monthValues() {
            return this.monthAxes.values
        },
        yearAxes() {
            return this.axes(['年度', '近5'], 1)
        },
        yearLabels() {
            return this.yearAxes.labels
        },
        yearValues() {
            return this.yearAxes.values
        },
        ageAxes() {
            return this.axes(['车龄'], 2)
        },
        ageLabels() {
            return this.ageAxes.labels
        },
        ageValues() {
            return this.ageAxes.values
        },
        tonAxes() {
            return this.axes(['吨位'], 3)
        },
        tonLabels() {
            return this.tonAxes.labels
        },
        tonValues() {
            return this.tonAxes.values
        },
        vehicleTotal() {
            return this.overviewKv(['车辆数'])
        },
        registerPie() {
            return this.pie(['注册地', '省份'], 0)
        },
        regions() {
            return Array.from(new Set(this.rows.map(row => row.region)))
        },
        filteredRows() {
            const keyword = this.keyword.trim()
            return this.rows.filter(row => {
                const matchKeyword = !keyword || String(row.plate).includes(keyword) || String(row.company).includes(keyword)
                const matchEnergy = !this.energy || row.energy === this.energy
                const matchRegion = !this.region || row.region === this.region
                return matchKeyword && matchEnergy && matchRegion
            })
        }
    },
    methods: {
        formatNumber(value) {
            const num = Number(value)
            return Number.isNaN(num) ? (value === undefined || value === null ? '—' : value) : num.toLocaleString('en-US')
        },
        statusTone(row) {
            if (row.status === '停运') return 'is-stop'
            if (row.status === '整备中') return 'is-warn'
            return 'is-running'
        },
        exportCsv() {
            const header = ['车牌', '所属企业', '载货种类', '核定吨位', '能源类型', '注册地', '车龄', '运行状态']
            const lines = this.filteredRows.map(row => [
                row.plate,
                row.company,
                row.cargo,
                row.tons,
                row.energy,
                row.region,
                row.age,
                row.status
            ])
            const csv = '\uFEFF' + [header, ...lines].map(line => line.join(',')).join('\n')
            const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
            const link = document.createElement('a')
            link.href = url
            link.download = '重载普货车辆明细.csv'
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

.general-vehicle-dialog__charts {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
}

.general-vehicle-dialog__module {
    height: 264px;
}

.general-vehicle-dialog__module--register {
    height: 310px;
    margin-top: 12px;
}

.general-vehicle-dialog__module--table {
    height: 320px;
    margin-top: 12px;
}

.general-vehicle-dialog__tags {
    display: flex;
    align-items: center;
    gap: 6px;

    i,
    & > i {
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

.general-vehicle-dialog__info {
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

.general-vehicle-dialog__register {
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    align-items: center;
    justify-content: center;
}

.general-vehicle-dialog__register-chart {
    position: relative;
    width: 560px;
    height: 250px;
}

.general-vehicle-dialog__table-extra {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 12px;
    color: #6b7c99;
}

.general-vehicle-dialog__filters {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 10px;
    font-size: 12px;
    color: #5b7295;
}

.general-vehicle-dialog__keyword {
    width: 140px;
}

.general-vehicle-dialog__select {
    width: 130px;
}

.general-vehicle-dialog__status {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 46px;
    height: 22px;
    padding: 0 8px;
    border-radius: 11px;
    font-size: 12px;
    font-weight: 700;

    &.is-running {
        color: #2d87ff;
        background: rgba(45, 135, 255, 0.12);
    }

    &.is-warn {
        color: #f0821e;
        background: rgba(240, 130, 30, 0.14);
    }

    &.is-stop {
        color: #e34d59;
        background: rgba(227, 77, 89, 0.12);
    }
}
</style>
