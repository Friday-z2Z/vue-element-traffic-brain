<template>
    <ScreenDialog :visible.sync="innerVisible" :width="1380" title="设施设备清单">
        <div class="device-list">
            <div class="device-list__stats">
                <div
                    v-for="stat in stats"
                    :key="stat.key"
                    :class="['device-list__stat', `is-${stat.tone}`]"
                >
                    <div class="device-list__stat-top">
                        <span>{{ stat.label }}</span>
                        <em v-if="stat.aside">{{ stat.aside }}</em>
                    </div>
                    <div class="device-list__stat-value">
                        {{ stat.value }}<i>{{ stat.unit }}</i>
                    </div>
                </div>
            </div>

            <ScreenFilterBar class="device-list__filters">
                <span class="device-list__label">口径</span>
                <el-select
                    v-model="filters.scope"
                    popper-class="screen-select-dropdown"
                    class="device-list__select is-scope"
                >
                    <el-option v-for="item in scopeOptions" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>

                <span class="device-list__label">设备类型</span>
                <el-select
                    v-model="filters.type"
                    popper-class="screen-select-dropdown"
                    class="device-list__select is-type"
                >
                    <el-option v-for="item in deviceTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>

                <span class="device-list__label">所属区县</span>
                <el-select
                    v-model="filters.district"
                    popper-class="screen-select-dropdown"
                    class="device-list__select is-district"
                >
                    <el-option v-for="item in districtOptions" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>

                <span class="device-list__label">在线状态</span>
                <el-select
                    v-model="filters.status"
                    popper-class="screen-select-dropdown"
                    class="device-list__select is-status"
                >
                    <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>

                <span class="device-list__label">设备名称</span>
                <el-input
                    v-model="filters.name"
                    class="device-list__input"
                    placeholder="请输入设备名称"
                    clearable
                    @keyup.enter.native="handleSearch"
                />

                <el-button type="primary" class="device-list__btn" @click="handleSearch">查询</el-button>
                <el-button class="device-list__btn" @click="handleReset">重置</el-button>
                <el-button type="primary" class="device-list__btn">
                    <i class="el-icon-download" />导出
                </el-button>
            </ScreenFilterBar>

            <ScreenTable
                class="device-list__table"
                :columns="columns"
                :rows="pagedRows"
                :row-height="38"
                :header-height="38"
                :body-height="380"
            >
                <template #cell="{ row, column }">
                    <span v-if="column.key === 'index'" class="device-list__index">{{ row.index }}</span>
                    <span
                        v-else-if="column.key === 'name'"
                        class="device-list__text is-left"
                        :title="row.name"
                    >{{ row.name }}</span>
                    <span
                        v-else-if="column.key === 'network' || column.key === 'status'"
                        :class="['device-list__status', row.online ? 'is-online' : 'is-offline']"
                    >{{ row[column.key] }}</span>
                    <button
                        v-else-if="column.key === 'action'"
                        type="button"
                        class="device-list__detail"
                        @click="openDetail(row)"
                    >详情</button>
                    <span v-else class="device-list__text" :title="row[column.key]">{{ row[column.key] }}</span>
                </template>
            </ScreenTable>

            <div class="device-list__pager">
                <span>共 10,165 条 · {{ page }}/{{ totalPages }} 页</span>
                <Pagination
                    :total="total"
                    :page="page"
                    :page-size="pageSize"
                    :pager-count="5"
                    :small="true"
                    :auto-scroll="false"
                    layout="prev, pager, next"
                    @update:page="handlePageChange"
                />
            </div>

            <ScreenDialog
                :visible.sync="detailVisible"
                :width="640"
                title="设备详情"
                :subtitle="detailRow ? detailRow.code : ''"
                :close-on-esc="false"
            >
                <dl v-if="detailRow" class="device-list__detail-panel">
                    <div v-for="item in detailItems" :key="item.key">
                        <dt>{{ item.label }}</dt>
                        <dd>{{ detailRow[item.key] }}</dd>
                    </div>
                </dl>
            </ScreenDialog>
        </div>
    </ScreenDialog>
</template>

<script>
import { ScreenDialog, ScreenFilterBar, ScreenTable } from '@/views/screen/components'
import Pagination from '@/components/Pagination'
import {
    listStats,
    scopeOptions,
    deviceTypeOptions,
    districtOptions,
    statusOptions,
    deviceColumns,
    deviceRows,
    detailItems,
    tableTotal,
    tablePageSize,
    tableTotalPages
} from './deviceList'

const createFilters = (category, status) => ({
    scope: category === 'port' ? 'port' : 'road',
    type: 'all',
    district: 'all',
    status,
    name: ''
})

export default {
    name: 'DeviceListDialog',
    components: { ScreenDialog, ScreenFilterBar, ScreenTable, Pagination },
    props: {
        visible: {
            type: Boolean,
            default: false
        },
        category: {
            type: String,
            default: 'road'
        },
        // 打开的概览卡片：联网设备预置在线，离线设备预置离线
        activeKey: {
            type: String,
            default: 'total'
        }
    },
    data() {
        return {
            stats: listStats,
            columns: deviceColumns,
            rows: deviceRows,
            scopeOptions,
            deviceTypeOptions,
            districtOptions,
            statusOptions,
            detailItems,
            filters: createFilters(this.category, 'all'),
            applied: createFilters(this.category, 'all'),
            page: 1,
            pageSize: tablePageSize,
            total: tableTotal,
            totalPages: tableTotalPages,
            detailVisible: false,
            detailRow: null
        }
    },
    computed: {
        innerVisible: {
            get() {
                return this.visible
            },
            set(val) {
                this.$emit('update:visible', val)
            }
        },
        matchedRows() {
            return this.rows.filter(row => {
                const { type, district, status, name } = this.applied
                if (type !== 'all' && row.type !== type) return false
                if (district !== 'all' && row.district !== district) return false
                if (status !== 'all' && (status === 'online') !== row.online) return false
                if (!name) return true
                const keyword = name.toLowerCase()
                return row.name.toLowerCase().includes(keyword) || row.code.toLowerCase().includes(keyword)
            })
        },
        pagedRows() {
            const base = this.matchedRows.length ? this.matchedRows : this.rows
            const offset = (this.page - 1) * this.pageSize
            return Array.from({ length: this.pageSize }, (_, index) => {
                const number = offset + index + 1
                return { ...base[index % base.length], key: number, index: number }
            })
        }
    },
    watch: {
        visible(val) {
            if (!val) return
            const status = this.activeKey === 'network' ? 'online' : this.activeKey === 'offline' ? 'offline' : 'all'
            this.filters = createFilters(this.category, status)
            this.applied = createFilters(this.category, status)
            this.page = 1
            this.detailVisible = false
        }
    },
    methods: {
        handleSearch() {
            this.applied = { ...this.filters }
            this.page = 1
        },
        handleReset() {
            this.filters = createFilters(this.category, 'all')
            this.applied = { ...this.filters }
            this.page = 1
        },
        handlePageChange(page) {
            this.page = page
        },
        openDetail(row) {
            this.detailRow = row
            this.detailVisible = true
        }
    }
}
</script>

<style lang="scss" scoped>
@import './DeviceListDialog.scss';
</style>
