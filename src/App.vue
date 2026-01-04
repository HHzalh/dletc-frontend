<script lang="ts" setup>
import BasicLayout from '@/layouts/BasicLayout.vue'
</script>

<template>
  <BasicLayout />
</template>

<style>
/* 全局样式优化 */
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  padding: 0;
  font-family:
    -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell',
    'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  overflow-x: hidden;
}

html {
  overflow-x: hidden;
}

/* 确保 message 弹窗显示在购物车面板之上 */
.ant-message {
  z-index: 3000 !important;
}

/* 确保图片预览显示在所有弹窗之上 */
.ant-image-preview-wrap {
  z-index: 10000 !important;
}

.ant-image-preview {
  z-index: 10000 !important;
}

.ant-image-preview-mask {
  z-index: 10000 !important;
}
</style>
