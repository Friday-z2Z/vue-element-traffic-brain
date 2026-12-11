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
                        {{ displayValue(stat.value) }}<i v-if="stat.value !== '' && stat.value != null">{{ stat.unit }}</i>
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
                    <el-option v-for="item in regionOptions" :key="item.value" :label="item.label" :value="item.value" />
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
                :rows="rows"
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
                    >{{ displayValue(row.name) }}</span>
                    <span
                        v-else-if="column.key === 'network' || column.key === 'status'"
                        :class="['device-list__status', row.online ? 'is-online' : 'is-offline']"
                    >{{ displayValue(row[column.key]) }}</span>
                    <button
                        v-else-if="column.key === 'action'"
                        type="button"
                        class="device-list__detail"
                        @click="openDetail(row)"
                    >详情</button>
                    <span v-else class="device-list__text" :title="row[column.key]">{{ displayValue(row[column.key]) }}</span>
                </template>
            </ScreenTable>

            <div class="device-list__pager">
                <span>共 {{ formatNumber(total) }} 条 · {{ page }}/{{ totalPages }} 页</span>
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
                        <dd>{{ displayValue(detailRow[item.key]) }}</dd>
                    </div>
                </dl>
            </ScreenDialog>
        </div>
    </ScreenDialog>
</template>

<script>
import { ScreenDialog, ScreenFilterBar, ScreenTable } from '@/views/screen/components'
import Pagination from '@/components/Pagination'
import { formatNumber } from '../../overview'
import { loadRegions, displayValue } from '../../constants'
import { getDevicesList, getDevicesOverview, getDeviceDetail } from '@/api/facilityManager/facilityOverview'
import {
    scopeOptions,
    deviceTypeOptions,
    statusOptions,
    deviceColumns,
    detailItems,
    mapDeviceRow,
    mapDeviceDetail
} from './deviceList'

const createFilters = (category, status, regionCode) => ({
    scope: category === 'port' ? 'port' : 'road',
    type: 'all',
    district: regionCode || 'all',
    status: status || 'all',
    name: ''
})

// 接口 GET /v1/link/devices：真实分页（page/pageSize≤100/total）+ 筛选直传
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
        // 顶部区县下拉选中的编码，作为弹窗区县筛选的默认值
        regionCode: {
            type: String,
            default: ''
        },
        // 打开的概览卡片：联网设备预置在线，离线设备预置离线
        activeKey: {
            type: String,
            default: 'total'
        }
    },
    data() {
        return {
            // 初始骨架：统计卡保留，数值置空
            stats: [
                { key: 'type', label: '设备', aside: '', value: '', unit: '类', tone: 'blue' },
                { key: 'online', label: '在线', value: '', unit: '处', tone: 'cyan' },
                { key: 'offline', label: '离线', value: '', unit: '处', tone: 'red' },
                { key: 'rate', label: '平均在线率', value: '', unit: '%', tone: 'blue' }
            ],
            columns: deviceColumns,
            rows: [],
            scopeOptions,
            deviceTypeOptions,
            statusOptions,
            regionOptions: [{ label: '全部区县', value: 'all' }],
            detailItems,
            filters: createFilters(this.category, 'all', this.regionCode),
            applied: createFilters(this.category, 'all', this.regionCode),
            page: 1,
            pageSize: 10,
            total: 0,
            totalPages: 1,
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
        }
    },
    watch: {
        visible(val) {
            if (!val) return
            const status = this.activeKey === 'network' ? 'online' : this.activeKey === 'offline' ? 'offline' : 'all'
            this.resetFilters(status)
        },
        regionCode(val) {
            if (!this.visible) return
            this.filters.district = val || 'all'
        }
    },
    created() {
        this.fetchRegions()
    },
    methods: {
        displayValue,
        formatNumber,
        fetchRegions() {
            loadRegions().then(({ options }) => {
                this.regionOptions = [
                    { label: '全部区县', value: 'all' },
                    ...options.map(item => ({ label: item.name, value: item.code }))
                ]
            })
        },
        buildParams() {
            const { scope, type, district, status, name } = this.applied
            return {
                page: this.page,
                pageSize: this.pageSize,
                domain: scope,
                type: type === 'all' ? undefined : type,
                regionCode: district === 'all' ? undefined : district,
                status: status === 'all' ? undefined : status,
                keyword: name || undefined
            }
        },
        fetchStats() {
            getDevicesOverview({ domain: this.applied.scope }).then((res) => {
                const overview = (res.data && res.data.overview) || {}
                const typeCount = ((res.data && res.data.distribution && res.data.distribution.type) || []).length
                const pick = value => (value == null ? '' : value)
                this.stats = [
                    { key: 'type', label: '设备', aside: `共 ${formatNumber(overview.total || 0)} 处`, value: typeCount, unit: '类', tone: 'blue' },
                    { key: 'online', label: '在线', value: pick(overview.onlineCount), unit: '处', tone: 'cyan' },
                    { key: 'offline', label: '离线', value: pick(overview.offlineCount), unit: '处', tone: 'red' },
                    { key: 'rate', label: '平均在线率', value: pick(overview.averageOnlineRate), unit: '%', tone: 'blue' }
                ]
            }).catch(() => {})
        },
        fetchList() {
            getDevicesList(this.buildParams()).then((res) => {
                const data = res.data || {}
                this.rows = (data.list || []).map((item, index) => ({
                    ...mapDeviceRow(item),
                    index: (this.page - 1) * this.pageSize + index + 1
                }))
                this.total = data.total || 0
                this.totalPages = Math.max(1, Math.ceil(this.total / this.pageSize))
            }).catch(() => {})
        },
        resetFilters(status) {
            this.filters = createFilters(this.category, status, this.regionCode)
            this.applied = { ...this.filters }
            this.page = 1
            this.detailVisible = false
            this.detailRow = null
            this.fetchStats()
            this.fetchList()
        },
        handleSearch() {
            this.applied = { ...this.filters }
            this.page = 1
            this.fetchStats()
            this.fetchList()
        },
        handleReset() {
            this.resetFilters('all')
        },
        handlePageChange(page) {
            this.page = page
            this.fetchList()
        },
        openDetail(row) {
            getDeviceDetail(row.id)
                .then((res) => {
                    this.detailRow = mapDeviceDetail(res.data || row)
                })
                .catch(() => {
                    this.detailRow = mapDeviceDetail(row)
                })
            this.detailVisible = true
        }
    }
}
</script>

<style lang="scss" scoped>
@import './DeviceListDialog.scss';
</style>
