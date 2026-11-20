<template>
    <div class="bus-arrival">
        <ScreenFilterBar class="bus-arrival__filters">
            <el-select v-model="route" size="small" class="bus-arrival__select">
                <el-option
                    v-for="option in options"
                    :key="option.value"
                    :label="option.label"
                    :value="option.value"
                />
            </el-select>
            <el-input
                v-model="keyword"
                size="small"
                class="bus-arrival__input"
                placeholder="输入公交线路（如15路）"
                clearable
            />
            <el-button type="primary" size="small" class="bus-arrival__search">查询</el-button>
        </ScreenFilterBar>

        <div class="bus-arrival__info">
            <span class="bus-arrival__direction" style="font-weight: 500"><strong>{{ info.route }}</strong> {{ info.direction }}</span>
            <span class="bus-arrival__count">共 {{ info.count }} 辆在途</span>
        </div>

        <div class="bus-arrival__table">
            <div class="bus-arrival__row bus-arrival__row--head">
                <span>车牌</span>
                <span>行驶方向</span>
                <span>当前位置</span>
                <span>时速</span>
                <span>下一站</span>
                <span>距离</span>
            </div>
            <div v-for="row in rows" :key="row.key" class="bus-arrival__row">
                <span class="bus-arrival__plate">{{ row.plate }}</span>
                <span class="bus-arrival__direction" style="font-weight: 500">{{ row.direction }}</span>
                <span>{{ row.current }}</span>
                <span>{{ row.speed }}</span>
                <span class="bus-arrival__next">{{ row.next }}</span>
                <span class="bus-arrival__distance">{{ row.distance }}</span>
            </div>
        </div>
    </div>
</template>

<script>
import { ScreenFilterBar } from '@/views/screen/components'
import { routeOptions, arrivalInfo, arrivalRows } from './data'

export default {
    name: 'BusArrival',
    components: { ScreenFilterBar },
    data() {
        return {
            options: routeOptions,
            info: arrivalInfo,
            rows: arrivalRows,
            route: '',
            keyword: ''
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
