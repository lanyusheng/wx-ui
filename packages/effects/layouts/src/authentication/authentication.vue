<script setup lang="ts">
import type { ToolbarType } from './types';
// import mycontacts from './mycontacts.vue';
import { preferences, usePreferences } from '@vben/preferences';
import { Copyright } from '../basic/copyright';
import AuthenticationFormView from './form.vue';
import SloganIcon from './icons/slogan.vue';

interface Props {
  appName?: string;
  logo?: string;
  pageTitle?: string;
  pageDescription?: string;
  sloganImage?: string;
  toolbar?: boolean;
  copyright?: boolean;
  toolbarList?: ToolbarType[];
}

withDefaults(defineProps<Props>(), {
  appName: '',
  copyright: true,
  logo: '',
  pageDescription: '',
  pageTitle: '',
  sloganImage: '',
  toolbar: true,
  toolbarList: () => ['color', 'language', 'layout', 'theme'],
});

const { authPanelCenter, authPanelLeft, authPanelRight, isDark } = usePreferences();
</script>

<template>
  <div :class="[isDark]" class="flex min-h-full flex-1 select-none overflow-x-hidden">
<!--    <mycontacts></mycontacts>-->
    <template v-if="toolbar">
      <slot name="toolbar">
        <!--        <Toolbar :toolbar-list="toolbarList" />-->
      </slot>
    </template>
    <!-- 左侧认证面板 -->
    <AuthenticationFormView v-if="authPanelLeft" class="min-h-full w-2/5 flex-1" transition-name="slide-left">
      <template v-if="copyright" #copyright>
        <slot name="copyright">
<!--          <Copyright v-if="preferences.copyright.enable" v-bind="preferences.copyright" />-->
          <Copyright v-if="preferences.copyright.enable" v-bind="preferences.copyright" />
        </slot>
      </template>
    </AuthenticationFormView>

    <!-- 头部 Logo 和应用名称 -->
    <div v-if="false" class="absolute left-0 top-0 z-10 flex flex-1">
      <div class="text-foreground lg:text-foreground ml-4 mt-4 flex flex-1 items-center sm:left-6 sm:top-6">
        <!--        <img v-if="logo" :alt="appName" :src="logo" class="mr-2" width="42" />-->
        <p v-if="appName" class="text-xl font-medium">
          {{ appName }}
        </p>
      </div>
    </div>

    <!-- 系统介绍 -->
    <div v-if="!authPanelCenter" class="relative hidden w-0 flex-1 lg:block">
      <div class="bg-background-deep absolute inset-0 h-full w-full dark:bg-[#070709]">
        <div class="login-background absolute left-0 top-0 size-full"></div>
        <div class="flex-col-center -enter-x mr-20 h-full">
          <template v-if="sloganImage">
            <img :alt="appName" :src="sloganImage" class="animate-float h-64 w-2/5" />
          </template>
          <SloganIcon v-else :alt="appName" class="animate-float h-64 w-2/5" />
          <div class="text-1xl text-foreground mt-6 font-sans lg:text-2xl">
            {{ pageTitle }}
          </div>
          <div class="dark:text-muted-foreground mt-2">
            {{ pageDescription }}
          </div>
        </div>
      </div>
    </div>

    <!-- 中心认证面板 -->
    <div v-if="authPanelCenter" class="relative flex w-full">
      <div class="login-bg">
        <div class="text-[#25D366] text-3xl  mt-[15px] flex-center " style="position: fixed;left:12px;top:0px;">
          <img style="margin: 0 auto;width: 40px;height: 40px;" src="/logo.png">
        </div>
        <img class="login-bg-img" src="./image/loginBg.png" />
        <div class="login-bg-desc">
          <div class="desc-title">麻袋Wechat</div>
          <div class="desc-content">
            为企业提供强大的WhatsApp账号管理、自动化营销、智能客服等功能。支持多账号管理、群组管理、自动化任务、数据分析等核心功能，助力企业高效开展WhatsApp运营，提升营销效果。
          </div>
        </div>
      </div>
      <AuthenticationFormView
        class="md:bg-background shadow-primary/5 shadow-float w-full pb-20 md:w-2/3 lg:w-1/2 xl:w-[50%]">
        <template v-if="copyright" #copyright>
          <slot name="copyright">
            <Copyright v-if="preferences.copyright.enable" v-bind="preferences.copyright" />
          </slot>
        </template>
      </AuthenticationFormView>
    </div>

    <!-- 右侧认证面板 -->
    <AuthenticationFormView v-if="authPanelRight" class="min-h-full w-[34%] flex-1">
      <template v-if="copyright" #copyright>
        <slot name="copyright">
          <Copyright v-if="preferences.copyright.enable" v-bind="preferences.copyright" />
        </slot>
      </template>
    </AuthenticationFormView>
  </div>
</template>

<style scoped>
.login-background {
  background: linear-gradient(154deg,
      #07070915 30%,
      hsl(var(--primary) / 30%) 48%,
      #07070915 64%);
  filter: blur(100px);
}

.dark {
  .login-background {
    background: linear-gradient(154deg,
        #07070915 30%,
        hsl(var(--primary) / 20%) 48%,
        #07070915 64%);
    filter: blur(100px);
  }
}

.login-bg {
  width: 50%;
  background: linear-gradient(154deg,
      #f6fff2 30%,
      hsl(var(--primary) / 30%) 48%,
      #f6fff2 64%);
  backdrop-filter: blur(100px);

  .login-bg-img {
    margin: 122px 13% 55px 15%;
    width: -webkit-fill-available;
  }

  .login-bg-desc {
    margin: 0px 6% 0 16%;

    .desc-title {
      margin: auto;
      font-weight: bold;
      font-size: 20px;
      color: #333333;
      margin-bottom: 19px;
    }

    .desc-content {
      color: #999999;
      line-height: 23px;
      font-weight: normal;
    }
  }
}
</style>
