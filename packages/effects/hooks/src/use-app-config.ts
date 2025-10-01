import type {
  ApplicationConfig,
  VbenAdminProAppConfigRaw,
} from '@vben/types/global';

/**
 * 由 vite-inject-app-config 注入的全局配置
 */
export function useAppConfig(
  env: Record<string, any>,
  isProduction: boolean,
): ApplicationConfig {
  // 生产环境下，直接使用 window._VBEN_ADMIN_PRO_APP_CONF_ 全局变量
  const config = isProduction
    ? window._VBEN_ADMIN_PRO_APP_CONF_
    : (env as VbenAdminProAppConfigRaw);

  const { VITE_GLOB_API_URL,VITE_GLOB_SM2_PUBLIC_KEY,VITE_GLOB_WSS_URL,VITE_GLOB_MQTT_IP,VITE_GLOB_MQTT_TOPIC_PREFIX,VITE_GLOB_WX_API_URL } = config;

  return {
    apiURL: VITE_GLOB_API_URL,
    sm2PublicKey:VITE_GLOB_SM2_PUBLIC_KEY,
    wssUrl:VITE_GLOB_WSS_URL,
    mqttIp:VITE_GLOB_MQTT_IP,
    mqttTopicPrefix:VITE_GLOB_MQTT_TOPIC_PREFIX,
    wxApiUrl: VITE_GLOB_WX_API_URL
  };
}
