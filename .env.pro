# 生产环境（npm run dev:pro / 打包默认）
VITE_APP_ENV=pro

# Vite 开发代理目标（npm run dev:pro 时转发到线上）
VITE_API_PROXY_TARGET=https://merchant.uzenfood.com
VITE_COMMON_PROXY_TARGET=https://admin.uzenfood.com

# 浏览器直连地址。走代理或同域 nginx 时留空
VITE_API_ORIGIN=
VITE_COMMON_ORIGIN=
