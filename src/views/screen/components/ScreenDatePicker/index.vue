<template>
    <el-date-picker
        :value="value"
        :type="type"
        :format="currentFormat"
        :value-format="currentValueFormat"
        :clearable="clearable"
        :editable="editable"
        :picker-options="pickerOptions"
        :placeholder="placeholder"
        :popper-class="popperClass"
        :class="['screen-date-picker', className]"
        size="mini"
        @input="$emit('input', $event)"
        @change="$emit('change', $event)"
    />
</template>

<script>
const FORMATS = {
    year: { format: 'yyyy年', valueFormat: 'yyyy', placeholder: '选择年份' },
    month: { format: 'yyyy年M月', valueFormat: 'yyyy-MM', placeholder: '选择月份' }
}

export default {
    name: 'ScreenDatePicker',
    props: {
        value: { type: [String, Number, Date], default: undefined },
        type: { type: String, default: 'month', validator: value => ['year', 'month'].includes(value) },
        format: { type: String, default: '' },
        valueFormat: { type: String, default: '' },
        placeholder: { type: String, default: '' },
        clearable: { type: Boolean, default: false },
        editable: { type: Boolean, default: true },
        pickerOptions: { type: Object, default: undefined },
        popperClass: { type: String, default: 'screen-select-dropdown' },
        className: { type: String, default: '' }
    },
    computed: {
        preset() {
            return FORMATS[this.type] || FORMATS.month
        },
        currentFormat() {
            return this.format || this.preset.format
        },
        currentValueFormat() {
            return this.valueFormat || this.preset.valueFormat
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
