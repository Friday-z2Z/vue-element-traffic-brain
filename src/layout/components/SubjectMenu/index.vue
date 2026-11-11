<template>
    <div :class="['subject-menu', 'menu-box', `side-${side}`]">
        <div
            v-for="item in menus"
            :key="item.id"
            :class="['subject-menu-item', { active: menuId === item.id }]"
        >
            <span class="subject-menu-item__tab" @click="menuClick(item)">
                <span class="subject-menu-item__title">{{ item?.name }}</span>
            </span>
        </div>
    </div>
</template>
<script>
import { mapGetters } from 'vuex'
import PATH from 'path'
import { findNodeOrRootByCustomFilter, completePath } from '@/utils/index'

export default {
    name: 'SubjectMenu',
    props: {
        // 菜单分布在标题两侧：left 取前一半，right 取后一半
        side: {
            type: String,
            default: 'right',
            validator(value) {
                return ['left', 'right'].indexOf(value) !== -1
            }
        }
    },
    data() {
        return {}
    },
    computed: {
        ...mapGetters(['originMenu']),
        menus() {
            const list = this.originMenu || []
            const half = Math.ceil(list.length / 2)
            return this.side === 'left'
                ? list.slice(0, half)
                : list.slice(half)
        },
        menuId() {
            const { path } = this.$route
            const node = findNodeOrRootByCustomFilter(
                this.originMenu,
                (node) => completePath(node.url) === path,
                true
            )
            return node?.id
        }
    },
    methods: {
        getPath(item) {
            function mapTree(item) {
                if (item.children && item.children.length > 0) {
                    return (
                        PATH.resolve(item.url || '') +
						PATH.resolve(mapTree(item.children[0]))
                    )
                }
                return item.url || ''
            }
            const c = item.children || []
            if (c.length <= 0) {
                return PATH.resolve(item.url)
            } else {
                return (
                    (item.url ? PATH.resolve(item.url) : '') +
					PATH.resolve(mapTree(item.children[0]))
                )
            }
        },
        menuClick(item) {
            const path = completePath(this.getPath(item))
            this.$router.push(path)
        }
    }
}
</script>
<style lang="scss" scoped>
.subject-menu {
	position: relative;
	display: flex;
	align-items: stretch;
	height: 100%;
	padding: 4px 0;
	box-sizing: border-box;
	&.side-left {
		justify-content: flex-end;
	}
	&.side-right {
		justify-content: flex-start;
	}
	// 用 SVG 路径裁剪菜单项（元素即 164x40，与路径 1:1，无需缩放/拉伸）
	&.side-left .subject-menu-item__tab,
	&.side-left .subject-menu-item__tab::before {
		-webkit-clip-path: path(
			"M0 0H103.632C103.632 0 123.252 0 133.816 20C144.38 40 164 40 164 40H50.3067C50.3067 40 31.6933 40 20.1227 20C8.55215 0 0 0 0 0Z"
		);
		clip-path: path(
			"M0 0H103.632C103.632 0 123.252 0 133.816 20C144.38 40 164 40 164 40H50.3067C50.3067 40 31.6933 40 20.1227 20C8.55215 0 0 0 0 0Z"
		);
	}
	&.side-right .subject-menu-item__tab,
	&.side-right .subject-menu-item__tab::before {
		-webkit-clip-path: path(
			"M164 0H60.3681C60.3681 0 40.7485 0 30.1841 20C19.6196 40 0 40 0 40H113.693C113.693 40 132.307 40 143.877 20C155.448 0 164 0 164 0Z"
		);
		clip-path: path(
			"M164 0H60.3681C60.3681 0 40.7485 0 30.1841 20C19.6196 40 0 40 0 40H113.693C113.693 40 132.307 40 143.877 20C155.448 0 164 0 164 0Z"
		);
	}
	&-item {
		height: 100%;
		display: flex;
		align-items: center;
		& ~ .subject-menu-item {
			// 从第二个起紧挨前一个：负 margin 让旗帜形裁剪互相咬合，略留小间隔
			margin-left: -42px;
		}
		&__tab {
			position: relative;
			width: 164px;
			height: 40px;
			flex: 0 0 auto;
			display: flex;
			align-items: center;
			justify-content: center;
			box-sizing: border-box;
			font-size: 14px;
			font-weight: 500;
			color: var(--el-text-color-regular);
			cursor: pointer;
			// 外层底色作为默认态轮廓描边
			background: $--color-primary-light-5;
			transition: background 0.25s, color 0.25s;
			// 内层渐变填充：同形状略微缩小，露出外层描边（描边贴合旗帜轮廓）
			&::before {
				content: "";
				position: absolute;
				inset: 0;
				z-index: 0;
				pointer-events: none;
				background: linear-gradient(120deg, #1a3a5c 0%, #081a30 100%);
				transform: scale(0.97);
				transform-origin: center;
			}
		}
		&:not(.active) .subject-menu-item__tab:hover::before {
			background: linear-gradient(120deg, #21507e 0%, #0c2440 100%);
		}
		&.active .subject-menu-item__tab {
			// 选中态轮廓色改为副色（外层底色即描边色，内层 ::before 仍用选中渐变）
			// 选中态文字颜色改为主色
		}
		&.active .subject-menu-item__tab::before {
			background: linear-gradient(120deg, #10a2ca 0%, #082d50 100%);
		}
		&__tab > * {
			position: relative;
			z-index: 1;
		}
	}
}
</style>
