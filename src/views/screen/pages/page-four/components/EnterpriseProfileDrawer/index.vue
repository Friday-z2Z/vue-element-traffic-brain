<template>
    <transition name="profile-drawer">
        <div v-if="visible" class="profile-drawer">
            <div class="profile-drawer__mask" @click="$emit('close')" />
            <aside class="profile-drawer__panel">
                <header class="profile-drawer__head">
                    <div class="profile-drawer__head-main">
                        <h3 :title="detail.name">{{ detail.name }}</h3>
                        <div class="profile-drawer__meta">
                            <span>{{ detail.creditCode }}</span>
                            <span><b>法人</b> {{ detail.legal }}</span>
                            <span><b>区县</b> {{ detail.district }}</span>
                            <span><b>类型</b> {{ detail.bizName }}</span>
                            <span><b>人员</b> {{ detail.staffText }}</span>
                        </div>
                        <div class="profile-drawer__tags">
                            <em :style="{ background: `${detail.codeColorValue}1f`, color: detail.codeColorValue }">
                                {{ detail.codeColor }}
                            </em>
                            <em class="is-type">{{ detail.bizFull }}</em>
                            <em class="is-status">{{ detail.businessStatus }}</em>
                        </div>
                    </div>
                    <div class="profile-drawer__close" @click="$emit('close')">✕</div>
                </header>

                <el-scrollbar class="profile-drawer__scroll" wrap-class="scrollbar-wrapper">
                    <div v-if="!detail.name" class="profile-drawer__empty">未获取到该企业档案数据</div>
                    <div v-else class="profile-drawer__body">
                        <div class="profile-drawer__kpis">
                            <div v-for="item in detail.kpis" :key="item.key" class="profile-drawer__kpi">
                                <span>{{ item.label }}</span>
                                <strong :style="{ color: item.color }">{{ item.value }}</strong>
                            </div>
                        </div>

                        <section class="profile-drawer__block">
                            <div class="profile-drawer__block-title">基本信息</div>
                            <div class="profile-drawer__basics">
                                <div v-for="item in detail.basics" :key="item.label" class="profile-drawer__basic">
                                    <span>{{ item.label }}</span>
                                    <strong :title="item.value">{{ item.value }}</strong>
                                </div>
                            </div>
                        </section>

                        <section class="profile-drawer__block">
                            <div class="profile-drawer__block-title">
                                违规事项
                                <em>共 {{ detail.violations.length }} 项</em>
                            </div>
                            <div class="profile-drawer__violations">
                                <div
                                    v-for="(item, index) in detail.violations"
                                    :key="item.key"
                                    class="profile-drawer__violation"
                                >
                                    <div class="profile-drawer__violation-title">
                                        <em>问题 {{ index + 1 }}</em>
                                        <span :title="item.title">{{ item.title }}</span>
                                    </div>
                                    <div class="profile-drawer__violation-meta">
                                        <span>状态 {{ item.status }}</span>
                                        <span v-if="item.time">{{ item.time }}</span>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section class="profile-drawer__block">
                            <div class="profile-drawer__block-title">近期监管记录</div>
                            <div class="profile-drawer__timeline">
                                <!-- 同一天可能有多条处置记录，key 用唯一 id，date 会重复 -->
                                <div
                                    v-for="(item, index) in detail.timeline"
                                    :key="item.key || item.date || index"
                                    class="profile-drawer__timeline-item"
                                >
                                    <time>{{ item.date }}</time>
                                    <span>{{ item.text }}</span>
                                </div>
                            </div>
                        </section>

                        <section class="profile-drawer__block">
                            <div class="profile-drawer__block-title">关联主体</div>
                            <div v-if="detail.related.length" class="profile-drawer__chips">
                                <em v-for="item in detail.related" :key="item.key">{{ item.text }}</em>
                            </div>
                            <div v-else class="profile-drawer__note">暂无关联主体数据。</div>
                            <div v-if="detail.related.length" class="profile-drawer__note">
                                关联主体风险已联动计算，任一主体被赋红码时同步生成关联预警。
                            </div>
                        </section>

                        <section class="profile-drawer__block">
                            <div class="profile-drawer__block-title">历史赋码记录</div>
                            <div v-if="detail.codeHistory.length" class="profile-drawer__codes">
                                <div
                                    v-for="(item, index) in detail.codeHistory"
                                    :key="item.key || item.date || index"
                                    class="profile-drawer__code"
                                    :style="{ background: `${item.color}0f`, borderColor: `${item.color}2e` }"
                                >
                                    <span>{{ item.date }}</span>
                                    <strong :style="{ color: item.color }">{{ item.label }}</strong>
                                </div>
                            </div>
                            <div v-else class="profile-drawer__note">
                                该企业取自证照库，暂无赋码记录。
                            </div>
                        </section>

                        <section class="profile-drawer__advice">
                            <div class="profile-drawer__advice-title">监管建议</div>
                            <p>{{ detail.advice }}</p>
                        </section>
                    </div>
                </el-scrollbar>

                <footer class="profile-drawer__foot">
                    <el-button type="primary" size="small" @click="$emit('focus')">加入重点监管</el-button>
                </footer>
            </aside>
        </div>
    </transition>
</template>

<script>
const EMPTY_DETAIL = {
    name: '',
    kpis: [],
    basics: [],
    violations: [],
    timeline: [],
    related: [],
    codeHistory: []
}

export default {
    name: 'EnterpriseProfileDrawer',
    props: {
        visible: {
            type: Boolean,
            default: false
        },
        row: {
            type: Object,
            default: null
        },
        // 接口装配好的画像详情（null 时按 row 派生演示数据）
        apiDetail: {
            type: Object,
            default: null
        }
    },
    computed: {
        detail() {
            // 只认接口数据；接口未返回时显示空态，不再按 row 派生演示画像
            return this.apiDetail || EMPTY_DETAIL
        }
    }
}
</script>

<style lang="scss" scoped>
@import './index.scss';
</style>
