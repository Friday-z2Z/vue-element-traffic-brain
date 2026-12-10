<template>
    <ScreenDialog :visible.sync="currentVisible" :title="title" :width="980">
        <div class="rx-dialog">
            <div class="rx-dialog__bar">
                <label class="rx-dialog__label">
                    关键字
                    <el-input v-model="keyword" size="mini" clearable placeholder="名称或编号" class="rx-dialog__input" />
                </label>
                <el-button size="mini" type="primary" @click="page = 1">查询</el-button>
            </div>
            <table class="rx-dialog__table">
                <thead>
                    <tr>
                        <th>序号</th>
                        <th v-for="item in head" :key="item">{{ item }}</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="(row, index) in pageRows" :key="index">
                        <td>{{ (page - 1) * pageSize + index + 1 }}</td>
                        <td v-for="(cell, cellIndex) in row" :key="cellIndex" :class="{ 'is-name': cellIndex === 0 }">{{ cell }}</td>
                    </tr>
                    <tr v-if="!pageRows.length"><td :colspan="head.length + 1">暂无符合条件的记录</td></tr>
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
import { subjectHead } from './subjectData'
import { loadCapacitySubjectRows } from '../travel/query'

const DIM_TITLE = { staff: '从业人员', vehicle: '备案车辆', company: '营运公司', line: '线路' }

export default {
    name: 'SubjectListDialog',
    components: { ScreenDialog },
    props: {
        visible: { type: Boolean, default: false },
        dimension: { type: String, default: 'staff' },
        modeName: { type: String, default: '' },
        year: { type: [String, Number], default: '' },
        records: { type: Array, default: null }
    },
    data() {
        return { keyword: '', page: 1, pageSize: 8, rows: [], loadToken: 0 }
    },
    computed: {
        currentVisible: {
            get() { return this.visible },
            set(value) { this.$emit('update:visible', value) }
        },
        title() {
            return `${DIM_TITLE[this.dimension] || '运力'} · ${this.modeName || '全部'} 列表`
        },
        head() {
            return subjectHead(this.dimension)
        },
        filtered() {
            const keyword = this.keyword.trim()
            return this.rows.filter(row => !keyword || row.join('').indexOf(keyword) >= 0)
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
            if (value) {
                this.keyword = ''
                this.page = 1
                this.scheduleLoad()
            }
        },
        dimension() {
            if (this.visible) this.scheduleLoad()
        },
        modeName() {
            if (this.visible) this.scheduleLoad()
        }
    },
    methods: {
        scheduleLoad() {
            if (this.loadQueued) return
            this.loadQueued = true
            this.$nextTick(() => {
                this.loadQueued = false
                if (this.visible) this.loadRows()
            })
        },
        async loadRows() {
            const token = ++this.loadToken
            const rows = await loadCapacitySubjectRows({
                dimension: this.dimension,
                modeName: this.modeName,
                year: this.year
            })
            if (token !== this.loadToken) return
            this.rows = rows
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
