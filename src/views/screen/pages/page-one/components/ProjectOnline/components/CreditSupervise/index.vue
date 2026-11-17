<template>
    <ScreenPanel :fill="true" :body-padding="0">
        <div class="credit-supervise">
            <!-- 返回 -->
            <div class="credit-supervise__header">
                <button
                    type="button"
                    class="credit-supervise__back"
                    :style="{ backgroundImage: `url(${backIcon})` }"
                    aria-label="返回"
                    @click="$emit('back')"
                />
            </div>

            <div class="credit-supervise__body">
                <div class="credit-supervise__scroll">
                    <!-- 宁波信用总览 -->
                    <div class="credit-supervise__card">
                        <div class="credit-supervise__card-head">
                            <div class="credit-supervise__card-title">
                                <i class="credit-supervise__diamond" />
                                <span>{{ overview.title }}</span>
                            </div>
                            <span class="credit-supervise__tag">{{ overview.tag }}</span>
                        </div>
                        <div class="credit-supervise__overview">
                            <div v-for="item in overview.stats" :key="item.label" class="credit-supervise__stat">
                                <span class="credit-supervise__stat-label">{{ item.label }}</span>
                                <span :class="['credit-supervise__stat-value', `is-${item.theme}`]">
                                    {{ item.value }}<em>{{ item.unit }}</em>
                                </span>
                            </div>
                        </div>
                        <div class="credit-supervise__foot">{{ overview.foot }}</div>
                    </div>

                    <!-- 信用等级 -->
                    <div class="credit-supervise__card">
                        <div class="credit-supervise__card-head">
                            <div class="credit-supervise__card-title">
                                <i class="credit-supervise__diamond" />
                                <span>信用等级</span>
                            </div>
                            <a class="credit-supervise__link" @click="openLevel('all')">企业信用等级认定 · 查看列表</a>
                        </div>
                        <div class="credit-supervise__levels">
                            <div
                                v-for="item in levels"
                                :key="item.key"
                                :class="['credit-supervise__level', `is-${item.theme}`]"
                                role="button"
                                tabindex="0"
                                :title="`查看${item.code}档企业清单`"
                                @click="openLevel(item.key)"
                                @keyup.enter="openLevel(item.key)"
                            >
                                <span class="credit-supervise__level-code">{{ item.code }}</span>
                                <span class="credit-supervise__level-count">{{ item.value }}<em>{{ item.unit }}</em></span>
                                <span class="credit-supervise__level-name">{{ item.name }}</span>
                            </div>
                        </div>
                        <div class="credit-supervise__foot">{{ levelFoot }}</div>
                    </div>

                    <!-- 从业单位扣分 -->
                    <div class="credit-supervise__card">
                        <div class="credit-supervise__card-head">
                            <div class="credit-supervise__card-title">
                                <i class="credit-supervise__diamond" />
                                <span>从业单位扣分</span>
                            </div>
                            <a class="credit-supervise__link">扣分管理 ›</a>
                        </div>
                        <div class="credit-supervise__rows">
                            <div v-for="item in orgDeductions" :key="item.name" class="credit-supervise__row">
                                <div class="credit-supervise__row-head">
                                    <span class="credit-supervise__row-name" :title="item.name">{{ item.name }}</span>
                                    <span class="credit-supervise__row-right">
                                        <span class="credit-supervise__score is-neg">{{ item.score }}</span>
                                        <span
                                            :class="['credit-supervise__status', item.status === '已扣分' ? 'is-done' : 'is-pending']"
                                        >{{ item.status }}</span>
                                    </span>
                                </div>
                                <div class="credit-supervise__row-sub" :title="item.project">{{ item.project }}</div>
                            </div>
                        </div>
                    </div>

                    <!-- 从业人员扣分 -->
                    <div class="credit-supervise__card">
                        <div class="credit-supervise__card-head">
                            <div class="credit-supervise__card-title">
                                <i class="credit-supervise__diamond" />
                                <span>从业人员扣分</span>
                            </div>
                            <a class="credit-supervise__link">扣分管理 ›</a>
                        </div>
                        <div class="credit-supervise__rows">
                            <div v-for="item in staffDeductions" :key="item.name" class="credit-supervise__row">
                                <div class="credit-supervise__row-head">
                                    <span class="credit-supervise__row-name" :title="item.name">{{ item.name }}</span>
                                    <span class="credit-supervise__row-right">
                                        <span class="credit-supervise__score is-neg">{{ item.score }}</span>
                                        <span
                                            :class="['credit-supervise__status', item.status === '已扣分' ? 'is-done' : 'is-pending']"
                                        >{{ item.status }}</span>
                                    </span>
                                </div>
                                <div class="credit-supervise__row-sub" :title="item.project">{{ item.project }}</div>
                            </div>
                        </div>
                    </div>

                    <!-- 企业附加分 -->
                    <div class="credit-supervise__card">
                        <div class="credit-supervise__card-head">
                            <div class="credit-supervise__card-title">
                                <i class="credit-supervise__diamond" />
                                <span>企业附加分</span>
                            </div>
                            <a class="credit-supervise__link">奖励申请 ›</a>
                        </div>
                        <div class="credit-supervise__row">
                            <div class="credit-supervise__row-head">
                                <span class="credit-supervise__row-name" :title="bonus.title">{{ bonus.title }}</span>
                                <span class="credit-supervise__score is-pos">{{ bonus.score }}</span>
                            </div>
                            <div class="credit-supervise__row-sub">{{ bonus.desc }}</div>
                        </div>
                        <div class="credit-supervise__foot credit-supervise__foot--dashed">{{ bonus.rule }}</div>
                    </div>
                </div>
            </div>
        </div>

        <!-- 企业信用等级认定 -->
        <LevelDialog :visible.sync="levelVisible" :grade="levelGrade" />
    </ScreenPanel>
</template>

<script>
import backIcon from '@/assets/page-one/back.png'
import { ScreenPanel } from '@/views/screen/components'
import LevelDialog from './LevelDialog'
import {
    overview,
    levels,
    levelFoot,
    orgDeductions,
    staffDeductions,
    bonus
} from './credit-supervise'

export default {
    name: 'CreditSupervise',
    components: { ScreenPanel, LevelDialog },
    data() {
        return {
            backIcon,
            overview,
            levels,
            levelFoot,
            orgDeductions,
            staffDeductions,
            bonus,
            // 企业信用等级认定弹窗
            levelVisible: false,
            levelGrade: 'a'
        }
    },
    methods: {
        // 打开等级认定弹窗：传档位 key（aa/a/b/c/d）或 all
        openLevel(grade) {
            this.levelGrade = grade
            this.levelVisible = true
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
