<template>
    <div class="tool">
        <ThemeChange />
        <el-divider direction="vertical" />
        <!-- <GlobalInfoBar />
        <el-divider direction="vertical" /> -->
        <FullScreen />
        <el-divider direction="vertical" />
    </div>
</template>
<script>
import ThemeChange from '../ThemeChange'
// import GlobalInfoBar from '../GlobalInfoBar'
import FullScreen from '../FullScreen'
export default {
    name: 'Tool',
    components: { ThemeChange, FullScreen }
}
</script>
<style lang="scss" scoped>
.tool {
    height: 100%;
    padding-left: 20px;
    display: flex;
    align-items: center;
    margin-left: auto;
}
</style>
