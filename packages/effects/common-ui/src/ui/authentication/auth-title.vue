<template>
  <div class="titleBox mb-10 sm:mx-auto sm:w-full sm:max-w-md">
    <h2
      class="text-foreground mianTitle mb-3 text-2xl font-bold leading-9 tracking-tight lg:text-2xl"
    >
      麻袋Wechat
    </h2>

    <p class="lg:text-md subTitle text-sm">
      <slot name="desc"></slot>
    </p>
  </div>
</template>
<style lang="scss" scoped>
.titleBox {
  .mianTitle {
    font-size: 40px;
    letter-spacing: 6px;
    color: hsl(var(--primary));
    margin-bottom: 14px;
  }
  .subTitle {
    font-size: 20px;
    color: #7e899e;
  }
}
</style>
