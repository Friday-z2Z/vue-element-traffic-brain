<template>
    <ScreenFilterBar>
        <el-select v-model="city" size="mini" popper-class="screen-select-dropdown" class="driving-school-select">
            <el-option v-for="item in cityOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
        <ScreenDatePicker v-model="year" type="year" :clearable="false" :editable="false" class="driving-school-select" />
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
    }
}
</script>

<style lang="scss" scoped>
.driving-school-select {
    --screen-date-width: 84px;
    width: 84px;
}
</style>
