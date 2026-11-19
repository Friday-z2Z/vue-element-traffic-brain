<template>
    <div class="driving-school">
        <div class="driving-school__head">
            <span class="driving-school__title">
                <i class="driving-school__diamond" />驾培企业分析
            </span>
            <DrivingSchoolSelects />
        </div>

        <div class="driving-school__body">
            <div class="driving-school__summary">
                <div class="driving-school__total">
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
    </div>
</template>

<script>
import DrivingSchoolSelects from './HeaderSelects'
import { schoolTotal, schoolLevels, indicators } from './data'

export default {
    name: 'DrivingSchool',
    components: { DrivingSchoolSelects },
    data() {
        return {
            total: schoolTotal,
            levels: schoolLevels,
            indicators
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
