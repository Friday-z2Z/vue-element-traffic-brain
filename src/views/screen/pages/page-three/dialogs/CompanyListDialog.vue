<template>
    <div>
        <ScreenDialog :visible.sync="currentVisible" :title="title" :width="1080">
            <div class="rx-dialog">
                <div class="rx-dialog__bar">
                    <label class="rx-dialog__label">
                        所在区县
                        <el-select v-model="district" size="mini" clearable placeholder="全部" class="rx-dialog__select" popper-class="screen-select-dropdown">
                            <el-option v-for="item in districts" :key="item" :label="item" :value="item" />
                        </el-select>
                    </label>
                    <label class="rx-dialog__label">
                        {{ type === 'driving' ? '资质等级' : '维修类别' }}
                        <el-select v-model="level" size="mini" clearable placeholder="全部" class="rx-dialog__select" popper-class="screen-select-dropdown">
                            <el-option v-for="item in levels" :key="item" :label="item" :value="item" />
                        </el-select>
                    </label>
                    <label class="rx-dialog__label">
                        关键字
                        <el-input v-model="keyword" size="mini" clearable placeholder="企业名称" class="rx-dialog__input" @keyup.enter.native="page = 1" />
                    </label>
                    <el-button size="mini" type="primary" @click="page = 1">查询</el-button>
                    <el-button size="mini" @click="reset">重置</el-button>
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
                        <tr v-for="(row, index) in pageRows" :key="row.name">
                            <td>{{ (page - 1) * pageSize + index + 1 }}</td>
                            <td class="is-name">{{ row.name }}</td>
                            <td>{{ row.district }}</td>
                            <td>{{ type === 'driving' ? row.level : row.scope }}</td>
                            <td>{{ type === 'driving' ? row.cars : row.level }}</td>
                            <td>{{ type === 'driving' ? row.status : row.platform }}</td>
                            <td v-if="type === 'repair'">营业</td>
                            <td>
                                <span class="rx-dialog__link" @click.stop="locateRow(row)">定位</span>
                                <span class="rx-dialog__link" @click="openDetail(row)">详情</span>
                            </td>
                        </tr>
                        <tr v-if="!pageRows.length">
                            <td :colspan="type === 'driving' ? 7 : 8">暂无符合条件的记录</td>
                        </tr>
                    </tbody>
                </table>
                <div class="rx-dialog__pager">
                    <span>共 {{ filtered.length }} 条 · {{ page }}/{{ pageCount }} 页</span>
                    <button type="button" class="rx-dialog__page" :disabled="page <= 1" @click="page -= 1">上一页</button>
                    <button
                        v-for="item in pageItems"
                        :key="item"
                        type="button"
                        :class="['rx-dialog__page', { 'is-on': item === page }]"
                        @click="page = item"
                    >{{ item }}</button>
                    <button type="button" class="rx-dialog__page" :disabled="page >= pageCount" @click="page += 1">下一页</button>
                </div>
            </div>
        </ScreenDialog>
        <DrivingDetailDialog :visible.sync="drivingVisible" :company="active" @field="openField" @locate="locateField" />
        <RepairDetailDialog :visible.sync="repairVisible" :company="active" />
        <FieldDetailDialog :visible.sync="fieldVisible" :field="activeField" />
    </div>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import { companyDistricts } from './companyData'
import { getCurrentYear } from '@/views/screen/utils/date'
import { loadDrivingSchool, loadRepairEnterprises } from '../travel/query'
import DrivingDetailDialog from './DrivingDetailDialog'
import RepairDetailDialog from './RepairDetailDialog'
import FieldDetailDialog from './FieldDetailDialog'
import { locateOnMap } from '../mapLocate'

export default {
    name: 'CompanyListDialog',
    components: { ScreenDialog, DrivingDetailDialog, RepairDetailDialog, FieldDetailDialog },
    props: {
        visible: { type: Boolean, default: false },
        type: { type: String, default: 'driving' }
    },
    data() {
        return {
            districts: companyDistricts,
            district: '',
            level: '',
            keyword: '',
            page: 1,
            pageSize: 8,
            apiRows: [],
            active: null,
            activeField: null,
            drivingVisible: false,
            repairVisible: false,
            fieldVisible: false
        }
    },
    computed: {
        currentVisible: {
            get() { return this.visible },
            set(value) { this.$emit('update:visible', value) }
        },
        title() {
            return this.type === 'repair' ? '机动车维修企业列表' : '驾培企业列表'
        },
        levels() {
            return ['一级', '二级', '三级']
        },
        head() {
            return this.type === 'repair'
                ? ['企业名称', '所在区县', '经营范围', '备案类型', '平台入驻', '营业状态']
                : ['企业名称', '所在区县', '资质等级', '教练车(辆)', '经营状态']
        },
        source() {
            return this.apiRows
        },
        filtered() {
            const keyword = this.keyword.trim()
            return this.source.filter(item => {
                if (this.district && item.district !== this.district) return false
                if (this.level && item.level !== this.level) return false
                if (keyword && item.name.indexOf(keyword) < 0) return false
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
        pageItems() {
            const start = Math.max(1, Math.min(this.page - 2, this.pageCount - 4))
            return Array.from({ length: Math.min(5, this.pageCount) }, (_, index) => start + index).filter(item => item <= this.pageCount)
        }
    },
    watch: {
        visible(value) {
            if (value) {
                this.reset()
                this.loadRows()
            }
        },
        type() {
            this.reset()
            if (this.visible) this.loadRows()
        },
        filtered() {
            if (this.page > this.pageCount) this.page = this.pageCount
        }
    },
    methods: {
        async loadRows() {
            const year = getCurrentYear()
            if (this.type === 'repair') {
                const data = await loadRepairEnterprises(year).catch(() => null)
                this.apiRows = data ? data.companies : []
                return
            }
            const data = await loadDrivingSchool(year).catch(() => null)
            this.apiRows = data ? data.companies.map(item => ({
                ...item,
                cars: item.cars == null ? '—' : item.cars
            })) : []
        },
        reset() {
            this.district = ''
            this.level = ''
            this.keyword = ''
            this.page = 1
        },
        openDetail(row) {
            this.active = row
            this.place(row, this.type === 'repair' ? '#5561A3' : '#2C87FF', true)
            if (this.type === 'repair') this.repairVisible = true
            else this.drivingVisible = true
        },
        locateRow(row) {
            this.place(row, this.type === 'repair' ? '#5561A3' : '#2C87FF', false)
        },
        openField(field) {
            this.activeField = field
            this.fieldVisible = true
            this.place(field, '#22D3A0', true)
        },
        locateField(field) {
            this.place(field, '#22D3A0', false)
        },
        place(item, color, quiet) {
            locateOnMap({
                code: item.code || `${this.type}-${item.name}`,
                name: item.name,
                lng: item.lng,
                lat: item.lat,
                color,
                tooltip: `<b>${item.name}</b><br/>${item.district || item.address || ''}`,
                quiet
            })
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
