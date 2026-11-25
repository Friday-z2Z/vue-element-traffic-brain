const getters = {
    themeMode: state => state.settings.themeMode,
    menuSubject: state => state.settings.menuSubject,
    breadcrumbView: state => state.settings.breadcrumbView,
    tagsView: state => state.settings.tagsView,
    openCache: state => state.settings.openCache,
    acceptanceMode: state => state.settings.acceptanceMode,
    updateTime: state => state.app.updateTime,
    sysTitle: state => state.app.sysTitle,
    isFullscreen: state => state.app.isFullscreen,
    menuCollapse: state => state.app.menuCollapse,
    size: state => state.app.size,
    visitedViews: state => state.tagsView.visitedViews,
    cachedViews: state => state.tagsView.cachedViews,
    token: state => state.user.token,
    introduction: state => state.user.introduction,
    userInfo: state => state.user.userInfo,
    permissions: state => state.permission.permissions,
    permission_routes: state => state.permission.routes,
    originMenu: state => state.permission.originMenu
}
export default getters
