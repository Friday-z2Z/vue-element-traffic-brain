<template>
    <ScreenDialog :visible.sync="currentVisible" :title="title" :subtitle="subtitle" :width="1080">
        <div class="rx-dialog">
            <div class="rx-dialog__bar">
                <label class="rx-dialog__label">
                    预警类型
                    <el-select v-model="type" size="mini" clearable placeholder="全部" class="rx-dialog__select" popper-class="screen-select-dropdown">
                        <el-option v-for="item in types" :key="item" :label="item" :value="item" />
                    </el-select>
                </label>
                <label class="rx-dialog__label">
                    状态
                    <el-select v-model="status" size="mini" clearable placeholder="全部" class="rx-dialog__select" popper-class="screen-select-dropdown">
                        <el-option v-for="item in statuses" :key="item" :label="item" :value="item" />
                    </el-select>
                </label>
                <label class="rx-dialog__label">
                    车牌号
                    <el-input v-model="plate" size="mini" clearable placeholder="车牌号" class="rx-dialog__input" />
                </label>
                <el-button size="mini" type="primary" @click="page = 1">查询</el-button>
                <el-button size="mini" @click="resetFilters">重置</el-button>
            </div>
            <table class="rx-dialog__table">
                <thead>
                    <tr>
                        <th>序号</th><th>车牌号</th><th>所属企业</th><th>车辆注册地</th><th>预警类型</th><th>预警时间</th><th>状态</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="(row, index) in pageRows" :key="row.plate + row.time + index">
                        <td>{{ (page - 1) * pageSize + index + 1 }}</td>
                        <td class="is-name">{{ row.plate }}</td>
                        <td>{{ row.company }}</td>
                        <td>{{ row.district }}</td>
                        <td>{{ row.type }}</td>
                        <td>{{ row.time }}</td>
                        <td>
                            <span :class="['rx-dialog__tag', { 'is-warn': row.status !== '已处置' }]">{{ row.status }}</span>
                        </td>
                    </tr>
                    <tr v-if="!pageRows.length"><td colspan="7">暂无符合条件的记录</td></tr>
                </tbody>
            </table>
            <div class="rx-dialog__pager">
                <span>共 {{ filtered.length }} 条 · {{ page }}/{{ pageCount }} 页</span>
                <button type="button" class="rx-dialog__page" :disabled="page <= 1" @click="page -= 1">上一页</button>
                <button type="button" class="rx-dialog__page" :disabled="page >= pageCount" @click="page += 1">下一页</button>
            </div>
        </div>
    </ScreenDialog>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import { warningStatusOptions } from './warningData'

export default {
    name: 'WarningEventDialog',
    components: { ScreenDialog },
    props: {
        visible: { type: Boolean, default: false },
        query: { type: Object, default: () => ({}) },
        records: { type: Array, default: () => [] }
    },
    data() {
        return {
            type: '',
            status: '',
            plate: '',
            page: 1,
            pageSize: 8,
            statuses: warningStatusOptions,
            rows: []
        }
    },
    computed: {
        currentVisible: {
            get() { return this.visible },
            set(value) { this.$emit('update:visible', value) }
        },
        types() {
            const names = []
            ;(this.records || []).forEach(row => {
                if (row.type && names.indexOf(row.type) < 0) names.push(row.type)
            })
            return names
        },
        title() {
            return `${(this.query && this.query.title) || '预警事件'} · 预警事件列表`
        },
        subtitle() {
            return (this.query && this.query.scope) || ''
        },
        filtered() {
            const plate = this.plate.trim().toUpperCase()
            const query = this.query || {}
            return this.rows.filter(item => {
                if (query.overdue && !item.overdue) return false
                if (query.enterpriseId && String(item.enterpriseId) !== String(query.enterpriseId)) return false
                if (!query.enterpriseId && query.company && item.company !== query.company) return false
                if (query.regionCode && String(item.regionCode) !== String(query.regionCode)) return false
                if (!query.regionCode && query.district && item.district !== query.district) return false
                if (this.type && item.type !== this.type) return false
                if (this.status && item.status !== this.status) return false
                if (plate && String(item.plate || '').toUpperCase().indexOf(plate) < 0) return false
                return true
            })
        },
        pageCount() {
            return Math.max(1, Math.ceil(this.filtered.length / this.pageSize))
        },
        pageRows() {
            const start = (this.page - 1) * this.pageSize
            return this.filtered.slice(start, start + this.pageSize)
        }
    },
    watch: {
        visible(value) {
            if (value) this.applyQuery()
        },
        query: {
            deep: true,
            handler() {
                if (this.visible) this.applyQuery()
            }
        }
    },
    methods: {
        applyQuery() {
            const query = this.query || {}
            this.type = query.type || ''
            this.status = query.status || ''
            this.plate = ''
            this.page = 1
            let rows = this.records || []
            if (query.company) rows = rows.filter(item => item.company === query.company)
            if (query.district) rows = rows.filter(item => item.district === query.district)
            this.rows = rows
        },
        resetFilters() {
            const query = this.query || {}
            this.type = query.type || ''
            this.status = query.status || ''
            this.plate = ''
            this.page = 1
        }
    }
}
</script>

<style lang="scss" scoped>
@import './table.scss';

::v-deep .el-input__inner {
    height: 28px;
    line-height: 28px;
}
</style>
