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

            <div v-else class="quality-supervise__empty">该模块建设中</div>
        </div>
    </ScreenPanel>
</template>

<script>
import backIcon from '@/assets/page-one/back.png'
import { ScreenPanel, ScreenSegmenter } from '@/views/screen/components'
import YearPicker from '../YearPicker'
import {
    qualityTabs,
    overview,
    sectionOptions,
    checkinList
} from './quality-supervise'

export default {
    name: 'QualitySupervise',
    components: { ScreenPanel, ScreenSegmenter, YearPicker },
    data() {
        return {
            backIcon,
            tabs: qualityTabs,
            overview,
            sectionOptions,
            list: checkinList,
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
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
