// SITE_URL 可以包含项目路径，路由和站点地图统一以 BASE_PATH 为准。
const url = new URL(process.env.SITE_URL || 'https://allanzhang.github.io');
export const base = (process.env.BASE_PATH || url.pathname).replace(/\/+$/, '') + '/';
export const site = url.origin + base.replace(/\/$/, '');
