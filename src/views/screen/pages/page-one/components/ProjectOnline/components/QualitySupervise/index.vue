<template>
    <ScreenPanel :fill="true" :body-padding="0">
        <div class="quality-supervise">
            <!-- 顶部页签 + 返回 -->
            <div class="quality-supervise__header">
                <ScreenSegmenter
                    :value="activeTab"
                    :options="tabs"
                    block
                    class="quality-supervise__tabs"
                    @change="handleTabChange"
                />
                <button
                    type="button"
                    class="quality-supervise__back"
                    :style="{ backgroundImage: `url(${backIcon})` }"
                    aria-label="返回"
                    @click="$emit('back')"
                />
            </div>

            <div v-if="activeTab === 'checkin'" class="quality-supervise__body">
                <!-- 标题 + 年度 -->
                <div class="quality-supervise__section">
                    <div class="quality-supervise__section-title">
                        <i class="quality-supervise__diamond" />
                        <span>人员打卡总览</span>
                    </div>
                    <YearPicker v-model="year" />
                </div>

                <!-- 蓝色汇总卡 -->
                <div class="quality-supervise__summary">
                    <div class="quality-supervise__summary-main">
                        <div class="quality-supervise__summary-total">
                            <span class="quality-supervise__summary-label">本月打卡</span>
                            <span class="quality-supervise__summary-value">{{ overview.total }}<em>次</em></span>
                        </div>
                        <div class="quality-supervise__summary-side">
                            <div class="quality-supervise__summary-item">
                                <span class="quality-supervise__summary-item-label">覆盖项目</span>
                                <span class="quality-supervise__summary-item-value">{{ overview.projectCount }}<em>个</em></span>
                            </div>
                            <div class="quality-supervise__summary-item">
                                <span class="quality-supervise__summary-item-label">打卡人员</span>
                                <span class="quality-supervise__summary-item-value">{{ overview.personCount }}<em>人</em></span>
                            </div>
                        </div>
                    </div>
                    <div class="quality-supervise__bar">
                        <span class="quality-supervise__bar-inner" :style="{ flexGrow: overview.insideCount }" />
                        <span class="quality-supervise__bar-outer" :style="{ flexGrow: overview.outsideCount }" />
                    </div>
                    <div class="quality-supervise__legend">
                        <span class="quality-supervise__legend-item">
                            <i class="quality-supervise__dot is-inner" />范围内 {{ overview.insideCount }} 人
                        </span>
                        <span class="quality-supervise__legend-item">
                            <i class="quality-supervise__dot is-outer" />范围外 {{ overview.outsideCount }} 人
                        </span>
                    </div>
                </div>

                <!-- 筛选 -->
                <div class="quality-supervise__filters">
                    <el-select v-model="section" popper-class="screen-select-dropdown" class="quality-supervise__select">
                        <el-option v-for="item in sectionOptions" :key="item" :label="item" :value="item" />
                    </el-select>
                    <el-input
                        v-model="keyword"
                        class="quality-supervise__search"
                        placeholder="请输入项目名称进行搜索"
                        prefix-icon="el-icon-search"
                        clearable
                    />
                    <button type="button" class="quality-supervise__btn" @click="handleReset">重置</button>
                    <button type="button" class="quality-supervise__btn is-primary" @click="handleQuery">查询</button>
                </div>

                <!-- 人员打卡列表 -->
                <div class="quality-supervise__list">
                    <div v-for="item in filteredList" :key="item.id" class="quality-supervise__card">
                        <span
                            class="quality-supervise__avatar"
                            :class="{ 'is-outer': item.scope === '范围外' }"
                        >{{ item.avatar }}</span>
                        <div class="quality-supervise__card-main">
                            <div class="quality-supervise__card-head">
                                <span class="quality-supervise__name">{{ item.name }}</span>
                                <span class="quality-supervise__badges">
                                    <span class="quality-supervise__badge is-normal">{{ item.status }}</span>
                                    <span
                                        class="quality-supervise__badge"
                                        :class="item.scope === '范围外' ? 'is-outer' : 'is-inner'"
                                    >{{ item.scope }}</span>
                                </span>
                            </div>
                            <div class="quality-supervise__project" :title="item.project">{{ item.project }}</div>
                            <div class="quality-supervise__meta">
                                打卡时间: {{ item.time }} · 来源: <span class="quality-supervise__source">{{ item.source }}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div v-else-if="activeTab === 'test'" class="quality-supervise__body">
                <!-- 试验检测直报 -->
                <div class="quality-supervise__section">
                    <div class="quality-supervise__section-title">
                        <i class="quality-supervise__diamond" />
                        <span>试验检测直报</span>
                    </div>
                    <span class="quality-supervise__section-note">截止2026年11月</span>
                </div>

                <div class="quality-supervise__report">
                    <div v-for="item in testSummary" :key="item.key" class="quality-supervise__report-item">
                        <span class="quality-supervise__report-label">{{ item.label }}</span>
                        <span class="quality-supervise__report-value">{{ item.value }}<em>条</em></span>
                    </div>
                </div>

                <!-- 检测类别分布 -->
                <div class="quality-supervise__card-block">
                    <div class="quality-supervise__card-head">
                        <span class="quality-supervise__card-title">
                            <i class="quality-supervise__diamond is-sm" />检测类别分布
                        </span>
                        <span class="quality-supervise__card-note is-chip">按直报记录</span>
                    </div>
                    <div class="quality-supervise__dist">
                        <div v-for="item in testCategories" :key="item.key" class="quality-supervise__dist-item">
                            <span class="quality-supervise__dist-value">{{ item.value }}</span>
                            <span class="quality-supervise__dist-label">{{ item.label }}</span>
                            <img class="quality-supervise__dist-bg" :src="testBg" alt="" />
                            <span class="quality-supervise__dist-tag">{{ item.tag }}</span>
                        </div>
                    </div>
                </div>

                <!-- 不合格数据清单 -->
                <div class="quality-supervise__section">
                    <div class="quality-supervise__section-title">
                        <i class="quality-supervise__diamond" />
                        <span>不合格数据清单</span>
                    </div>
                    <span class="quality-supervise__section-note">整改处理状态</span>
                </div>

                <div class="quality-supervise__list">
                    <div v-for="item in testRecords" :key="item.id" class="quality-supervise__record">
                        <div class="quality-supervise__record-head">
                            <span class="quality-supervise__record-title" :title="item.project">{{ item.project }}</span>
                            <span
                                class="quality-supervise__record-status"
                                :class="item.status === '已闭合' ? 'is-done' : 'is-pending'"
                            >{{ item.status }}</span>
                        </div>
                        <div class="quality-supervise__record-meta">
                            <b>{{ item.method }}</b> · {{ item.parts.join(' · ') }}
                        </div>
                        <div class="quality-supervise__record-foot">检测日期：{{ item.date }} · {{ item.report }}</div>
                    </div>
                </div>
            </div>

            <div v-else-if="activeTab === 'order'" class="quality-supervise__body">
                <!-- 工单汇总 -->
                <div class="quality-supervise__report">
                    <div v-for="item in orderSummary" :key="item.key" class="quality-supervise__report-item">
                        <span class="quality-supervise__report-label">{{ item.label }}</span>
                        <span class="quality-supervise__report-value">{{ item.value }}<em>单</em></span>
                    </div>
                </div>

                <!-- 线索类型分布 -->
                <div class="quality-supervise__card-block">
                    <div class="quality-supervise__card-head">
                        <span class="quality-supervise__card-title">
                            <i class="quality-supervise__diamond is-sm" />线索类型分布
                        </span>
                        <span class="quality-supervise__card-note is-chip">本年度累计</span>
                    </div>
                    <div class="quality-supervise__clues">
                        <div v-for="item in clueTypes" :key="item.key" class="quality-supervise__clue">
                            <span class="quality-supervise__clue-value">{{ item.value }}<em>单</em></span>
                            <span class="quality-supervise__clue-label">{{ item.label }}</span>
                        </div>
                    </div>
                </div>

                <!-- 工单列表 -->
                <div class="quality-supervise__list">
                    <div v-for="item in qualityOrders" :key="item.id" class="quality-supervise__order">
                        <div class="quality-supervise__order-head">
                            <span class="quality-supervise__order-code">{{ item.code }}</span>
                            <span
                                class="quality-supervise__order-status"
                                :class="item.status === '已整改' ? 'is-done' : 'is-pending'"
                            >
                                <i v-if="item.status === '已整改'" />{{ item.status }}
                            </span>
                        </div>
                        <div class="quality-supervise__order-title" :title="item.project">{{ item.project }}</div>
                        <div class="quality-supervise__order-meta">
                            线索类型: {{ item.type }}　发起: {{ item.date }}　处置单位: {{ item.unit }}
                        </div>
                    </div>
                </div>
            </div>

            <div v-else-if="activeTab === 'warning'" class="quality-supervise__body">
                <!-- 预警汇总 -->
                <div class="quality-supervise__report">
                    <div v-for="item in warningSummary" :key="item.key" class="quality-supervise__report-item">
                        <span class="quality-supervise__report-label">{{ item.label }}</span>
                        <span class="quality-supervise__report-value">{{ item.value }}<em>单</em></span>
                    </div>
                </div>

                <!-- 预警类型分布 -->
                <div class="quality-supervise__card-block">
                    <div class="quality-supervise__card-head">
                        <span class="quality-supervise__card-title">
                            <i class="quality-supervise__diamond is-sm" />预警类型分布
                        </span>
                        <span class="quality-supervise__card-note">近三个月</span>
                    </div>
                    <div class="quality-supervise__warn-types">
                        <div v-for="item in warningTypes" :key="item.key" class="quality-supervise__warn-type">
                            <div class="quality-supervise__warn-ring" :style="ringStyle(item)">
                                <span class="quality-supervise__warn-ring-inner">{{ item.value }}<em>条</em></span>
                            </div>
                            <span class="quality-supervise__warn-type-label">{{ item.label }}</span>
                        </div>
                    </div>
                </div>

                <!-- 预警列表 -->
                <div class="quality-supervise__list">
                    <div v-for="item in warningList" :key="item.id" class="quality-supervise__warn-card">
                        <div class="quality-supervise__warn-head">
                            <span class="quality-supervise__warn-name">
                                <i class="quality-supervise__warn-dot" />{{ item.name }}（{{ item.role }}）
                            </span>
                            <span class="quality-supervise__warn-tag">{{ item.type }}</span>
                        </div>
                        <div class="quality-supervise__warn-project" :title="item.project">{{ item.project }}</div>
                        <div class="quality-supervise__warn-meta">
                            <span class="quality-supervise__warn-meta-main" :title="`主管单位: ${item.unit} · ${item.month}`">
                                主管单位: {{ item.unit }} · {{ item.month }}
                            </span>
                            <span class="quality-supervise__warn-meta-date">预警时间: {{ item.date }}</span>
                        </div>
                    </div>
                </div>
            </div>

            <Empty v-else auto image-size="0px" description="该模块建设中" />
        </div>
    </ScreenPanel>
</template>

<script>
import backIcon from '@/assets/page-one/back.png'
import testBg from '@/assets/page-one/bg-quality-category.png'
import { ScreenPanel, ScreenSegmenter } from '@/views/screen/components'
import Empty from '@/components/Empty'
import YearPicker from '../YearPicker'
import {
    qualityTabs,
    overview,
    sectionOptions,
    checkinList,
    testSummary,
    testCategories,
    testRecords,
    orderSummary,
    clueTypes,
    qualityOrders,
    warningSummary,
    warningTypes,
    warningList
} from './quality-supervise'

export default {
    name: 'QualitySupervise',
    components: { ScreenPanel, ScreenSegmenter, Empty, YearPicker },
    data() {
        return {
            backIcon,
            testBg,
            tabs: qualityTabs,
            overview,
            sectionOptions,
            list: checkinList,
            testSummary,
            testCategories,
            testRecords,
            orderSummary,
            clueTypes,
            qualityOrders,
            warningSummary,
            warningTypes,
            warningList,
            activeTab: 'checkin',
            year: '2026',
            section: sectionOptions[0],
            keyword: '',
            // 点击「查询」后才生效的筛选条件
            appliedSection: sectionOptions[0],
            appliedKeyword: ''
        }
    },
    computed: {
        filteredList() {
            const kw = this.appliedKeyword.trim()
            return this.list.filter(item => {
                const matchSection =
                    this.appliedSection === sectionOptions[0] ||
                    item.project.includes(this.appliedSection)
                const matchKeyword = !kw || item.project.includes(kw) || item.name.includes(kw)
                return matchSection && matchKeyword
            })
        }
    },
    methods: {
        handleTabChange(payload) {
            if (payload && payload.value) this.activeTab = payload.value
        },
        handleQuery() {
            this.appliedSection = this.section
            this.appliedKeyword = this.keyword
        },
        handleReset() {
            this.section = sectionOptions[0]
            this.keyword = ''
            this.appliedSection = sectionOptions[0]
            this.appliedKeyword = ''
        },
        // 预警类型环图：按占比绘制圆弧，剩余部分为浅蓝底环
        ringStyle(item) {
            const percent = Math.max(0, Math.min(100, item.percent))
            const deg = percent * 3.6
            return {
                background: `conic-gradient(${item.color} 0deg, ${item.color} ${deg}deg, #e9f2fd ${deg}deg 360deg)`
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
