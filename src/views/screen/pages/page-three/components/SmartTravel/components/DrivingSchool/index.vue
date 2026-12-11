<template>
    <ScreenModule title="驾培企业分析" gap="5px">
        <template #extra>
            <DrivingSchoolSelects />
        </template>
        <div class="driving-school__body">
            <div class="driving-school__summary">
                <div class="driving-school__total is-clickable" @click="$emit('open-list')">
                    <span class="driving-school__label">{{ total.label }}</span>
                    <div class="driving-school__total-value">
                        {{ total.value }}<em>{{ total.unit }}</em>
                    </div>
                </div>

                <div class="driving-school__levels">
                    <div class="driving-school__bar">
                        <i
                            v-for="item in levels"
                            :key="item.key"
                            :style="{ flex: item.value, backgroundColor: item.color }"
                        />
                    </div>
                    <ul class="driving-school__legend">
                        <li v-for="item in levels" :key="item.key">
                            <span class="driving-school__legend-label">
                                <i class="driving-school__dot" :style="{ backgroundColor: item.color }" />
                                {{ item.label }}
                            </span>
                            <em>{{ item.value }}<small>家</small></em>
                        </li>
                    </ul>
                </div>
            </div>

            <div class="driving-school__subhead">
                <span class="driving-school__chart-label">
                    <i class="el-icon-data-analysis" />图表展示
                </span>
                <span class="driving-school__chart-tab">指标统计</span>
            </div>

            <div class="driving-school__grid">
                <div v-for="item in indicators" :key="item.key" class="driving-school__item">
                    <span class="driving-school__icon" :style="{ backgroundImage: `url('${item.icon}')` }" />
                    <div class="driving-school__info">
                        <span class="driving-school__label">{{ item.label }}</span>
                        <div class="driving-school__value">
                            {{ item.value }}<em>{{ item.unit }}</em>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </ScreenModule>
</template>

<script>
import { ScreenModule } from '@/views/screen/components'
import DrivingSchoolSelects from './HeaderSelects'
import coachIcon from '@/assets/page-three/icon-coach.png'
import carIcon from '@/assets/page-three/icon-coach-car.png'
import siteIcon from '@/assets/page-three/icon-coach-site.png'
import studentIcon from '@/assets/page-three/icon-student.png'
import { getCurrentYear } from '@/views/screen/utils/date'
import { loadDrivingSchool } from '../../../../travel/query'

const indicatorMeta = [
    { key: 'coach', label: '教练员总数', unit: '人', icon: coachIcon },
    { key: 'car', label: '备案教练车', unit: '辆', icon: carIcon },
    { key: 'site', label: '教练场地数', unit: '块', icon: siteIcon },
    { key: 'student', label: '学员总数', unit: '人', icon: studentIcon }
]

export default {
    name: 'DrivingSchool',
    components: { ScreenModule, DrivingSchoolSelects },
    data() {
        return {
            total: { label: '驾培企业总数', value: '-', unit: '家' },
            levels: [],
            indicators: indicatorMeta.map(item => ({ ...item, value: '-' }))
        }
    },
    created() {
        this.load()
    },
    methods: {
        async load() {
            const data = await loadDrivingSchool(getCurrentYear()).catch(() => null)
            if (!data) return
            this.total = { ...this.total, value: data.total }
            this.levels = data.levels
            this.indicators = indicatorMeta.map(item => ({
                ...item,
                value: data.indicators[item.key]
            }))
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
