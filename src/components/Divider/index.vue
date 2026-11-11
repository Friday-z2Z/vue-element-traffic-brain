<template functional>
    <div
        v-bind="data.attrs"
        :class="[data.staticClass, 'divider', `divider--${props.direction}`, `divider--type--${props.type}`]"
        v-on="listeners"
    >
        <div
            v-if="slots().default && props.direction !== 'vertical'"
            :class="['divider__text', `is-${props.contentPosition}`]"
        >
            <slot />
        </div>
    </div>
</template>

<script>
export default {
    name: 'ElDivider',
    props: {
        direction: {
            type: String,
            default: 'horizontal',
            validator(val) {
                return ['horizontal', 'vertical'].indexOf(val) !== -1
            }
        },
        type: {
            type: String,
            default: 'solid',
            validator(val) {
                return ['solid', 'dashed', 'dotted'].indexOf(val) !== -1
            }
        },
        contentPosition: {
            type: String,
            default: 'center',
            validator(val) {
                return ['left', 'center', 'right'].indexOf(val) !== -1
            }
        }
    }
}

</script>
<style>
    .divider{
        /* background-color:#DCDFE6; */
        position:relative;
        border-bottom: 1px solid var(--el-border-color-light);
    }
    .divider--type--dashed {
        border-bottom-style:dashed;
    }
    .divider--type--dotted {
        border-bottom-style: dotted;
    }
    .divider--horizontal{
        display:block;
        height:1px;
        width:100%;
        margin:15px 0
    }
    .divider--vertical{
        display:inline-block;
        width:1px;
        height:1em;
        margin:0 8px;
        vertical-align:middle;
        position:relative
    }
    .divider__text{
        position:absolute;
        background-color:#FFF;
        padding:0 20px;
        font-weight:500;
        color:#303133;
        font-size:14px
    }
    .divider__text.is-left{
        left:20px;
        -webkit-transform:translateY(-50%);
        transform:translateY(-50%)
    }
    .divider__text.is-center{
        left:50%;
        -webkit-transform:translateX(-50%) translateY(-50%);
        transform:translateX(-50%) translateY(-50%)
    }
    .divider__text.is-right{
        right:20px;
        -webkit-transform:translateY(-50%);
        transform:translateY(-50%)
    }
</style>
