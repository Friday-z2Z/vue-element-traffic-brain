<template>
    <ScreenDialog :visible.sync="currentVisible" :title="dialogTitle" :width="980">
        <div class="coach-list">
            <div class="coach-list__filters">
                <label class="coach-list__label">
                    类型
                    <el-select v-model="filters.mode" size="mini" class="coach-list__select" popper-class="screen-select-dropdown">
                        <el-option v-for="item in typeOptions" :key="item.value" :label="item.label" :value="item.value" />
                    </el-select>
                </label>
                <label class="coach-list__label">
                    状态
                    <el-select v-model="filters.status" size="mini" class="coach-list__select" popper-class="screen-select-dropdown">
                        <el-option label="全部" value="" />
                        <el-option v-for="item in statuses" :key="item" :label="item" :value="item" />
                    </el-select>
                </label>
                <label class="coach-list__label">
                    安全码
                    <el-select v-model="filters.safetyCode" size="mini" class="coach-list__select" popper-class="screen-select-dropdown">
                        <el-option label="全部" value="" />
                        <el-option v-for="item in safetyCodes" :key="item" :label="item" :value="item" />
                    </el-select>
                </label>
                <label class="coach-list__label coach-list__label--keyword">
                    关键字
                    <el-input v-model="filters.keyword" size="mini" clearable :placeholder="keywordPlaceholder" class="coach-list__input" @keyup.enter.native="handleSearch" />
                </label>
                <el-button size="mini" type="primary" class="coach-list__btn" @click="handleSearch">查询</el-button>
                <el-button size="mini" class="coach-list__btn" @click="handleReset">重置</el-button>
            </div>

            <table v-if="isLine" class="coach-list__table">
                <thead>
                    <tr>
                        <th>序号</th>
                        <th>线路名称</th>
                        <th>起讫点</th>
                        <th>权证类型</th>
                        <th>日发班次</th>
                        <th>所属企业</th>
                        <th>状态</th>
                        <th>操作</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="row in pagedRows" :key="`line-${row.id || row.index}`" class="coach-list__row" @click="openDetail(row)">
                        <td>{{ row.index }}</td>
                        <td class="is-name">{{ row.lineName }}</td>
                        <td>{{ row.od }}</td>
                        <td>{{ row.certType }}</td>
                        <td>{{ row.dailyTrips }}</td>
                        <td>{{ row.enterprise }}</td>
                        <td>{{ row.status }}</td>
                        <td><span class="coach-list__detail">详情</span></td>
                    </tr>
                    <tr v-if="!pagedRows.length">
                        <td colspan="8" class="coach-list__empty">暂无符合条件的记录</td>
                    </tr>
                </tbody>
            </table>

            <table v-else class="coach-list__table">
                <thead>
                    <tr>
                        <th>序号</th>
                        <th>{{ nameColumnLabel }}</th>
                        <th>经营许可证号</th>
                        <th>经营范围</th>
                        <th>所在区县</th>
                        <th>许可有效期至</th>
                        <th>状态</th>
                        <th>安全码</th>
                        <th>操作</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="row in pagedRows" :key="`${dimension}-${row.id || row.index}`" class="coach-list__row" @click="openDetail(row)">
                        <td>{{ row.index }}</td>
                        <td class="is-name">{{ row.name }}</td>
                        <td>{{ row.licenseNo }}</td>
                        <td>{{ row.scope }}</td>
                        <td>{{ row.district }}</td>
                        <td>{{ row.validUntil }}</td>
                        <td>{{ row.status }}</td>
                        <td>{{ safetyLabel(row.safetyCode) }}</td>
                        <td><span class="coach-list__detail">详情</span></td>
                    </tr>
                    <tr v-if="!pagedRows.length">
                        <td colspan="9" class="coach-list__empty">暂无符合条件的记录</td>
                    </tr>
                </tbody>
            </table>

            <div class="coach-list__pager">
                <span>共 {{ filtered.length }} 条 · {{ page }}/{{ pageCount }} 页</span>
                <button type="button" class="coach-list__page" :disabled="page <= 1" @click="page -= 1">上一页</button>
                <button type="button" class="coach-list__page" :disabled="page >= pageCount" @click="page += 1">下一页</button>
            </div>
        </div>
    </ScreenDialog>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import { coachSubjectRows } from '../travel/topic'

const DIMENSION_TITLE = {
    staff: '从业人员',
    practitioner: '从业人员',
    vehicle: '备案车辆',
    vehicles: '备案车辆',
    company: '营运公司',
    enterprise: '营运公司',
    line: '线路数',
    route: '线路数'
}
const MODE_NAME = { all: '', scheduled: '班车', charter: '包车' }
const CODE_LABEL = { blue: '蓝码', green: '绿码', yellow: '黄码', orange: '橙码', red: '红码' }
const pick = (data, fields, fallback = '-') => {
    for (let index = 0; index < fields.length; index++) {
        const value = data && data[fields[index]]
        if (value !== undefined && value !== null && value !== '') return String(value)
    }
    return fallback
}

export default {
    name: 'CoachListDialog',
    components: { ScreenDialog },
    props: {
        visible: { type: Boolean, default: false },
        dimension: { type: String, default: 'company' },
        mode: { type: String, default: 'all' },
        modeName: { type: String, default: '' }
    },
    data() {
        return {
            statuses: ['正常', '预警', '注销'],
            safetyCodes: ['蓝码', '绿码', '黄码', '橙码', '红码'],
            filters: { mode: 'all', status: '', safetyCode: '', keyword: '' },
            applied: { mode: 'all', status: '', safetyCode: '', keyword: '' },
            page: 1,
            pageSize: 6
        }
    },
    computed: {
        currentVisible: {
            get() { return this.visible },
            set(value) { this.$emit('update:visible', value) }
        },
        dialogTitle() {
            const mode = this.applied.mode === 'all' ? this.modeName : MODE_NAME[this.applied.mode]
            return `${DIMENSION_TITLE[this.dimension] || '明细'} · 两客${mode} 列表`
        },
        isLine() {
            return this.dimension === 'line' || this.dimension === 'route'
        },
        typeOptions() {
            return this.isLine
                ? [{ label: '全部类型', value: 'all' }, { label: '班线客运', value: 'scheduled' }, { label: '旅游包车', value: 'charter' }]
                : [{ label: '全部业态', value: 'all' }, { label: '班车客运', value: 'scheduled' }, { label: '包车客运', value: 'charter' }]
        },
        nameColumnLabel() {
            return this.dimension === 'company' || this.dimension === 'enterprise' ? '业户名称' : '名称'
        },
        keywordPlaceholder() {
            return this.dimension === 'staff' || this.dimension === 'practitioner'
                ? '姓名/企业名'
                : '姓名/车牌/企业名'
        },
        mappedRows() {
            return coachSubjectRows(this.dimension, this.applied.mode).map(row => {
                const enterprise = pick(row, ['enterpriseName', 'companyName'])
                return {
                    ...row,
                    enterprise,
                    lineName: row.name,
                    od: `${pick(row, ['origin', 'startPlace'])} ~ ${pick(row, ['destination', 'endPlace'])}`,
                    certType: pick(row, ['licenseType', 'certificateType', 'lineTypeLabel', 'lineType']),
                    dailyTrips: pick(row, ['dailyTrips', 'dailyFrequency'])
                }
            })
        },
        filtered() {
            const keyword = (this.applied.keyword || '').trim()
            return this.mappedRows.filter(row => {
                const matchesStatus = !this.applied.status || row.status === this.applied.status
                const matchesCode = !this.applied.safetyCode || this.safetyLabel(row.safetyCode) === this.applied.safetyCode
                const matchesKeyword = !keyword || [row.name, row.licenseNo, row.enterprise, row.driverName]
                    .some(value => String(value || '').indexOf(keyword) >= 0)
                return matchesStatus && matchesCode && matchesKeyword
            }).map((row, index) => ({ ...row, index: index + 1 }))
        },
        pageCount() {
            return Math.max(1, Math.ceil(this.filtered.length / this.pageSize))
        },
        pagedRows() {
            const start = (this.page - 1) * this.pageSize
            return this.filtered.slice(start, start + this.pageSize)
        }
    },
    watch: {
        visible(value) {
            if (value) {
                this.filters = { mode: this.mode, status: '', safetyCode: '', keyword: '' }
                this.applied = { ...this.filters }
                this.page = 1
            }
        }
    },
    methods: {
        safetyLabel(code) {
            return CODE_LABEL[code] || code || '-'
        },
        handleSearch() {
            this.applied = { ...this.filters }
            this.page = 1
        },
        handleReset() {
            this.filters = { mode: this.mode, status: '', safetyCode: '', keyword: '' }
            this.applied = { ...this.filters }
            this.page = 1
        },
        openDetail(row) {
            this.$emit('detail', row)
        }
    }
}
</script>

<style lang="scss" scoped>
.coach-list {
    color: #243352;
    font-size: 13px;
}

.coach-list__filters {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 4px 0 14px;
}

.coach-list__label {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
}

.coach-list__label--keyword {
    flex: 1 1 auto;
}

.coach-list__select,
.coach-list__input {
    width: 130px;
}

.coach-list__input {
    width: 100%;
}

.coach-list__btn {
    flex: 0 0 auto;
}

.coach-list__table {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
}

.coach-list__table th,
.coach-list__table td {
    height: 34px;
    padding: 0 8px;
    text-align: center;
    border: 1px solid #dce9f8;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.coach-list__table th {
    background: #eaf3ff;
    color: #34547d;
    font-weight: 600;
}

.coach-list__row {
    cursor: pointer;

    &:nth-child(even) {
        background: #f6faff;
    }

    &:hover {
        background: #eaf3ff;
    }
}

.coach-list__table td.is-name {
    color: #2d87ff;
    font-weight: 600;
}

.coach-list__detail {
    color: #2d87ff;
}

.coach-list__empty {
    color: #91a3bd;
}

.coach-list__pager {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 10px;
    padding-top: 12px;
    color: #6b7c99;
}

.coach-list__page {
    border: 1px solid #cfe0f5;
    background: #fff;
    color: #2d87ff;
    border-radius: 3px;
    padding: 3px 10px;

    &:disabled {
        color: #b9c7da;
        cursor: default;
    }
}
</style>
