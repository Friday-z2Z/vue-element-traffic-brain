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
                        <div class="structure-list__stat-value">{{ stat.value }}<i>{{ stat.unit }}</i></div>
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
                :rows="pagedRows"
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
                    >{{ row.name }}</span>
                    <span
                        v-else-if="column.key === 'grade'"
                        :class="['structure-list__grade', `is-${row.gradeTone}`]"
                    >{{ row.grade }}</span>
                    <span
                        v-else-if="column.key === 'focus'"
                        :class="['structure-list__focus', row.focus === '重点' ? 'is-key' : 'is-none']"
                    >{{ row.focus }}</span>
                    <button
                        v-else-if="column.key === 'action'"
                        type="button"
                        class="structure-list__detail"
                        @click="openDetail(row)"
                    >详情</button>
                    <span v-else class="structure-list__text" :title="row[column.key]">{{ row[column.key] }}</span>
                </template>
            </ScreenTable>

            <div class="structure-list__pager">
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
                :width="620"
                :title="config.detailTitle"
                :subtitle="detailRow ? detailRow.code : ''"
                :close-on-esc="false"
            >
                <dl v-if="detailRow" class="structure-list__detail-panel">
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
import { structureConfigs, tableTotal, tablePageSize, tableTotalPages } from './structureList'

const getConfig = type => structureConfigs[type] || structureConfigs.tunnel

const createFilters = type => {
    const filters = { name: '' }
    getConfig(type).filterGroups.forEach(group => {
        filters[group.key] = 'all'
    })
    return filters
}

export default {
    name: 'StructureListDialog',
    components: { ScreenDialog, ScreenFilterBar, ScreenTable, Pagination },
    props: {
        visible: {
            type: Boolean,
            default: false
        },
        // tunnel / slope / bridge
        type: {
            type: String,
            default: 'tunnel'
        }
    },
    data() {
        return {
            filters: createFilters(this.type),
            applied: createFilters(this.type),
            page: 1,
            pageSize: tablePageSize,
            total: tableTotal,
            totalPages: tableTotalPages,
            detailVisible: false,
            detailRow: null
        }
    },
    computed: {
        config() {
            return getConfig(this.type)
        },
        stats() {
            return this.config.stats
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
        },
        matchedRows() {
            return this.config.rows.filter(row => {
                const matched = this.config.filterGroups.every(group => {
                    const value = this.applied[group.key]
                    return value === 'all' || row[group.key] === value
                })
                if (!matched) return false
                if (!this.applied.name) return true
                const keyword = this.applied.name.toLowerCase()
                return row.name.toLowerCase().includes(keyword) || row.code.toLowerCase().includes(keyword)
            })
        },
        pagedRows() {
            const base = this.matchedRows.length ? this.matchedRows : this.config.rows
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
            this.resetFilters()
        },
        type() {
            if (!this.visible) return
            this.resetFilters()
        }
    },
    methods: {
        resetFilters() {
            this.filters = createFilters(this.type)
            this.applied = createFilters(this.type)
            this.page = 1
            this.detailVisible = false
        },
        handleSearch() {
            this.applied = { ...this.filters }
            this.page = 1
        },
        handleReset() {
            this.resetFilters()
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
@import './StructureListDialog.scss';
</style>
