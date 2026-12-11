<template>
    <ScreenDialog :visible.sync="innerVisible" :width="900" title="企业列表">
        <div class="company-list">
            <!-- 查询条件：区县下拉 + 企业名称关键字，无导出 -->
            <ScreenFilterBar class="company-list__filters">
                <span class="company-list__label">区县</span>
                <el-select
                    v-model="filters.district"
                    popper-class="screen-select-dropdown"
                    class="company-list__select"
                >
                    <el-option v-for="item in regionOptions" :key="item.code" :label="item.name" :value="item.code" />
                </el-select>

                <span class="company-list__label">关键字</span>
                <el-input
                    v-model="filters.keyword"
                    class="company-list__input"
                    placeholder="企业名称"
                    clearable
                    @keyup.enter.native="handleSearch"
                />

                <el-button type="primary" class="company-list__btn" @click="handleSearch">查询</el-button>
                <el-button class="company-list__btn" @click="handleReset">重置</el-button>
            </ScreenFilterBar>

            <ScreenTable
                class="company-list__table"
                :columns="columns"
                :rows="rows"
                :row-height="38"
                :header-height="38"
                :body-height="380"
            >
                <template #cell="{ row, column }">
                    <span v-if="column.key === 'index'" class="company-list__index">{{ row.index }}</span>
                    <button
                        v-else-if="column.key === 'name'"
                        type="button"
                        class="company-list__name-btn"
                        :title="row.name"
                        @click="openDetail(row)"
                    >{{ row.name }}</button>
                    <span v-else class="company-list__text" :title="row[column.key]">{{ row[column.key] }}</span>
                </template>
            </ScreenTable>

            <div class="company-list__pager">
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
        </div>
    </ScreenDialog>
</template>

<script>
import { ScreenDialog, ScreenFilterBar, ScreenTable } from '@/views/screen/components'
import Pagination from '@/components/Pagination'
import { getTopicObjects, getTopicPanelOverview } from '@/api/screen/travel-topics'
import { loadRegions } from '@/views/screen/pages/page-one/components/FacilityManager/components/FacilityOverview/constants'

// 出租汽车专题公共·企业列表弹窗（巡游/网约出租车点击企业总数打开，§1）：
// 服务端分页请求 /v1/travel/topics/objects?topic=xxx&kind=enterprise，
// 支持区县（regionCode）+ 关键字（keyword）筛选；车辆数/驾驶员取自
// §10 排名接口 driverRank/vehicleRank（按企业名匹配，未上榜企业置空）。
// 点击企业名称向上 emit detail（详情弹窗由调用方渲染在列表弹窗外层，避免嵌套遮挡）
export default {
    name: 'CompanyListDialog',
    components: { ScreenDialog, ScreenFilterBar, ScreenTable, Pagination },
    props: {
        visible: {
            type: Boolean,
            default: false
        },
        // 专题编码：taxi / rideHailing
        topic: {
            type: String,
            default: 'taxi'
        }
    },
    data() {
        return {
            // 区县下拉：首项"全部区县"（不传 regionCode），其余为区县字典叶子节点
            regionOptions: [{ name: '全部区县', code: '' }],
            columns: [
                { key: 'index', label: '序号', flex: 0.5 },
                { key: 'name', label: '企业名称', flex: 2.2 },
                { key: 'district', label: '所属区县', flex: 1 },
                { key: 'vehicles', label: '车辆数', flex: 0.8 },
                { key: 'drivers', label: '驾驶员', flex: 0.8 }
            ],
            filters: { district: '', keyword: '' },
            applied: { district: '', keyword: '' },
            rows: [],
            total: 0,
            // 企业名 → { vehicles, drivers }（来自排名接口）
            rankCounts: {},
            page: 1,
            pageSize: 10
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
        totalPages() {
            return Math.max(1, Math.ceil(this.total / this.pageSize))
        }
    },
    watch: {
        // 弹窗每次打开回到第一页并重新请求
        visible(val) {
            if (val) {
                this.page = 1
                this.fetchRankCounts()
                this.fetchRows()
            }
        },
        topic() {
            this.rankCounts = {}
            if (this.visible) {
                this.fetchRankCounts()
                this.fetchRows()
            }
        }
    },
    created() {
        this.loadRegionOptions()
    },
    methods: {
        // 区县字典（叶子节点作选项，按显示名去重避免重复 key）
        async loadRegionOptions() {
            try {
                const { options } = await loadRegions()
                const seen = new Set()
                const list = [{ name: '全部区县', code: '' }]
                options.forEach(item => {
                    if (!item.name || seen.has(item.name)) return
                    seen.add(item.name)
                    list.push({ name: item.name, code: item.code })
                })
                if (list.length > 1) this.regionOptions = list
            } catch (e) {
                // 请求失败保留"全部区县"默认项
            }
        },
        formatNumber(value) {
            return Number(value).toLocaleString('en-US')
        },
        // §10 排名接口：driverRank/vehicleRank 按企业名（dimension）建立数量映射
        async fetchRankCounts() {
            try {
                const res = await getTopicPanelOverview(this.topic, 'ranking', { pageSize: 100 })
                const list = (res && res.data && res.data.list) || []
                const counts = {}
                list.forEach(item => {
                    if (item.series !== 'driverRank' && item.series !== 'vehicleRank') return
                    const name = item.dimension || item.name
                    if (!name) return
                    if (!counts[name]) counts[name] = { vehicles: '', drivers: '' }
                    if (item.series === 'vehicleRank') counts[name].vehicles = item.value
                    else counts[name].drivers = item.value
                })
                this.rankCounts = counts
                this.rows = this.rows.map(row => this.applyRankCount(row))
            } catch (e) {
                // 请求失败保持空值
            }
        },
        applyRankCount(row) {
            const counts = this.rankCounts[row.name]
            return counts ? { ...row, vehicles: counts.vehicles, drivers: counts.drivers } : row
        },
        // §1 企业清单：服务端分页 + regionCode/keyword 筛选
        async fetchRows() {
            const { district, keyword } = this.applied
            const params = {
                topic: this.topic,
                kind: 'enterprise',
                page: this.page,
                pageSize: this.pageSize
            }
            if (district) params.regionCode = district
            if (keyword && keyword.trim()) params.keyword = keyword.trim()
            try {
                const res = await getTopicObjects(params)
                const data = (res && res.data) || {}
                const list = data.list || []
                const start = ((this.page || 1) - 1) * this.pageSize
                this.rows = list.map((item, index) => this.applyRankCount({
                    id: item.id,
                    recordCode: item.recordCode,
                    name: item.name,
                    district: item.regionName,
                    vehicles: '',
                    drivers: '',
                    index: start + index + 1
                }))
                this.total = data.total || 0
            } catch (e) {
                this.rows = []
                this.total = 0
            }
        },
        handleSearch() {
            this.applied = { ...this.filters }
            this.page = 1
            this.fetchRows()
        },
        handleReset() {
            this.filters = { district: '', keyword: '' }
            this.applied = { ...this.filters }
            this.page = 1
            this.fetchRows()
        },
        handlePageChange(page) {
            this.page = page
            this.fetchRows()
        },
        // 点击企业名称：交给调用方在外层渲染详情弹窗
        openDetail(row) {
            this.$emit('detail', row)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './companyListDialog.scss';
</style>
