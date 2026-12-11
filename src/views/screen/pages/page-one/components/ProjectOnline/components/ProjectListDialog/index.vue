<template>
    <ScreenDialog :visible.sync="innerVisible" :width="1000" title="全部项目" :subtitle="subtitle">
        <div class="project-list-dialog">
            <div class="project-list-dialog__filters">
                <el-select v-model="year" popper-class="screen-select-dropdown" @change="applyFilters">
                    <el-option v-for="item in yearOptions" :key="item" :label="`${item}年`" :value="item" />
                </el-select>
                <el-select v-model="region" popper-class="screen-select-dropdown" placeholder="全部地区" @change="applyFilters">
                    <el-option v-for="item in regionOptions" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
                <el-select v-model="category" popper-class="screen-select-dropdown" @change="applyFilters">
                    <el-option v-for="item in categoryOptions" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
                <el-input
                    v-model="keyword"
                    placeholder="项目名称 / 编码"
                    prefix-icon="el-icon-search"
                    clearable
                    @keyup.enter.native="applyFilters"
                    @clear="applyFilters"
                />
                <button type="button" class="project-list-dialog__search" @click="applyFilters">查询</button>
            </div>

            <div v-loading="status === 'loading'" class="project-list-dialog__table">
                <div class="project-list-dialog__row is-head">
                    <span>序号</span><span>项目名称</span><span>地区</span><span>类别</span><span>状态</span><span>形象进度</span><span>年度投资（亿元）</span>
                </div>
                <div class="project-list-dialog__body">
                    <button
                        v-for="(item, index) in rows"
                        :key="item.id"
                        type="button"
                        class="project-list-dialog__row is-clickable"
                        @click="openDetail(item)"
                    >
                        <span>{{ (page - 1) * pageSize + index + 1 }}</span>
                        <span class="is-name" :title="item.name">{{ item.name }}</span>
                        <span>{{ item.area || item.region || '-' }}</span>
                        <span>{{ categoryLabel(item.category) }}</span>
                        <span>{{ item.cat || '-' }}</span>
                        <span>{{ formatRate(item.physicalProgress) }}</span>
                        <span>{{ formatAmount(item.yearPlan) }}</span>
                    </button>
                    <Empty v-if="!rows.length && status !== 'loading'" auto image-size="0px" description="暂无符合条件的项目" />
                </div>
            </div>
            <div class="project-list-dialog__pagination">
                <span>共 {{ total }} 条</span>
                <el-pagination
                    :current-page.sync="page"
                    :page-size="pageSize"
                    :total="total"
                    layout="prev, pager, next"
                    @current-change="loadData"
                />
            </div>
        </div>
        <template #footer>
            <span>项目参数、金额单位及空值口径均按接口文档处理</span>
            <button type="button" class="project-list-dialog__close" @click="innerVisible = false">关闭</button>
        </template>
        <InvestProjectDetail :visible.sync="detailVisible" :project-id="activeProjectId" />
    </ScreenDialog>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import Empty from '@/components/Empty'
import InvestProjectDetail from '../InvestSupervise/InvestProjectDetail'
import { getProjects, pageData } from '@/api/projectOnline'
import { adaptProject } from '../../project-adapter'
import { filterState } from '../../filterStore'
import { optionStore, regionOptionsWithAll } from '../../optionStore'
import { toRegionName } from '../../region-adapter'

const CATEGORY_LABELS = { continued: '续建', starting: '促开工', toBuilding: '促开工转在建' }

export default {
    name: 'ProjectListDialog',
    components: { ScreenDialog, Empty, InvestProjectDetail },
    props: {
        visible: { type: Boolean, default: false },
        filters: { type: Object, default: () => ({}) }
    },
    data() {
        return {
            year: filterState.year,
            region: 'all',
            category: 'all',
            keyword: '',
            eventType: undefined,
            rows: [],
            total: 0,
            page: 1,
            pageSize: 10,
            status: 'idle',
            errorText: '',
            requestId: 0,
            detailVisible: false,
            activeProjectId: null,
            categoryOptions: [
                { label: '全部类别', value: 'all' },
                { label: '续建', value: 'continued' },
                { label: '促开工', value: 'starting' },
                { label: '促开工转在建', value: 'toBuilding' }
            ]
        }
    },
    computed: {
        innerVisible: {
            get() { return this.visible },
            set(value) { this.$emit('update:visible', value) }
        },
        regionOptions() {
            return regionOptionsWithAll('全部地区')
        },
        yearOptions() {
            const year = Number(filterState.year)
            return [year, year - 1, year - 2]
        },
        subtitle() {
            const region = this.regionOptions.find(item => item.value === this.region)
            return `${this.year}年 · ${region ? region.label : '全部地区'} · 共 ${this.total} 个项目`
        }
    },
    watch: {
        visible(value) {
            if (value) {
                this.applyInitialFilters()
                this.loadData()
            } else {
                this.requestId += 1
            }
        }
    },
    methods: {
        applyInitialFilters() {
            const filters = this.filters || {}
            this.year = filters.year || filterState.year
            const region = optionStore.regionOptions.find(item => item.value === filters.region || item.name === filters.region || item.label === filters.region)
            this.region = filters.region === '全市' || !filters.region ? 'all' : (region ? region.value : filters.region)
            this.category = filters.category || 'all'
            this.keyword = filters.keyword || ''
            this.eventType = filters.eventType
            this.page = 1
        },
        applyFilters() {
            this.page = 1
            this.loadData()
        },
        params() {
            return {
                year: Number(this.year) || undefined,
                regionName: toRegionName(this.region),
                category: this.category,
                keyword: this.keyword.trim() || undefined,
                eventType: this.eventType,
                page: this.page,
                pageSize: this.pageSize
            }
        },
        async loadData() {
            if (!this.visible) return
            const requestId = ++this.requestId
            this.status = 'loading'
            this.errorText = ''
            try {
                const response = await getProjects(this.params())
                if (requestId !== this.requestId) return
                const result = pageData(response)
                this.rows = result.list.map((item, index) => adaptProject(item, index, optionStore.organizationMap))
                this.total = result.total
                this.status = 'api'
            } catch (error) {
                if (requestId !== this.requestId) return
                this.status = 'fallback'
                this.errorText = error && error.message ? error.message : '项目清单接口暂不可用'
                this.applyFallback()
            }
        },
        applyFallback() {
            const keyword = this.keyword.trim()
            const list = filterState.projects.filter(item => {
                if (this.region !== 'all' && item.region !== this.region && item.area !== toRegionName(this.region)) return false
                if (this.category !== 'all' && item.category !== this.category) return false
                if (keyword && !`${item.name || ''}${item.code || ''}`.includes(keyword)) return false
                if (this.eventType) {
                    const value = this.eventType === 'finish' ? (item.actualFinish || item.plannedFinish) : (item.actualStart || item.plannedStart)
                    if (!value || String(value).slice(0, 4) !== String(this.year)) return false
                }
                return true
            })
            this.total = list.length
            this.rows = list.slice((this.page - 1) * this.pageSize, this.page * this.pageSize)
        },
        categoryLabel(value) {
            return CATEGORY_LABELS[value] || value || '-'
        },
        formatRate(value) {
            return value === null || value === undefined || !Number.isFinite(Number(value)) ? '-' : `${value}%`
        },
        formatAmount(value) {
            return value === null || value === undefined || !Number.isFinite(Number(value)) ? '-' : (Number(value) / 10000).toFixed(2)
        },
        openDetail(item) {
            this.activeProjectId = item.id
            this.detailVisible = true
        }
    }
}
</script>

<style lang="scss" scoped>
.project-list-dialog {
    display: flex;
    flex-direction: column;
    gap: 12px;

    &__filters {
        display: grid;
        grid-template-columns: 110px 130px 150px minmax(180px, 1fr) 64px;
        gap: 8px;
    }

    &__search,
    &__close {
        border: 0;
        border-radius: 5px;
        background: #3d7cf6;
        color: #fff;
        cursor: pointer;
    }

    &__close { padding: 7px 18px; }

    &__table { min-height: 240px; border: 1px solid #e5edf8; border-radius: 6px; overflow: hidden; }
    &__body { max-height: 420px; overflow-y: auto; }
    &__row {
        display: grid;
        grid-template-columns: 52px minmax(220px, 2fr) 100px 110px 100px 90px 130px;
        align-items: center;
        width: 100%;
        min-height: 42px;
        padding: 0 12px;
        border: 0;
        border-bottom: 1px solid #edf2f8;
        background: #fff;
        color: #52657a;
        font-size: 12px;
        text-align: left;
        gap: 8px;

        &.is-head { background: #f4f8fd; color: #73869b; font-weight: 600; }
        &.is-clickable { cursor: pointer; }
        &.is-clickable:hover { background: #f5f9ff; }
        .is-name { overflow: hidden; color: #263d55; text-overflow: ellipsis; white-space: nowrap; }
    }

    &__pagination { display: flex; align-items: center; justify-content: space-between; color: #73869b; font-size: 12px; }
}
</style>
