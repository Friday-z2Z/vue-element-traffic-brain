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

        <CategoryProgressTable :category="category" :projects="filteredProjects" />
        <KeyProjectsTable :category="category" :projects="filteredProjects" />
    </div>
</template>

<script>
import { ScreenDatePicker } from '@/views/screen/components'
import { getCurrentYear } from '@/views/screen/utils/date'
import CategoryProgressTable from './tables/CategoryProgressTable'
import KeyProjectsTable from './tables/KeyProjectsTable'
import { stageOptions } from '../progress'
import { getAllProjects } from '@/api/projectOnline'
import { adaptProject } from '../../../project-adapter'
import { filterState } from '../../../filterStore'
import { optionStore, regionOptionsWithAll, ensureOrganizations } from '../../../optionStore'

const STAGE_MAP = { all: '全部阶段', continued: '续建', starting: '促开工', toBuilding: '促开工转在建' }
const STAGE_INV = { '全部阶段': 'all', '续建': 'continued', '促开工': 'starting', '促开工转在建': 'toBuilding' }

export default {
    name: 'ProgressDetail',
    components: { ScreenDatePicker, CategoryProgressTable, KeyProjectsTable },
    data() {
        return {
            stageOptions,
            // 本弹窗自身的筛选（与页头全局筛选互不干扰）
            category: 'all',
            region: 'all',
            year: getCurrentYear(),
            localProjects: null,
            status: 'idle',
            errorText: '',
            requestId: 0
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
                this.year = val instanceof Date ? String(val.getFullYear()) : String(val || '').slice(0, 4)
            }
        },
        stageOptionsMapped() {
            return stageOptions.map(s => ({ label: s, value: s }))
        },
        regionOptionsMapped() {
            return regionOptionsWithAll()
        },
        filteredProjects() {
            const source = this.localProjects || filterState.projects
            return source.filter(item => this.region === 'all' || item.region === this.region || item.area === this.region)
        }
    },
    watch: {
        year: {
            immediate: true,
            handler() {
                this.loadYearProjects()
            }
        }
    },
    methods: {
        async loadYearProjects() {
            const year = Number(this.year)
            if (!year) return
            const requestId = ++this.requestId
            this.status = 'loading'
            this.errorText = ''
            try {
                const [result] = await Promise.all([
                    getAllProjects({ year }),
                    ensureOrganizations()
                ])
                if (requestId !== this.requestId) return
                this.localProjects = result.list.map((item, index) => adaptProject(item, index, optionStore.organizationMap))
                this.status = 'api'
            } catch (error) {
                if (requestId !== this.requestId) return
                this.localProjects = null
                this.status = 'fallback'
                this.errorText = error && error.message ? error.message : '年度项目接口暂不可用'
            }
        }
    }
}
</script>

<!-- 非 scoped：选择器均以 .progress-detail 限定，表格子组件复用同一份类名 -->
<style lang="scss">
@import './index.scss';
</style>
