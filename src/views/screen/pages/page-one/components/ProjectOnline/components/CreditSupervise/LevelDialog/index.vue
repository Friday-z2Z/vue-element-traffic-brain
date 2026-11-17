<template>
    <div class="credit-level-dialog">
        <ScreenDialog
            :visible.sync="innerVisible"
            :width="920"
            title="企业信用等级认定"
            subtitle="2025 年 · 宁波市 · 公路水运建设市场从业单位"
        >
            <!-- 档位筛选 -->
            <div class="credit-level-dialog__filters">
                <div class="credit-level-dialog__chips">
                    <button
                        v-for="item in chips"
                        :key="item.key"
                        type="button"
                        class="credit-level-dialog__chip"
                        :class="{ 'is-active': item.key === active }"
                        @click="active = item.key"
                    >
                        <i :style="{ backgroundColor: item.key === active ? 'rgba(255, 255, 255, 0.9)' : item.color }" />
                        <span>{{ item.label }}</span>
                        <b>{{ item.count }}</b>
                    </button>
                </div>
                <span class="credit-level-dialog__note">
                    档位家数为全量认定 {{ totalCount }} 家 · 本节节选 {{ rows.length }} 家
                </span>
            </div>

            <!-- 企业清单 -->
            <div class="credit-level-dialog__table">
                <div class="credit-level-dialog__thead">
                    <span v-for="col in columns" :key="col.key" :class="`is-${col.key}`">{{ col.label }}</span>
                </div>
                <div
                    v-for="(row, index) in rows"
                    :key="`${row.id}-${index}`"
                    class="credit-level-dialog__tr"
                >
                    <span class="is-index">{{ row.seq }}</span>
                    <span class="is-name" :title="row.name">{{ row.name }}</span>
                    <span class="is-type">{{ row.type }}</span>
                    <span class="is-region" :title="row.region">{{ row.region }}</span>
                    <span class="is-score">{{ row.score === null ? '—' : row.score }}</span>
                    <span class="is-level">
                        <i class="credit-level-dialog__grade" :class="`is-${row.grade.toLowerCase()}`">{{ row.grade }}</i>
                    </span>
                    <span class="is-date">{{ row.date }}</span>
                </div>
            </div>

            <template #footer>
                <span>共 {{ rows.length }} 条</span>
                <span class="credit-level-dialog__source">
                    数据来源：浙江省交通运输信用管理与服务系统 · 企业信用等级认定（2025 年）
                </span>
            </template>
        </ScreenDialog>
    </div>
</template>

<script>
import { ScreenDialog } from '@/views/screen/components'
import { levels, creditLevelRows } from '../credit-supervise'

const GRADE_COLORS = {
    aa: '#2f6fe0',
    a: '#3d7df6',
    b: '#9cc2f5',
    c: '#f5a623',
    d: '#ef5b77'
}

export default {
    name: 'CreditLevelDialog',
    components: { ScreenDialog },
    props: {
        visible: {
            type: Boolean,
            default: false
        },
        // 打开时选中的档位：all / aa / a / b / c / d
        grade: {
            type: String,
            default: 'all'
        }
    },
    data() {
        return {
            active: this.grade,
            columns: [
                { key: 'index', label: '序号' },
                { key: 'name', label: '企业名称' },
                { key: 'type', label: '类别' },
                { key: 'region', label: '企业所属区域' },
                { key: 'score', label: '企业得分' },
                { key: 'level', label: '等级' },
                { key: 'date', label: '更新时间' }
            ]
        }
    },
    computed: {
        innerVisible: {
            get() {
                return this.visible
            },
            set(val) {
                this.$emit('update:visible', val)
            }
        },
        totalCount() {
            return levels.reduce((sum, item) => sum + item.value, 0)
        },
        chips() {
            return [
                { key: 'all', label: '全部', count: this.totalCount, color: '#2f7df6' }
            ].concat(levels.map(item => ({
                key: String(item.code || '').toLowerCase(),
                label: item.code,
                count: item.value,
                color: GRADE_COLORS[item.key] || '#3d7df6'
            })))
        },
        rows() {
            const list = this.active === 'all'
                ? creditLevelRows
                : creditLevelRows.filter(row => String(row.grade || '').toLowerCase() === this.active)
            return list.map((row, index) => ({
                ...row,
                seq: String(index + 1).padStart(2, '0')
            }))
        }
    },
    watch: {
        visible(val) {
            if (val) this.active = this.grade
        },
        grade(val) {
            this.active = val
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
