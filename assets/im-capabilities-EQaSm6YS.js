import{c as t}from"./index-BTwaxa3g.js";/**
 * @license lucide-react v0.400.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const p=t("ArrowRightLeft",[["path",{d:"m16 3 4 4-4 4",key:"1x1c3m"}],["path",{d:"M20 7H4",key:"zbl0bi"}],["path",{d:"m8 21-4-4 4-4",key:"h9nckh"}],["path",{d:"M4 17h16",key:"g4d7ey"}]]);/**
 * @license lucide-react v0.400.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _=t("CodeXml",[["path",{d:"m18 16 4-4-4-4",key:"1inbqp"}],["path",{d:"m6 8-4 4 4 4",key:"15zrgr"}],["path",{d:"m14.5 4-5 16",key:"e7oirm"}]]);/**
 * @license lucide-react v0.400.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const u=t("FolderOpen",[["path",{d:"m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2",key:"usdka0"}]]);/**
 * @license lucide-react v0.400.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const l=t("Moon",[["path",{d:"M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z",key:"a7tn18"}]]);/**
 * @license lucide-react v0.400.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const i=t("Sun",[["circle",{cx:"12",cy:"12",r:"4",key:"4exip2"}],["path",{d:"M12 2v2",key:"tus03m"}],["path",{d:"M12 20v2",key:"1lh1kg"}],["path",{d:"m4.93 4.93 1.41 1.41",key:"149t6j"}],["path",{d:"m17.66 17.66 1.41 1.41",key:"ptbguv"}],["path",{d:"M2 12h2",key:"1t8f8n"}],["path",{d:"M20 12h2",key:"1q8mjw"}],["path",{d:"m6.34 17.66-1.41 1.41",key:"1m8zz5"}],["path",{d:"m19.07 4.93-1.41 1.41",key:"1shlcs"}]]),s="miniclaw:follow-up-mode",a="miniclaw:follow-up-mode-changed";function n(e){return e==="steer"?"steer":"queue"}function d(){return typeof window>"u"?"queue":n(window.localStorage.getItem(s))}function c(e){typeof window>"u"||(window.localStorage.setItem(s,e),window.dispatchEvent(new CustomEvent(a,{detail:e})))}function m(e){return e==="queue"?"steer":"queue"}const h=[{value:"always",label:"响应允许成员的所有消息"},{value:"when_mentioned",label:"仅在 @机器人时响应"},{value:"owner_mentioned",label:"仅在所有者 @机器人时响应"},{value:"auto",label:"沿用该群默认设置"},{value:"disabled",label:"暂停响应"}],w=[{value:"everyone",label:"响应所有人"},{value:"owner_only",label:"仅响应主人"}],f=["feishu","telegram","qq","wechat","dingtalk","discord","whatsapp"],o={feishu:{channel_type:"feishu",label:"飞书",can_bind_workspace:!0,can_bind_session:!0,supports_thread_map:!0,supports_activation_modes:!0,supports_owner_mention:!0,supports_streaming_updates:!0,supports_file_send:!0},dingtalk:{channel_type:"dingtalk",label:"钉钉",can_bind_workspace:!0,can_bind_session:!0,supports_thread_map:!1,supports_activation_modes:!0,supports_owner_mention:!0,supports_streaming_updates:!0,supports_file_send:!0},telegram:{channel_type:"telegram",label:"Telegram",can_bind_workspace:!0,can_bind_session:!0,supports_thread_map:!0,supports_activation_modes:!1,supports_owner_mention:!0,supports_streaming_updates:!1,supports_file_send:!0},qq:{channel_type:"qq",label:"QQ",can_bind_workspace:!0,can_bind_session:!0,supports_thread_map:!1,supports_activation_modes:!1,supports_owner_mention:!0,supports_streaming_updates:!0,supports_file_send:!0},wechat:{channel_type:"wechat",label:"微信",can_bind_workspace:!0,can_bind_session:!0,supports_thread_map:!1,supports_activation_modes:!1,supports_owner_mention:!1,supports_streaming_updates:!1,supports_file_send:!1},discord:{channel_type:"discord",label:"Discord",can_bind_workspace:!0,can_bind_session:!0,supports_thread_map:!1,supports_activation_modes:!0,supports_owner_mention:!0,supports_streaming_updates:!0,supports_file_send:!0},whatsapp:{channel_type:"whatsapp",label:"WhatsApp",can_bind_workspace:!0,can_bind_session:!0,supports_thread_map:!1,supports_activation_modes:!0,supports_owner_mention:!0,supports_streaming_updates:!1,supports_file_send:!0}};function b(e){return e?o[e]:void 0}export{h as A,_ as C,u as F,f as I,l as M,i as S,b as a,w as b,p as c,a as d,s as e,m as f,d as g,c as s};
