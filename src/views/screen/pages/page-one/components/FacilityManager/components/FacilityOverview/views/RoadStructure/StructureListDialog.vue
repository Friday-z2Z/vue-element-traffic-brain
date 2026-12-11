<template>
    <ScreenDialog :visible.sync="innerVisible" :width="1280" :title="config.title">
        <div class="structure-list">
            <div class="structure-list__stats">
                <div
                    v-for="stat in stats"
                    :key="stat.key"
                    :class="['structure-list__stat', `is-${stat.tone}`]"
                >
                    <img class="structure-list__stat-icon" :src="stat.icon" alt="">
                    <div class="structure-list__stat-text">
                        <span>{{ stat.label }}</span>
                        <div class="structure-list__stat-value">{{ displayValue(stat.value) }}<i v-if="stat.value !== '' && stat.value != null">{{ stat.unit }}</i></div>
                    </div>
                </div>
            </div>

            <ScreenFilterBar class="structure-list__filters">
                <template v-for="group in config.filterGroups">
                    <span :key="`${group.key}-label`" class="structure-list__label">{{ group.label }}</span>
                    <el-select
                        :key="group.key"
                        v-model="filters[group.key]"
                        popper-class="screen-select-dropdown"
                        class="structure-list__select"
                        :style="{ width: `${group.width}px` }"
                    >
                        <el-option
                            v-for="item in group.options"
                            :key="item.value"
                            :label="item.label"
                            :value="item.value"
                        />
                    </el-select>
                </template>

                <span class="structure-list__label">{{ config.nameLabel }}</span>
                <el-input
                    v-model="filters.name"
                    class="structure-list__input"
                    :placeholder="config.namePlaceholder"
                    clearable
                    @keyup.enter.native="handleSearch"
                />

                <el-button type="primary" class="structure-list__btn" @click="handleSearch">查询</el-button>
                <el-button class="structure-list__btn" @click="handleReset">重置</el-button>
                <el-button type="primary" class="structure-list__btn is-export">
                    <i class="el-icon-download" />导出
                </el-button>
            </ScreenFilterBar>

            <ScreenTable
                class="structure-list__table"
                :columns="columns"
                :rows="rows"
                :row-height="38"
                :header-height="38"
                :body-height="380"
            >
                <template #cell="{ row, column }">
                    <span v-if="column.key === 'index'" class="structure-list__index">{{ row.index }}</span>
                    <span
                        v-else-if="column.key === 'name'"
                        class="structure-list__text is-left"
                        :title="row.name"
                    >{{ displayValue(row.name) }}</span>
                    <span
                        v-else-if="column.key === 'grade'"
                        :class="['structure-list__grade', `is-${row.gradeTone}`]"
                    >{{ displayValue(row.grade) }}</span>
                    <span
                        v-else-if="column.key === 'focus'"
                        :class="['structure-list__focus', row.focus === '重点' ? 'is-key' : 'is-none']"
                    >{{ displayValue(row.focus) }}</span>
                    <button
                        v-else-if="column.key === 'action'"
                        type="button"
                        class="structure-list__detail"
                        @click="openDetail(row)"
                    >详情</button>
                    <span v-else class="structure-list__text" :title="row[column.key]">{{ displayValue(row[column.key]) }}</span>
                </template>
            </ScreenTable>

            <div class="structure-list__pager">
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
                :width="620"
                :title="config.detailTitle"
                :subtitle="detailRow ? detailRow.code : ''"
                :close-on-esc="false"
            >
                <dl v-if="detailRow" class="structure-list__detail-panel">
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
import { getStructuresList, getStructuresOverview, getStructureDetail } from '@/api/facilityManager/facilityOverview'
import { structureConfigs, mapStructureRow, mapStructureDetail } from './structureList'

const getConfig = type => structureConfigs[type] || structureConfigs.tunnel

const createFilters = (type, regionCode) => {
    const filters = { name: '' }
    getConfig(type).filterGroups.forEach((group) => {
        filters[group.key] = group.key === 'district' ? (regionCode || 'all') : 'all'
    })
    return filters
}

// 接口 GET /v1/link/structures：真实分页 + facilityType/conditionGrade/structureType/regionCode/keyword 直传
export default {
    name: 'StructureListDialog',
    components: { ScreenDialog, ScreenFilterBar, ScreenTable, Pagination },
    props: {
        visible: {
            type: Boolean,
            default: false
        },
        // bridge / tunnel / slope
        type: {
            type: String,
            default: 'tunnel'
        },
        // 顶部区县下拉选中的编码，作为弹窗区县筛选的默认值
        regionCode: {
            type: String,
            default: ''
        }
    },
    data() {
        return {
            filters: createFilters(this.type, this.regionCode),
            applied: createFilters(this.type, this.regionCode),
            rows: [],
            page: 1,
            pageSize: 10,
            total: 0,
            totalPages: 1,
            typeTotal: '',
            detailVisible: false,
            detailRow: null
        }
    },
    computed: {
        config() {
            return getConfig(this.type)
        },
        stats() {
            // 重点结构物/重点/需处治三项接口总览未提供，置空仅保留卡片
            const unit = this.config.facilityType === 'slope' ? '处' : '座'
            return this.config.stats.map(stat => ({
                ...stat,
                value: stat.key === this.type ? this.typeTotal : '',
                unit
            }))
        },
        columns() {
            return this.config.columns
        },
        detailItems() {
            return this.config.columns
                .filter(column => !['index', 'action'].includes(column.key))
                .map(column => ({ key: column.key, label: column.label }))
        },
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
            this.resetFilters()
        },
        type() {
            if (!this.visible) return
            this.resetFilters()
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
                const districtGroup = this.config.filterGroups.find(group => group.key === 'district')
                if (districtGroup) {
                    districtGroup.options = [
                        { label: '全部区县', value: 'all' },
                        ...options.map(item => ({ label: item.name, value: item.code }))
                    ]
                }
            })
        },
        fetchOverview() {
            getStructuresOverview({ domain: 'road', regionCode: this.applied.district === 'all' ? undefined : this.applied.district }).then((res) => {
                const items = (res.data && res.data.distribution && res.data.distribution.facilityType) || []
                const found = items.find(item => item.dimension === this.config.facilityType)
                this.typeTotal = found && found.total != null ? found.total : ''
            }).catch(() => {})
        },
        fetchList() {
            const { grade, district, type, name } = this.applied
            getStructuresList({
                page: this.page,
                pageSize: this.pageSize,
                facilityType: this.config.facilityType,
                conditionGrade: grade === 'all' ? undefined : grade,
                structureType: type === 'all' || type === undefined ? undefined : type,
                regionCode: district === 'all' ? undefined : district,
                keyword: name || undefined
            }).then((res) => {
                const data = res.data || {}
                this.rows = (data.list || []).map((item, index) => ({
                    ...mapStructureRow(item),
                    index: (this.page - 1) * this.pageSize + index + 1
                }))
                this.total = data.total || 0
                this.totalPages = Math.max(1, Math.ceil(this.total / this.pageSize))
            }).catch(() => {})
        },
        resetFilters() {
            this.filters = createFilters(this.type, this.regionCode)
            this.applied = { ...this.filters }
            this.page = 1
            this.detailVisible = false
            this.detailRow = null
            this.fetchOverview()
            this.fetchList()
        },
        handleSearch() {
            this.applied = { ...this.filters }
            this.page = 1
            this.fetchOverview()
            this.fetchList()
        },
        handleReset() {
            this.resetFilters()
        },
        handlePageChange(page) {
            this.page = page
            this.fetchList()
        },
        openDetail(row) {
            getStructureDetail(row.id)
                .then((res) => {
                    this.detailRow = mapStructureDetail(res.data || row)
                })
                .catch(() => {
                    this.detailRow = mapStructureDetail(row)
                })
            this.detailVisible = true
        }
    }
}
</script>

<style lang="scss" scoped>
@import './StructureListDialog.scss';
</style>
