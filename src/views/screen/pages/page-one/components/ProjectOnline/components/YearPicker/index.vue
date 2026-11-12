<template>
    <el-date-picker
        v-model="year"
        type="year"
        value-format="yyyy"
        format="yyyy年"
        placeholder="选择年份"
        :clearable="false"
        :editable="false"
        popper-class="screen-date-popper"
        class="year-picker"
    />
</template>

<script>
export default {
    name: 'YearPicker',
    data() {
        return {
            year: '2026'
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
