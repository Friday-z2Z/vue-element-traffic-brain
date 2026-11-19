<template>
    <ScreenFilterBar>
        <el-select v-model="city" size="mini" popper-class="screen-select-dropdown" class="driving-school-select">
            <el-option v-for="item in cityOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
        <el-select v-model="year" size="mini" popper-class="screen-select-dropdown" class="driving-school-select">
            <el-option v-for="item in yearOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
    </ScreenFilterBar>
</template>

<script>
import { ScreenFilterBar } from '@/views/screen/components'

export default {
    name: 'DrivingSchoolSelects',
    components: { ScreenFilterBar },
    data() {
        return {
            city: 'all',
            year: '2026',
            cityOptions: [
                { label: '全市', value: 'all' },
                { label: '海曙', value: 'haishu' },
                { label: '鄞州', value: 'yinzhou' },
                { label: '江北', value: 'jiangbei' }
            ],
            yearOptions: [
                { label: '2026年', value: '2026' },
                { label: '2025年', value: '2025' }
            ]
        }
    }
}
</script>

<style lang="scss" scoped>
.driving-school-select {
    width: 84px;
}
</style>
