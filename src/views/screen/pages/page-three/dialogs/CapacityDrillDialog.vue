<template>
    <div>
        <ScreenDialog :visible.sync="currentVisible" :title="dialogTitle" :subtitle="contextText" :width="1080">
            <div class="rx-dialog">
                <div class="rx-dialog__bar">
                    <label class="rx-dialog__label">
                        类型
                        <el-select v-model="dimension" size="mini" class="rx-dialog__select" popper-class="screen-select-dropdown" @change="onDimensionChange">
                            <el-option v-for="item in dimensions" :key="item.value" :label="item.label" :value="item.value" />
                        </el-select>
                    </label>
                    <label class="rx-dialog__label">
                        业态
                        <el-select v-model="mode" size="mini" class="rx-dialog__select is-mode" popper-class="screen-select-dropdown" @change="onModeChange">
                            <el-option label="全部业态" value="all" />
                            <el-option v-for="item in modes" :key="item.key" :label="item.name" :value="item.key" />
                        </el-select>
                    </label>
                    <label class="rx-dialog__label">
                        证书
                        <el-select v-model="cert" size="mini" clearable placeholder="全部证照" class="rx-dialog__select is-wide" popper-class="screen-select-dropdown" @change="page = 1">
                            <el-option v-for="item in certs" :key="item" :label="item" :value="item" />
                        </el-select>
                    </label>
                    <label class="rx-dialog__label">
                        企业
                        <el-input v-model="keyword" size="mini" clearable placeholder="企业名称" class="rx-dialog__input" />
                    </label>
                    <label class="rx-dialog__label">
                        状态
                        <el-select v-model="status" size="mini" clearable placeholder="全部" class="rx-dialog__select" popper-class="screen-select-dropdown" @change="onStatusChange">
                            <el-option label="正常" value="正常" />
                            <el-option label="逾期" value="逾期" />
                            <el-option label="新增" value="新增" />
                        </el-select>
                    </label>
                    <el-button size="mini" type="primary" @click="page = 1">查询</el-button>
                    <el-button size="mini" @click="resetFilters">重置</el-button>
                </div>
                <table class="rx-dialog__table">
                    <thead>
                        <tr>
                            <th>序号</th>
                            <th v-for="item in head" :key="item">{{ item }}</th>
                            <th>操作</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="(row, index) in pageRows" :key="row.name + index" class="rx-dialog__row" @click="openDetail(row)">
                            <td>{{ (page - 1) * pageSize + index + 1 }}</td>
                            <td v-for="(cell, cellIndex) in cells(row)" :key="cellIndex" :class="{ 'is-name': cellIndex === 0 }">{{ cell }}</td>
                            <td><span class="rx-dialog__link">详情</span></td>
                        </tr>
                        <tr v-if="!pageRows.length">
                            <td :colspan="head.length + 2">暂无符合条件的记录</td>
                        </tr>
                    </tbody>
                </table>
                <div class="rx-dialog__pager">
                    <span>共 {{ filtered.length }} 条 · {{ page }}/{{ pageCount }} 页</span>
                    <button type="button" class="rx-dialog__page" :disabled="page <= 1" @click="page -= 1">上一页</button>
                    <button type="button" class="rx-dialog__page" :disabled="page >= pageCount" @click="page += 1">下一页</button>
                </div>
            </div>
        </ScreenDialog>
        <ScreenDialog :visible.sync="detailVisible" :title="detailTitle" :width="640">
            <table v-if="active" class="rx-dialog__table rx-dialog__kv">
                <tbody>
                    <tr v-for="item in detailRows" :key="item[0]">
                        <td>{{ item[0] }}</td>
                        <td>{{ item[1] }}</td>
                    </tr>
                </tbody>
            </table>
        </ScreenDialog>
    </div>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import {
    certChoices,
    drillCells,
    drillDetail,
    drillDimensions,
    drillHead,
    drillModes,
    kindLabel,
    modeKeyByName
} from './capacityDrill'
import { loadCapacityDrillRows } from '../travel/query'

export default {
    name: 'CapacityDrillDialog',
    components: { ScreenDialog },
    props: {
        visible: { type: Boolean, default: false },
        query: { type: Object, default: () => ({}) }
    },
    data() {
        return {
            dimensions: drillDimensions,
            modes: drillModes,
            dimension: 'staff',
            mode: 'all',
            cert: '',
            keyword: '',
            status: '',
            page: 1,
            pageSize: 8,
            detailVisible: false,
            active: null,
            preset: {},
            // 区县下钻时明细未按区县入库的回退提示
            scopeNote: '',
            rows: [],
            loadToken: 0,
            applyQueued: false
        }
    },
    computed: {
        currentVisible: {
            get() { return this.visible },
            set(value) { this.$emit('update:visible', value) }
        },
        certs() {
            return certChoices(this.dimension, this.mode)
        },
        dialogTitle() {
            const current = this.dimensions.find(item => item.value === this.dimension)
            const label = current ? current.label : '从业人员'
            return `运力明细-${label}`
        },
        contextText() {
            const parts = []
            if (this.preset.month) parts.push(this.monthLabel(this.preset.month))
            if (this.preset.district) parts.push(this.preset.district)
            if (this.preset.kind) parts.push(kindLabel(this.preset.kind))
            const selectedMode = this.modes.find(item => item.key === this.mode)
            if (selectedMode && !this.preset.kind) parts.push(selectedMode.name)
            if (this.scopeNote) parts.push(this.scopeNote)
            const scope = parts.length ? parts.join(' · ') : '当前数源'
            return `统计口径：${scope} · 数据随上方数源与筛选条件联动`
        },
        head() {
            return drillHead(this.dimension)
        },
        sourceRows() {
            return this.rows
        },
        filtered() {
            const keyword = this.keyword.trim()
            return this.sourceRows.filter(row => {
                if (this.cert && row.cert !== this.cert) return false
                if (keyword && row.company.indexOf(keyword) < 0 && row.name.indexOf(keyword) < 0) return false
                return true
            })
        },
        pageCount() {
            return Math.max(1, Math.ceil(this.filtered.length / this.pageSize))
        },
        pageRows() {
            const start = (this.page - 1) * this.pageSize
            return this.filtered.slice(start, start + this.pageSize)
        },
        detailTitle() {
            return this.active ? `${this.head[0]} · 详情` : '明细详情'
        },
        detailRows() {
            return this.active ? drillDetail(this.dimension, this.active) : []
        }
    },
    watch: {
        visible(value) {
            if (value) this.scheduleApply()
        },
        query: {
            deep: true,
            handler() {
                if (this.visible) this.scheduleApply()
            }
        },
        filtered() {
            if (this.page > this.pageCount) this.page = this.pageCount
        }
    },
    methods: {
        monthLabel(value) {
            const raw = String(value || '')
            const full = raw.match(/(\d{4})-(\d{1,2})/)
            if (full) return `${full[1]}年${Number(full[2])}月`
            const only = raw.match(/\d{1,2}/)
            return only ? `${Number(only[0])}月` : raw
        },
        scheduleApply() {
            if (this.applyQueued) return
            this.applyQueued = true
            this.$nextTick(() => {
                this.applyQueued = false
                if (this.visible) this.applyQuery()
            })
        },
        applyQuery() {
            const query = this.query || {}
            this.preset = {
                month: query.month || 0,
                kind: query.kind || '',
                district: query.district || '',
                modeName: query.modeName || ''
            }
            this.dimension = query.dimension || 'staff'
            this.mode = modeKeyByName(query.modeName) || 'all'
            this.cert = ''
            this.keyword = ''
            this.status = query.kind === 'lq' ? '逾期' : (query.kind === 'xz' ? '新增' : (query.kind === 'za' ? '正常' : ''))
            this.page = 1
            this.detailVisible = false
            this.loadRows()
        },
        async loadRows() {
            const token = ++this.loadToken
            this.scopeNote = ''
            const query = {
                dimension: this.dimension,
                modeKey: this.mode,
                district: this.preset.district,
                status: this.status,
                year: this.query && this.query.year,
                month: this.preset.month
            }
            let rows = await loadCapacityDrillRows(query)
            // 从业人员/备案车辆/线路明细目前只落了市级归属（宁波市），
            // 区县下钻会命中 0 条：回退全市明细并在口径文案里注明。
            if (!rows.length && this.preset.district && this.dimension !== 'company') {
                const fallback = await loadCapacityDrillRows({ ...query, district: '' })
                if (token !== this.loadToken) return
                if (fallback.length) {
                    const label = (this.dimensions.find(item => item.value === this.dimension) || {}).label || ''
                    this.scopeNote = `${this.preset.district}的${label}明细暂未按区县入库，已回退全市`
                    rows = fallback
                }
            }
            if (token !== this.loadToken) return
            this.rows = rows
        },
        onDimensionChange() {
            this.page = 1
            this.loadRows()
        },
        onModeChange() {
            this.cert = ''
            this.page = 1
            this.loadRows()
        },
        onStatusChange() {
            this.page = 1
            this.loadRows()
        },
        resetFilters() {
            this.keyword = ''
            this.cert = ''
            this.status = ''
            this.mode = 'all'
            this.page = 1
            this.loadRows()
        },
        cells(row) {
            return drillCells(this.dimension, row)
        },
        openDetail(row) {
            this.active = row
            this.detailVisible = true
        }
    }
}
</script>

<style lang="scss" scoped>
@import './table.scss';

.rx-dialog__select.is-wide {
    width: 168px;
}

.rx-dialog__select.is-mode {
    width: 180px;
}

::v-deep .el-input__inner {
    height: 28px;
    line-height: 28px;
}
</style>
