<template>
    <div class="progress-detail">
        <!-- 筛选：项目阶段 / 项目区域 / 年度（与页头筛选联动） -->
        <div class="progress-detail__filters">
            <span class="progress-detail__label">项目阶段</span>
            <el-select v-model="stageModel" popper-class="screen-select-dropdown" class="progress-detail__select">
                <el-option v-for="item in stageOptionsMapped" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>

            <span class="progress-detail__label">项目区域</span>
            <el-select v-model="regionModel" popper-class="screen-select-dropdown" class="progress-detail__select">
                <el-option v-for="item in regionOptionsMapped" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>

            <span class="progress-detail__label">年度</span>
            <ScreenDatePicker v-model="yearModel" type="year" :clearable="false" :editable="false" class="progress-detail__select is-year" />
        </div>

        <CategoryProgressTable :category="category" />
        <KeyProjectsTable :category="category" />
    </div>
</template>

<script>
import { ScreenDatePicker } from '@/views/screen/components'
import { getCurrentYear } from '@/views/screen/utils/date'
import CategoryProgressTable from './tables/CategoryProgressTable'
import KeyProjectsTable from './tables/KeyProjectsTable'
import { stageOptions, regionOptions, yearOptions } from '../progress'

const STAGE_MAP = { all: '全部阶段', continued: '续建', starting: '促开工', toBuilding: '促开工转在建' }
const STAGE_INV = { '全部阶段': 'all', '续建': 'continued', '促开工': 'starting', '促开工转在建': 'toBuilding' }

export default {
    name: 'ProgressDetail',
    components: { ScreenDatePicker, CategoryProgressTable, KeyProjectsTable },
    data() {
        return {
            stageOptions,
            regionOptions,
            yearOptions,
            // 本弹窗自身的筛选（与页头全局筛选互不干扰）
            category: 'all',
            region: 'all',
            year: getCurrentYear()
        }
    },
    computed: {
        // —— 三个下拉框仅控制本弹窗内数据 ——
        stageModel: {
            get() {
                return STAGE_MAP[this.category] || '全部阶段'
            },
            set(val) {
                this.category = STAGE_INV[val] || 'all'
            }
        },
        regionModel: {
            get() {
                return this.region
            },
            set(val) {
                this.region = val
            }
        },
        yearModel: {
            get() {
                return this.year
            },
            set(val) {
                this.year = val
            }
        },
        stageOptionsMapped() {
            return stageOptions.map(s => ({ label: s, value: s }))
        },
        regionOptionsMapped() {
            return [{ label: '全市', value: 'all' }].concat(
                regionOptions.filter(r => r !== '全市').map(r => ({ label: r, value: r }))
            )
        },
        yearOptionsMapped() {
            return yearOptions.map(y => ({ label: y, value: y }))
        }
    }
}
</script>

<!-- 非 scoped：选择器均以 .progress-detail 限定，表格子组件复用同一份类名 -->
<style lang="scss">
@import './index.scss';
</style>
