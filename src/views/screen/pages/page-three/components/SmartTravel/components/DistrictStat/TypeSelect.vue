<template>
    <el-select v-model="statType" popper-class="screen-select-dropdown" class="district-type-select" placeholder="全部类型">
        <el-option
            v-for="item in options"
            :key="item.value"
            :label="item.label"
            :value="item.value"
        />
    </el-select>
</template>

<script>
import { filterState, statTypeOptions } from '../../filterStore'

export default {
    name: 'DistrictTypeSelect',
    data() {
        return { options: statTypeOptions }
    },
    computed: {
        statType: {
            get() {
                return filterState.statType
            },
            set(val) {
                filterState.statType = val
            }
        }
    }
}
</script>

<style lang="scss" scoped>
.district-type-select {
    width: 110px;
}
</style>
