<template>
    <ScreenFilterBar>
        <el-select
            v-model="city"
            size="mini"
            popper-class="screen-select-dropdown"
            class="driving-school-select"
            @change="emitChange"
        >
            <el-option v-for="item in cityOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
        <ScreenDatePicker
            v-model="year"
            type="year"
            :clearable="false"
            :editable="false"
            class="driving-school-select"
            @change="emitChange"
        />
    </ScreenFilterBar>
</template>

<script>
import { ScreenFilterBar, ScreenDatePicker } from '@/views/screen/components'
import { getCurrentYear } from '@/views/screen/utils/date'

export default {
    name: 'DrivingSchoolSelects',
    components: { ScreenFilterBar, ScreenDatePicker },
    data() {
        return {
            city: 'all',
            year: getCurrentYear(),
            cityOptions: [
                { label: '全市', value: 'all' },
                { label: '海曙', value: 'haishu' },
                { label: '鄞州', value: 'yinzhou' },
                { label: '江北', value: 'jiangbei' }
            ]
        }
    },
    methods: {
        // 向父级同步城市/年份，年份驱动汇总卡片与图表面板
        emitChange() {
            this.$emit('change', { city: this.city, year: this.year })
        }
    }
}
</script>

<style lang="scss" scoped>
.driving-school-select {
    --screen-date-width: 84px;
    width: 84px;
}

// 84px 宽度放不下“日历图标 + 年份”，隐藏前缀图标并压缩内边距，保证“2026”完整显示
// （用 .screen-date-picker 限定，只作用于年度选择器，不影响旁边的全市下拉）
.driving-school-select.screen-date-picker ::v-deep .el-input__prefix {
    display: none;
}

.driving-school-select.screen-date-picker ::v-deep .el-input__inner {
    padding: 0 20px 0 8px;
}
</style>
