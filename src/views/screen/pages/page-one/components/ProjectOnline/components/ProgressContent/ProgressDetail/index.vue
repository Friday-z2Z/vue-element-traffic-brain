<template>
    <div v-loading="loading" class="progress-detail">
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

        <CategoryProgressTable :data="categoryRows" />
        <KeyProjectsTable :projects="keyProjects" />
    </div>
</template>

<script>
import { ScreenDatePicker } from '@/views/screen/components'
import { getCurrentYear } from '@/views/screen/utils/date'
import CategoryProgressTable from './tables/CategoryProgressTable'
import KeyProjectsTable from './tables/KeyProjectsTable'
import { regionOptions } from '../../../selectors'
import { getProjectsOverview, getProjects } from '@/api/screen/project-online-progress-miss'
import {
    missBaseParams,
    missPageParams,
    missPickData,
    missPickList,
    mapCategoryProgressRows,
    mapKeyProjects
} from '../../../progress-miss'

const STAGE_MAP = { all: '全部阶段', continued: '续建', starting: '促开工', toBuilding: '促开工转在建' }
const STAGE_INV = { '全部阶段': 'all', '续建': 'continued', '促开工': 'starting', '促开工转在建': 'toBuilding' }
// 项目阶段下拉（弹窗内 UI 配置）
const STAGE_OPTIONS = ['全部阶段', '续建', '促开工', '促开工转在建']

export default {
    name: 'ProgressDetail',
    components: { ScreenDatePicker, CategoryProgressTable, KeyProjectsTable },
    data() {
        return {
            // 弹窗类 loading：初始 false，打开/筛选变更拉取数据时置 true
            loading: false,
            // 本弹窗自身的筛选（与页头全局筛选互不干扰）
            category: 'all',
            region: 'all',
            year: getCurrentYear(),
            // 接口数据（categoryRows 请求失败 / NO_DATA 时为 null → 类别进度表空状态；
            // keyProjects 为空数组 → 项目清单表空状态）
            categoryRows: null,
            keyProjects: []
        }
    },
    computed: {
        // -— 三个下拉框仅控制本弹窗内数据 -—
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
            return STAGE_OPTIONS.map(s => ({ label: s, value: s }))
        },
        // 区域下拉复用模块共享选项（全市 / 各区县）
        regionOptionsMapped() {
            return regionOptions
        }
    },
    watch: {
        // 筛选变更后重新请求并回显
        category() {
            this.fetchData()
        },
        region() {
            this.fetchData()
        },
        year() {
            this.fetchData()
        }
    },
    created() {
        this.fetchData()
    },
    methods: {
        // 弹窗数据：接口1（合计 + 三类各一次请求取各类别 projectSummary）+ 接口3（清单行）
        fetchData() {
            this.loading = true
            const base = missBaseParams()
            const region = this.region === 'all' ? {} : { regionName: this.region }
            const params = { ...base, year: Number(this.year) || base.year, ...region }
            const categories = ['all', 'continued', 'starting', 'toBuilding']
            const overviewTask = Promise.all(categories.map(cat =>
                getProjectsOverview(cat === 'all' ? params : { ...params, category: cat })
                    .then(res => missPickData(res))
                    .catch(err => {
                        console.warn('[项目进度监管] 项目总览接口请求失败', err)
                        return null
                    })
            )).then(resList => {
                const allData = resList[0]
                const catDataMap = {
                    continued: resList[1],
                    starting: resList[2],
                    toBuilding: resList[3]
                }
                // 全部总览请求失败 / NO_DATA 时置 null，类别进度表显示空状态
                this.categoryRows = (allData || catDataMap.continued || catDataMap.starting || catDataMap.toBuilding)
                    ? mapCategoryProgressRows(allData, catDataMap)
                    : null
            })
            const projectsTask = getProjects({ ...params, ...missPageParams() })
                .then(res => {
                    this.keyProjects = mapKeyProjects(missPickList(res))
                })
                .catch(err => {
                    console.warn('[项目进度监管] 重点项目清单接口请求失败', err)
                    this.keyProjects = []
                })
            // 两路请求都结束后统一关闭 loading
            Promise.all([overviewTask, projectsTask]).finally(() => {
                this.loading = false
            })
        }
    }
}
</script>

<!-- 非 scoped：选择器均以 .progress-detail 限定，表格子组件复用同一份类名 -->
<style lang="scss">
@import './index.scss';
</style>
