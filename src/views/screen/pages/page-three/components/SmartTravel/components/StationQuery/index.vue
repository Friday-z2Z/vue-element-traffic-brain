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

        <!-- 固定高度的内容容器：两个页签共用，切换时容器高度不跳动 -->
        <div class="station-query__body">
            <template v-if="activeTab === 'station'">
                <ScreenFilterBar class="station-query__filters">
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
                </ScreenFilterBar>

                <ScreenTable
                    class="station-query__table"
                    :columns="columns"
                    :rows="pagedRows"
                    :row-height="28"
                    :header-height="34"
                    :body-height="196"
                    :show-pagination="true"
                    :total="tableTotal"
                    :page.sync="page"
                    :page-size="pageSize"
                    :pager-count="5"
                    row-clickable
                    @row-click="locateRow"
                >
                    <template #cell="{ row, column }">
                        <span v-if="column.key === 'name'" class="station-query__name" style="font-weight: 500">{{ row.name }}</span>
                        <span v-else-if="column.key === 'type'" class="station-query__type">{{ row.typeLabel }}</span>
                        <span v-else-if="column.key === 'district'" class="station-query__district">{{ row.district }}</span>
                        <span v-else class="station-query__locate"><i class="el-icon-location" /></span>
                    </template>
                </ScreenTable>
            </template>
            <BusArrival v-else />
        </div>
    </div>
</template>

<script>
import { ScreenFilterBar, ScreenSegmenter, ScreenTable } from '@/views/screen/components'
import BusArrival from './BusArrival'
import { queryTabs, typeOptions } from './data'
import { loadAllStations, stationRowsFrom } from '../../../../travel/query'
import { filterState } from '../../filterStore'
import { locateOnMap, stationPoint } from '../../../../mapLocate'

export default {
    name: 'StationQuery',
    components: { ScreenFilterBar, ScreenSegmenter, ScreenTable, BusArrival },
    data() {
        return {
            tabs: queryTabs,
            typeOptions,
            rows: [],
            activeTab: 'station',
            type: '',
            keyword: '',
            appliedKeyword: '',
            page: 1,
            pageSize: 10,
            total: 0,
            columns: [
                { key: 'name', label: '名称', flex: 1.5 },
                { key: 'type', label: '类型', flex: 0.8 },
                { key: 'district', label: '区县', flex: 0.7 },
                { key: 'locate', label: '定位', flex: 0.6 }
            ]
        }
    },
    computed: {
        stationDistrict() {
            return filterState.stationDistrict
        },
        matchedRows() {
            return this.rows.filter(row =>
                (!this.type || row.type === this.type) &&
                (!this.appliedKeyword || row.name.includes(this.appliedKeyword)) &&
                (!this.stationDistrict || row.district.indexOf(this.stationDistrict) >= 0 || this.stationDistrict.indexOf(row.district) >= 0)
            )
        },
        allRows() {
            return this.matchedRows.map((row, index) => ({ ...row, key: row.id || index }))
        },
        tableTotal() {
            return this.matchedRows.length
        },
        pagedRows() {
            const start = (this.page - 1) * this.pageSize
            return this.allRows.slice(start, start + this.pageSize)
        }
    },
    watch: {
        stationDistrict(value) {
            if (!value) return
            this.activeTab = 'station'
            this.page = 1
        }
    },
    created() {
        this.load()
    },
    methods: {
        async load() {
            this.rows = stationRowsFrom(await loadAllStations().catch(() => []))
            this.total = this.rows.length
        },
        handleSearch() {
            this.appliedKeyword = this.keyword.trim()
            this.page = 1
        },
        locateRow(row) {
            const point = stationPoint(row, row.key || 0)
            if (point) locateOnMap(point)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
