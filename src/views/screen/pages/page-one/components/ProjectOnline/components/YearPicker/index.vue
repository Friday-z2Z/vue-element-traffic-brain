<template>
    <el-date-picker
        v-model="currentYear"
        type="year"
        value-format="yyyy"
        format="yyyy年"
        placeholder="选择年份"
        :clearable="false"
        :editable="false"
        :picker-options="pickerOptions"
        popper-class="screen-date-popper"
        class="year-picker"
    />
</template>

<script>
import { filterState, YEARS } from '../../filterStore'

export default {
    name: 'YearPicker',
    // 支持 v-model；同时与全局筛选状态联动（年份切换同步所有面板）
    props: {
        value: {
            type: String,
            default: '2026'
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
        // 仅允许选择数据集中实际存在的年份（当前数据仅 2026 年，
        // 后续补充多年份数据后，YEARS 扩展即可自动放开）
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
// 用变量控制宽度，避免与 element-ui 的 220px 默认宽度比选择器优先级
.year-picker {
    --screen-date-width: 96px;
}
</style>
