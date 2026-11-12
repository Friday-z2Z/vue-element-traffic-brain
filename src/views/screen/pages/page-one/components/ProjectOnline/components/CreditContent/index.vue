<template>
    <div class="credit-content">
        <div class="credit-content__stats">
            <div v-for="item in stats" :key="item.key" class="credit-content__stat">
                <span class="credit-content__stat-label">{{ item.label }}</span>
                <span :class="['credit-content__stat-value', `is-${item.theme}`]">
                    {{ item.value }}<em>{{ item.unit }}</em>
                </span>
            </div>
        </div>

        <div class="credit-content__levels">
            <div class="credit-content__levels-head">
                <span class="credit-content__levels-title">
                    <i class="credit-content__levels-dot" />企业信用等级
                </span>
                <span class="credit-content__levels-total">合计 {{ levelTotal }} 家</span>
            </div>
            <div class="credit-content__levels-list">
                <div v-for="item in levels" :key="item.key" :class="['credit-content__level', `is-${item.theme}`]">
                    <div class="credit-content__level-head">
                        <span class="credit-content__level-code">{{ item.code }}</span>
                        <span class="credit-content__level-name">{{ item.name }}</span>
                    </div>
                    <div class="credit-content__level-value">{{ item.value }}<em>{{ item.unit }}</em></div>
                </div>
            </div>
        </div>

        <div class="credit-content__remark">{{ remark }}</div>

        <div class="credit-content__deductions">
            <div v-for="item in deductions" :key="item.key" class="credit-content__deduction">
                <span class="credit-content__deduction-label">{{ item.label }}</span>
                <span :class="['credit-content__deduction-value', `is-${item.theme}`]">{{ item.value }}</span>{{ item.unit }}
            </div>
        </div>
    </div>
</template>

<script>
import { stats, levels, levelTotal, remark, deductions } from './credit'

export default {
    name: 'CreditContent',
    data() {
        return {
            stats,
            levels,
            levelTotal,
            remark,
            deductions
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
