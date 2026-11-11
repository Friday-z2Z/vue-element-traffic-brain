<template>
    <div class="overview-selects">
        <el-select v-model="city" popper-class="screen-select-dropdown" class="overview-select">
            <el-option
                v-for="item in cities"
                :key="item"
                :label="item"
                :value="item"
            />
        </el-select>
        <el-select v-model="stage" popper-class="screen-select-dropdown" class="overview-select">
            <el-option
                v-for="item in stages"
                :key="item"
                :label="item"
                :value="item"
            />
        </el-select>
    </div>
</template>

<script>
const cities = ['宁波', '杭州', '温州', '绍兴', '嘉兴', '台州']
const stages = ['全部', '在建', '完工']

export default {
    name: 'OverviewSelects',
    data() {
        return {
            cities,
            stages,
            city: cities[0],
            stage: stages[0]
        }
    }
}
</script>

<style lang="scss" scoped>
.overview-selects {
    display: flex;
    gap: 8px;

    .overview-select {
        width: 88px;
    }
}
</style>
