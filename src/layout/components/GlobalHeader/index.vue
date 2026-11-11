<template>
    <div class="global-header">
        <div class="header">
            <div v-if="!collapse" class="menu-container left">
                <SubjectMenu v-if="menuSubject" side="left" />
                <Menu v-else side="left" />
            </div>
            <div class="menu-container right">
                <template v-if="!collapse">
                    <SubjectMenu v-if="menuSubject" side="right" />
                    <Menu v-else side="right" />
                </template>
            </div>
            <!-- <Tool /> -->
            <User />
        </div>
        <div v-if="tagsView" class="header">
            <TagsView />
        </div>
        <el-drawer
            :visible.sync="drawer"
            :with-header="false"
            direction="ltr"
            :append-to-body="true"
            :modal="false"
            :size="250"
            custom-class="menu-drawer"
        >
            <el-scrollbar wrap-class="scrollbar-wrapper">
                <Menu mode="vertical" :unique-opened="false" />
            </el-scrollbar>
        </el-drawer>
    </div>
</template>
<script>
import Menu from '../Menu'
import SubjectMenu from '../SubjectMenu'
import User from './user'
// import Breadcrumb from '@/components/Breadcrumb'
import TagsView from '../TagsView'
import { mapGetters } from 'vuex'

export default {
    name: 'GlobalHeader',
    components: { Menu, SubjectMenu, User, TagsView },
    data() {
        return {
            drawer: false
        }
    },
    computed: {
        ...mapGetters([
            'menuSubject',
            'breadcrumbView',
            'tagsView',
            'menuCollapse'
        ]),
        collapse() {
            return this.menuCollapse.state
        }
    },
    watch: {
        $route() {
            this.drawer = false
        },
        collapse(val) {
            if (!val) {
                this.drawer = false
            }
        }
    }
}
</script>
<style lang="scss" scoped>
.global-header {
	height: 100%;
	// 背景图为 1920×74（与 $headerHeight 一致）的中心标题横幅，必须按原始尺寸 1:1 渲染，
	// 否则页面缩小时会被横向拉伸/压缩，导致标题缩放、菜单项（锚定 50%±365px）视觉上产生错位。
	// 使用 auto 保持原图尺寸、居中置顶、不重复，两侧超出部分自然裁切，绝不拉伸。
	background: url("~@/assets/common/bg_header.png") no-repeat center top / auto;
	.header {
		height: $headerHeight;
		padding: 10px 32px 0 32px;
		display: flex;
		align-items: center;
		justify-content: flex-end;
		position: relative;
		box-sizing: border-box;
		border-bottom: none;
		color: var(--el-text-color-regular);
		.icon-menu {
			font-size: 20px;
			transition: all 0.25s;
		}
		::v-deep .menu-container {
			position: absolute;
			top: 10px;
			bottom: 0;
			overflow: hidden;
			.menu-box {
				width: fit-content;
				white-space: nowrap;
				height: 100%;
				overflow: hidden;
			}
			&.left {
				right: calc(50% + 365px);
				margin-right: 10px;
			}
			&.right {
				left: calc(50% + 365px);
				margin-left: 10px;
			}
		}
	}
}
</style>
<style lang="scss">
.menu-drawer .el-drawer__body {
	padding: 0;
}
</style>
