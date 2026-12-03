<script lang="ts" setup>
import { mpUpdate } from "@/utils/mpUpdate";

onLaunch(() => {
  // #ifdef MP
  mpUpdate();
  // #endif
});
</script>
<style lang="scss">
@import "uview-plus/index.scss";

/**
 * 固定浅色主题
 * uview-plus 新版本会跟随系统深色模式把文本变量改成近白色（--up-main-color: #f5f5f5），
 * 本项目页面都是浅色背景，会导致表单标签、输入值等文字看不见。这里强制回退到浅色值。
 */
@media (prefers-color-scheme: dark) {
  :root,
  page,
  uni-page-body,
  body {
    --up-main-color: #303133 !important;
    --up-content-color: #606266 !important;
    --up-tips-color: #909193 !important;
    --up-light-color: #c0c4cc !important;
    --up-border-color: #dadbde !important;
    --up-bg-color: #f3f4f6 !important;
    --up-hover-bg-color: #f3f4f6 !important;
    --up-page-bg-color: #fff5e4 !important;
    --up-card-bg-color: #ffffff !important;
    --up-navbar-bg-color: #fff5e4 !important;
    --up-disabled-color: #c8c9cc !important;
    /* 兼容旧版 uview 的 --u-* 变量 */
    --u-main-color: #303133 !important;
    --u-content-color: #606266 !important;
    --u-tips-color: #909193 !important;
    --u-light-color: #c0c4cc !important;
    --u-border-color: #dadbde !important;
    --u-bg-color: #f3f4f6 !important;
    --u-disabled-color: #c8c9cc !important;
  }
}

/* #ifdef H5 */
/* 告知浏览器页面仅使用浅色，避免原生表单控件被系统深色模式染色 */
:root,
body {
  color-scheme: light;
}
/* #endif */
</style>
