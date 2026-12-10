<template>
    <el-date-picker
        :value="currentValue"
        :type="type"
        :value-format="currentValueFormat"
        :format="currentDisplayFormat"
        :clearable="clearable"
        :editable="editable"
        :picker-options="mergedPickerOptions"
        :placeholder="placeholder"
        :popper-class="popperClass"
        :class="['screen-date-picker', className]"
        :style="{ '--screen-date-width': currentWidth }"
        size="mini"
        @input="$emit('input', $event)"
        @change="$emit('change', $event)"
    />
</template>

<script>
import { getCurrentMonth, getCurrentYear } from '@/views/screen/utils/date'

const FORMATS = {
    year: { valueFormat: 'yyyy', placeholder: '选择年份' },
    month: { valueFormat: 'yyyy-MM', placeholder: '选择月份' }
}

export default {
    name: 'ScreenDatePicker',
    props: {
        value: { type: [String, Number, Date], default: undefined },
        type: { type: String, default: 'month', validator: value => ['year', 'month'].includes(value) },
        valueFormat: { type: String, default: '' },
        // 输入框显示格式（如 yyyy年M月）；不传时按 type 使用默认格式
        format: { type: String, default: '' },
        placeholder: { type: String, default: '' },
        clearable: { type: Boolean, default: false },
        editable: { type: Boolean, default: true },
        pickerOptions: { type: Object, default: undefined },
        popperClass: { type: String, default: 'screen-select-dropdown' },
        className: { type: String, default: '' }
    },
    computed: {
        currentValue() {
            if (this.value !== undefined && this.value !== null && this.value !== '') return this.value
            return this.type === 'year' ? getCurrentYear() : getCurrentMonth()
        },
        currentWidth() {
            return this.type === 'year' ? '80px' : '112px'
        },
        preset() {
            return FORMATS[this.type] || FORMATS.month
        },
        currentValueFormat() {
            return this.valueFormat || this.preset.valueFormat
        },
        currentDisplayFormat() {
            if (this.format) return this.format
            return this.type === 'year' ? 'yyyy' : 'yyyy-MM'
        },
        // 大屏统一口径：今天之后的月份/年份不可选，同时保留调用方自定义的禁用规则
        mergedPickerOptions() {
            const custom = this.pickerOptions || {}
            const customDisabled = custom.disabledDate
            return {
                ...custom,
                disabledDate(date) {
                    const isFuture = date && date.getTime() > Date.now()
                    const isCustomDisabled = typeof customDisabled === 'function' && customDisabled(date)
                    return Boolean(isFuture || isCustomDisabled)
                }
            }
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
