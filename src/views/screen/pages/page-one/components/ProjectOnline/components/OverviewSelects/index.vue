<template>
    <div class="overview-selects">
        <el-select v-model="region" popper-class="screen-select-dropdown" class="overview-select" placeholder="所在地">
            <el-option
                v-for="item in regionOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
            />
        </el-select>
    </div>
</template>

<script>
import { filterState } from '../../filterStore'
import { regionOptionsWithAll } from '../../optionStore'

export default {
    name: 'OverviewSelects',
    computed: {
        // 所在地（区县）下拉框：直接读写全局筛选状态，联动所有数据面板
        region: {
            get() {
                return filterState.region
            },
            set(val) {
                filterState.region = val
            }
        },
        regionOptions() {
            return regionOptionsWithAll()
        }
    }
}
</script>

<style lang="scss" scoped>
.overview-selects {
    display: flex;
    gap: 8px;

    .overview-select {
        width: 110px;
    }
}
</style>
