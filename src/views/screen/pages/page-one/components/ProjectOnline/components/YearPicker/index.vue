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
export default {
    name: 'YearPicker',
    // 支持 v-model；不传时默认 2026
    props: {
        value: {
            type: String,
            default: '2026'
        }
    },
    computed: {
        currentYear: {
            get() {
                return this.value
            },
            set(val) {
                this.$emit('input', val)
            }
        }
    },
    data() {
        const currentYear = new Date().getFullYear()
        return {
            // 只允许选择今年及以前年份
            pickerOptions: {
                disabledDate(time) {
                    return time.getFullYear() > currentYear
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
