<template>
    <div class="enterprise-warning-rank">
        <el-scrollbar class="enterprise-warning-rank__scroll" wrap-class="scrollbar-wrapper">
            <div class="enterprise-warning-rank__list">
                <div v-for="(item, index) in rows" :key="index" class="enterprise-warning-rank__row">
                    <span :class="['enterprise-warning-rank__rank', `is-top${index + 1}`]">
                        <span class="enterprise-warning-rank__rank-text">{{ String(index + 1).padStart(2, '0') }}</span>
                    </span>

                    <div class="enterprise-warning-rank__main">
                        <div class="enterprise-warning-rank__name">{{ item.name }}</div>
                        <div class="enterprise-warning-rank__meta">
                            <span class="enterprise-warning-rank__district">{{ item.district }}</span>
                            <span class="enterprise-warning-rank__dot">·</span>
                            <span class="enterprise-warning-rank__red">红码{{ item.red }}</span>
                            <span class="enterprise-warning-rank__dot">·</span>
                            <span class="enterprise-warning-rank__penalty">处罚 {{ item.penalty }}</span>
                        </div>
                    </div>

                    <strong class="enterprise-warning-rank__count">{{ item.count }}</strong>
                </div>
            </div>
        </el-scrollbar>

        <div class="enterprise-warning-rank__hint">
            点击地图区县或上方方块切换范围；行可点开企业档案
        </div>
    </div>
</template>

<script>
import { enterpriseWarningRows } from './data'

export default {
    name: 'EnterpriseWarningRankPanel',
    data() {
        return {
            rows: enterpriseWarningRows
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
