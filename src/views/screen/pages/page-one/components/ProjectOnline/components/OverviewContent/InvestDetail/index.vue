<template>
    <ScreenDialog :visible.sync="innerVisible" :width="900" title="投资进度" :subtitle="subtitle">
        <div class="invest-detail">
            <!-- 筛选：项目阶段 / 项目区域 / 资金计划（本弹窗内独立，不影响其它面板） -->
            <div class="invest-detail__filters">
                <span class="invest-detail__label">项目阶段</span>
                <el-select v-model="stageModel" popper-class="screen-select-dropdown" class="invest-detail__select">
                    <el-option v-for="item in stageOptions" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>

                <span class="invest-detail__label">项目区域</span>
                <el-select v-model="regionModel" popper-class="screen-select-dropdown" class="invest-detail__select">
                    <el-option v-for="item in regionOptions" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>

                <span class="invest-detail__label">资金计划</span>
                <el-select v-model="fundModel" popper-class="screen-select-dropdown" class="invest-detail__select is-fund">
                    <el-option v-for="item in fundOptions" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
            </div>

            <!-- 项目类别投资 -->
            <div class="invest-detail__section">
                <div class="invest-detail__section-title">
                    <i class="invest-detail__diamond" />
                    <span>项目类别投资</span>
                </div>
                <div class="invest-detail__section-note">单位：亿元 · 完成率 = 已完成 / 年度计划</div>
            </div>

            <div class="invest-detail__table invest-detail__table--category">
                <div class="invest-detail__row invest-detail__row--head">
                    <span class="invest-detail__cell invest-detail__cell--name">项目类别</span>
                    <span class="invest-detail__cell">总额</span>
                    <span class="invest-detail__cell">到位资金</span>
                    <span class="invest-detail__cell">已完成</span>
                    <span class="invest-detail__cell">完成率</span>
                    <span class="invest-detail__cell">进度</span>
                </div>

                <div v-for="row in categoryRows" :key="row.key" class="invest-detail__row">
                    <span class="invest-detail__cell invest-detail__cell--name">{{ row.label }}</span>
                    <span class="invest-detail__cell">{{ row.plan }}</span>
                    <span class="invest-detail__cell">{{ row.funds }}</span>
                    <span class="invest-detail__cell">{{ row.done }}</span>
                    <span class="invest-detail__cell invest-detail__rate" :class="row.rate >= 100 ? 'is-good' : 'is-low'">
                        {{ formatRate(row.rate) }}
                    </span>
                    <span class="invest-detail__cell">
                        <span class="invest-detail__bar">
                            <i
                                v-if="row.rate > 0"
                                class="invest-detail__bar-fill"
                                :class="row.rate >= 100 ? 'is-good' : 'is-low'"
                                :style="{ width: Math.min(row.rate, 100) + '%' }"
                            />
                        </span>
                    </span>
                </div>

                <div class="invest-detail__row invest-detail__row--total">
                    <span class="invest-detail__cell invest-detail__cell--name">合计</span>
                    <span class="invest-detail__cell">{{ totalRow.plan }}</span>
                    <span class="invest-detail__cell">{{ totalRow.funds }}</span>
                    <span class="invest-detail__cell">{{ totalRow.done }}</span>
                    <span class="invest-detail__cell invest-detail__rate" :class="totalRow.rate >= 100 ? 'is-good' : 'is-low'">
                        {{ formatRate(totalRow.rate) }}
                    </span>
                    <span class="invest-detail__cell">
                        <span class="invest-detail__bar">
                            <i
                                v-if="totalRow.rate > 0"
                                class="invest-detail__bar-fill"
                                :class="totalRow.rate >= 100 ? 'is-good' : 'is-low'"
                                :style="{ width: Math.min(totalRow.rate, 100) + '%' }"
                            />
                        </span>
                    </span>
                </div>
            </div>

            <!-- 项目投资明细 -->
            <div class="invest-detail__section">
                <div class="invest-detail__section-title">
                    <i class="invest-detail__diamond" />
                    <span>项目投资明细</span>
                </div>
                <div class="invest-detail__section-note">共 {{ detailRows.length }} 条</div>
            </div>

            <div class="invest-detail__table invest-detail__table--list">
                <div class="invest-detail__row invest-detail__row--head">
                    <span class="invest-detail__cell invest-detail__cell--index">序号</span>
                    <span class="invest-detail__cell invest-detail__cell--name">项目名称</span>
                    <span class="invest-detail__cell">计划投资（亿）</span>
                    <span class="invest-detail__cell">到位资金（亿）</span>
                    <span class="invest-detail__cell">已完成（亿）</span>
                    <span class="invest-detail__cell">完成率</span>
                </div>

                <div class="invest-detail__list-body">
                    <div v-for="row in detailRows" :key="row.id" class="invest-detail__row">
                        <span class="invest-detail__cell invest-detail__cell--index">{{ row.id }}</span>
                        <span class="invest-detail__cell invest-detail__cell--name invest-detail__cell--ellipsis" :title="row.name">
                            {{ row.name }}
                        </span>
                        <span class="invest-detail__cell">{{ row.plan }}</span>
                        <span class="invest-detail__cell">{{ row.funds }}</span>
                        <span class="invest-detail__cell">
                            <span class="invest-detail__pill" :class="row.rate >= 50 ? 'is-good' : 'is-low'">{{ row.done }}</span>
                        </span>
                        <span class="invest-detail__cell">{{ formatRate(row.rate) }}</span>
                    </div>
                </div>
            </div>
        </div>

        <template #footer>
            <span>数据口径：{{ globalYear }}年累计实际完成 / 年度计划投资</span>
            <div class="invest-detail__footer-actions">
                <button type="button" class="invest-detail__btn" @click="innerVisible = false">关闭</button>
                <button type="button" class="invest-detail__btn is-primary" @click="handleViewSupervise">查看投资监管</button>
            </div>
        </template>
    </ScreenDialog>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import { regionOptionsWithAll } from '../../../optionStore'
import { filterBy, filterState } from '../../../filterStore'

const CATEGORY_ROWS = [
    { key: 'continued', label: '续建' },
    { key: 'starting', label: '促开工' },
    { key: 'toBuilding', label: '促开工转在建' }
]
const sum = (items, key) => {
    const values = items.map(item => item[key]).filter(value => value !== null && value !== undefined && Number.isFinite(Number(value)))
    return values.length ? values.reduce((total, value) => total + Number(value), 0) : null
}
const yiText = (value, digits = 1) => value === null || value === undefined ? '-' : (Number(value) / 10000).toFixed(digits)
const rateOf = (done, plan) => done === null || plan === null || !Number(plan) ? null : Math.round(done / plan * 100)

export default {
    name: 'InvestDetail',
    components: { ScreenDialog },
    props: {
        visible: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            // 本弹窗自身筛选（与页头全局筛选互不干扰）
            category: 'all',
            region: 'all',
            fund: 'year',
            stageOptions: [
                { label: '全部阶段', value: 'all' },
                { label: '续建', value: 'continued' },
                { label: '促开工', value: 'starting' },
                { label: '促开工转在建', value: 'toBuilding' }
            ],
            fundOptions: [{ label: '本年度', value: 'year' }]
        }
    },
    computed: {
        // 区域下拉选项（与项目其它面板一致：导入后在此引用，供模板使用）
        regionOptions() {
            return regionOptionsWithAll()
        },
        globalYear() {
            return filterState.year
        },
        innerVisible: {
            get() {
                return this.visible
            },
            set(val) {
                this.$emit('update:visible', val)
            }
        },
        stageModel: {
            get() {
                return this.category
            },
            set(val) {
                this.category = val
            }
        },
        regionModel: {
            get() {
                return this.region
            },
            set(val) {
                this.region = val
            }
        },
        fundModel: {
            get() {
                return this.fund
            },
            set(val) {
                this.fund = val
            }
        },
        // 弹窗内筛选后的项目列表（阶段 + 区域）
        list() {
            return filterBy(this.category).filter(p => this.region === 'all' || p.region === this.region)
        },
        categoryRows() {
            return CATEGORY_ROWS.map(({ key, label }) => this.buildRow(
                key,
                label,
                this.list.filter(p => p.category === key)
            ))
        },
        totalRow() {
            return this.buildRow('total', '合计', this.list)
        },
        subtitle() {
            const regionText = this.region === 'all' ? '全市' : this.region
            return `${regionText} · 完成计划 ${this.totalRow.plan} 亿`
        },
        // 按年度计划投资从高到低
        detailRows() {
            return [...this.list]
                .sort((a, b) => (b.yearPlan || 0) - (a.yearPlan || 0))
                .map((p, i) => ({
                    id: i + 1,
                    name: p.name,
                    plan: yiText(p.yearPlan),
                    funds: yiText(p.fundsReceived),
                    done: yiText(p.cumActual),
                    rate: rateOf(p.cumActual, p.yearPlan)
                }))
        }
    },
    methods: {
        buildRow(key, label, items) {
            const plan = sum(items, 'yearPlan')
            const funds = sum(items, 'fundsReceived')
            const done = sum(items, 'cumActual')
            return {
                key,
                label,
                plan: yiText(plan),
                funds: yiText(funds),
                done: yiText(done),
                rate: rateOf(done, plan)
            }
        },
        formatRate(value) {
            return value === null || value === undefined ? '-' : `${value}%`
        },
        handleViewSupervise() {
            this.$emit('view-supervise')
            this.innerVisible = false
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
