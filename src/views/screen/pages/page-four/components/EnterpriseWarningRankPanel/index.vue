<template>
    <div class="enterprise-warning-rank">
        <el-scrollbar class="enterprise-warning-rank__scroll" wrap-class="scrollbar-wrapper">
            <div v-if="rows.length" class="enterprise-warning-rank__list">
                <div v-for="(item, index) in rows" :key="item.name" class="enterprise-warning-rank__row">
                    <span :class="['enterprise-warning-rank__rank', `is-top${index + 1}`]">
                        <span class="enterprise-warning-rank__rank-text">{{ String(index + 1).padStart(2, '0') }}</span>
                    </span>

                    <div class="enterprise-warning-rank__main">
                        <div class="enterprise-warning-rank__name" :title="item.name">{{ item.name }}</div>
                        <div class="enterprise-warning-rank__meta">
                            <span class="enterprise-warning-rank__district">{{ item.district }}</span>
                            <span class="enterprise-warning-rank__dot">·</span>
                            <span class="enterprise-warning-rank__qual">资质 {{ item.qual }}</span>
                            <span class="enterprise-warning-rank__dot">·</span>
                            <span class="enterprise-warning-rank__red">红码 {{ item.red }}</span>
                            <span class="enterprise-warning-rank__dot">·</span>
                            <span class="enterprise-warning-rank__penalty">处罚 {{ item.punish }}</span>
                        </div>
                    </div>

                    <strong class="enterprise-warning-rank__count">{{ item.count }}</strong>
                </div>
            </div>
            <div v-else class="enterprise-warning-rank__empty">该区县暂无预警企业</div>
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
    props: {
        district: {
            type: String,
            default: ''
        },
        // 接口数据：null 表示接口不可用，退回演示数据
        apiRows: {
            type: Array,
            default: null
        }
    },
    computed: {
        rows() {
            const source = this.apiRows !== null ? this.apiRows : enterpriseWarningRows
            if (!this.district) return source
            const key = this.district.replace(/[区市县]$/, '')
            return source.filter(item => String(item.district || '').replace(/[区市县]$/, '') === key)
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
