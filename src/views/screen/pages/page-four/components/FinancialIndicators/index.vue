<template>
    <div class="financial-indicators">
        <div
            v-for="item in indicators"
            :key="item.label"
            class="financial-indicators__item"
            title="点击查看区县分布"
            @click="$emit('drill', item)"
        >
            <div class="financial-indicators__icon">
                <img :src="item.icon" alt="">
            </div>
            <div class="financial-indicators__body">
                <div class="financial-indicators__label">{{ item.label }}</div>
                <div class="financial-indicators__value">{{ item.value }}<span>{{ item.unit }}</span></div>
            </div>
        </div>
    </div>
</template>

<script>
import outputIcon from '@/assets/page-four/finance-output.png'
import assetsIcon from '@/assets/page-four/finance-assets.png'
import incomeIcon from '@/assets/page-four/finance-income.png'
import addedIcon from '@/assets/page-four/finance-added.png'
import profitIcon from '@/assets/page-four/finance-profit.png'
import taxIcon from '@/assets/page-four/finance-tax.png'

const defaultIndicators = [
    { label: '总产出', value: '96,800', unit: '万元', icon: outputIcon },
    { label: '资产总计', value: '312,400', unit: '万元', icon: assetsIcon },
    { label: '营业收入', value: '86,420', unit: '万元', icon: incomeIcon },
    { label: '增加值', value: '32,600', unit: '万元', icon: addedIcon },
    { label: '营业利润', value: '8,930', unit: '万元', icon: profitIcon },
    { label: '实缴税金', value: '3,808', unit: '万元', icon: taxIcon }
]

export default {
    name: 'FinancialIndicators',
    props: {
        indicators: {
            type: Array,
            default: () => defaultIndicators
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
