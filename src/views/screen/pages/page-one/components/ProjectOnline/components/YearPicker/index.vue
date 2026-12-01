<template>
    <ScreenDatePicker
        v-model="currentYear"
        type="year"
        :clearable="false"
        :editable="false"
        :picker-options="pickerOptions"
        popper-class="screen-date-popper"
        class="year-picker"
    />
</template>

<script>
import { ScreenDatePicker } from '@/views/screen/components'
import { filterState, YEARS } from '../../filterStore'
import { getCurrentYear } from '@/views/screen/utils/date'

const DEFAULT_YEAR = getCurrentYear()

export default {
    name: 'YearPicker',
    components: { ScreenDatePicker },
    // 支持 v-model；同时与全局筛选状态联动（年份切换同步所有面板）
    props: {
        value: {
            type: String,
            default: DEFAULT_YEAR
        }
    },
    computed: {
        currentYear: {
            get() {
                return filterState.year
            },
            set(val) {
                filterState.year = val
                this.$emit('input', val)
            }
        }
    },
    data() {
        // 仅允许选择数据集中实际存在的年份
        const allowed = (YEARS || []).map(Number)
        return {
            pickerOptions: {
                disabledDate(time) {
                    return !allowed.includes(time.getFullYear())
                }
            }
        }
    }
}
</script>

<style lang="scss" scoped>
.year-picker {
    --screen-date-width: 96px;
}
</style>
