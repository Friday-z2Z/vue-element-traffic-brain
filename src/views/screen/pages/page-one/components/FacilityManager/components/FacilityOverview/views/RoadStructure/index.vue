<template>
    <div class="road-structure">
        <!-- 重点结构物概况 -->
        <section class="road-structure__section road-structure__section--overview">
            <div class="road-structure__head">
                <span class="road-structure__title">
                    <i class="road-structure__diamond" />结构物概况
                </span>
            </div>
            <div class="road-structure__overview-grid">
                <div
                    v-for="item in structureOverview"
                    :key="item.key"
                    class="road-structure__overview-item is-clickable"
                    @click="handleOverviewClick(item.key)"
                >
                    <div class="road-structure__overview-value">
                        {{ displayValue(item.value) }}<em v-if="item.value !== '' && item.value != null">{{ item.unit }}</em>
                    </div>
                    <span class="road-structure__overview-label">{{ item.label }}</span>
                    <span class="road-structure__overview-focus">
                        <img v-if="item.focus !== ''" :src="item.icon" alt=""><template v-if="item.focus !== ''">重点 {{ item.focus }}</template>
                    </span>
                </div>
            </div>
        </section>

        <!-- 技术状况等级分布：桥梁 / 隧道 / 边坡 -->
        <section class="road-structure__section road-structure__section--grade">
            <div class="road-structure__head">
                <span class="road-structure__title">
                    <i class="road-structure__diamond" />技术状况等级分布
                </span>
            </div>

            <div
                v-for="section in structureSections"
                :key="section.key"
                class="road-structure__grade-item"
            >
                <div class="road-structure__grade-head">
                    <span class="road-structure__grade-name">{{ section.title }}</span>
                    <span class="road-structure__grade-total">共 {{ displayValue(section.total) }} {{ section.unit }}</span>
                </div>
                <div class="road-structure__grade-body">
                    <div class="road-structure__chart">
                        <Pie3DChart v-if="section.data.length" :data="section.data" :distance="110" />
                        <div class="road-structure__chart-center">
                            <strong>{{ displayValue(section.total) }}</strong>
                            <span>{{ section.unit }}</span>
                        </div>
                    </div>
                    <ul class="road-structure__legend">
                        <li v-for="item in section.data" :key="item.name" class="road-structure__legend-item">
                            <i class="road-structure__dot" :style="{ backgroundColor: item.color }" />
                            <span class="road-structure__legend-name">{{ item.name }}</span>
                            <span class="road-structure__legend-value">{{ item.value }}</span>
                            <span class="road-structure__legend-percent">{{ item.percent }}%</span>
                        </li>
                    </ul>
                </div>
                <div class="road-structure__grade-foot">
                    <span>{{ section.gradeLabel }}</span>
                    <span class="road-structure__grade-summary">
                        <strong>{{ section.gradeValue }}</strong>
                        <em>{{ section.gradePercent }}</em>
                    </span>
                </div>
            </div>
        </section>

        <StructureListDialog
            :visible.sync="structureListVisible"
            :type="structureType"
            :region-code="regionCode"
        />
    </div>
</template>

<script>
import StructureListDialog from './StructureListDialog'
import Pie3DChart from '../../Pie3DChart'
import { getStructuresOverview } from '@/api/facilityManager/facilityOverview'
import { displayValue } from '../../constants'
import { buildStructureOverview, buildStructureSections } from './structure'

// 接口 GET /v1/link/structures/overview?domain=road
export default {
    name: 'RoadStructure',
    components: { Pie3DChart, StructureListDialog },
    props: {
        category: {
            type: String,
            default: 'road'
        },
        regionCode: {
            type: String,
            default: ''
        }
    },
    data() {
        return {
            // 初始骨架：卡片/文案保留，数值置空，接口无数据时模块不消失
            structureOverview: buildStructureOverview({}),
            structureSections: buildStructureSections({}),
            requestVersion: 0,
            structureListVisible: false,
            structureType: 'tunnel'
        }
    },
    watch: {
        regionCode() {
            this.fetchOverview()
        }
    },
    created() {
        this.fetchOverview()
    },
    methods: {
        displayValue,
        fetchOverview() {
            const version = ++this.requestVersion
            const params = { domain: 'road', regionCode: this.regionCode || undefined }
            const focusTypes = ['bridge', 'tunnel', 'slope']
            Promise.all([
                getStructuresOverview(params),
                ...focusTypes.map(type => getStructuresOverview({
                    ...params,
                    facilityType: type
                }).then(res => res.data || {}).catch(() => null))
            ]).then(([res, ...details]) => {
                if (version !== this.requestVersion) return
                const dist = ((res.data || {}).distribution) || {}
                const focusMap = focusTypes.reduce((acc, type, index) => {
                    const overview = details[index] && details[index].overview
                    acc[type] = overview && overview.keyStructureCount
                    return acc
                }, {})
                const detailMap = focusTypes.reduce((acc, type, index) => {
                    acc[type] = details[index]
                    return acc
                }, {})
                this.structureOverview = buildStructureOverview(dist, focusMap)
                this.structureSections = buildStructureSections(dist, detailMap)
            }).catch(() => {})
        },
        handleOverviewClick(key) {
            this.structureType = key
            this.structureListVisible = true
        }
    }
}
</script>
<style lang="scss" scoped>
@import './index.scss';
</style>
