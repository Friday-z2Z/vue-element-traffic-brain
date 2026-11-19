<template>
    <div class="station-query">
        <ScreenSegmenter
            v-model="activeTab"
            class="station-query__tabs"
            :options="tabs"
            variant="screen"
            size="large"
            block
        />

        <template v-if="activeTab === 'station'">
            <div class="station-query__filters">
                <el-select v-model="type" size="small" class="station-query__select">
                    <el-option
                        v-for="option in typeOptions"
                        :key="option.value"
                        :label="option.label"
                        :value="option.value"
                    />
                </el-select>
                <el-input
                    v-model="keyword"
                    size="small"
                    class="station-query__input"
                    placeholder="输入站点名称"
                    clearable
                    @keyup.enter.native="handleSearch"
                />
                <el-button type="primary" size="small" class="station-query__search" @click="handleSearch">查询</el-button>
            </div>

            <div class="station-query__table">
                <div class="station-query__row station-query__row--head">
                    <span>名称</span>
                    <span>类型</span>
                    <span>区县</span>
                    <span>定位</span>
                </div>
                <div class="station-query__list-body">
                    <div v-for="row in pagedRows" :key="row.key" class="station-query__row">
                        <span class="station-query__name" style="font-weight: 500">{{ row.name }}</span>
                        <span class="station-query__type">{{ row.typeLabel }}</span>
                        <span class="station-query__district">{{ row.district }}</span>
                        <span class="station-query__locate"><i class="el-icon-location" /></span>
                    </div>
                </div>
            </div>

            <div class="station-query__footer">
                <span class="station-query__total">共 {{ total }} 条 · {{ page }}/{{ totalPages }}页</span>
                <Pagination
                    :total="total"
                    :page.sync="page"
                    :page-size="pageSize"
                    :pager-count="5"
                    :small="true"
                    :auto-scroll="false"
                    layout="prev, pager, next"
                />
            </div>
        </template>
        <BusArrival v-else />
    </div>
</template>

<script>
import Pagination from '@/components/Pagination'
import { ScreenSegmenter } from '@/views/screen/components'
import BusArrival from './BusArrival'
import { queryTabs, typeOptions, stationRows } from './data'

export default {
    name: 'StationQuery',
    components: { Pagination, ScreenSegmenter, BusArrival },
    data() {
        return {
            tabs: queryTabs,
            typeOptions,
            rows: stationRows,
            activeTab: 'station',
            type: '',
            keyword: '',
            appliedKeyword: '',
            page: 1,
            pageSize: 10,
            total: 100
        }
    },
    computed: {
        matchedRows() {
            return this.rows.filter(row =>
                (!this.type || row.type === this.type) &&
                (!this.appliedKeyword || row.name.includes(this.appliedKeyword))
            )
        },
        allRows() {
            const base = this.matchedRows.length ? this.matchedRows : this.rows
            return Array.from({ length: this.total }, (_, index) => ({
                ...base[index % base.length],
                key: index
            }))
        },
        totalPages() {
            return Math.ceil(this.total / this.pageSize)
        },
        pagedRows() {
            const start = (this.page - 1) * this.pageSize
            return this.allRows.slice(start, start + this.pageSize)
        }
    },
    methods: {
        handleSearch() {
            this.appliedKeyword = this.keyword.trim()
            this.page = 1
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
