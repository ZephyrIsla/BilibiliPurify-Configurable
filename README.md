# Bilibili 纯粹化（可配置版）· BilibiliPurify Configurable

基于 [RevenLiu/BilibiliPurify](https://github.com/RevenLiu/BilibiliPurify) **v2.1.0** 改造的独立油猴脚本（Tampermonkey / Violentmonkey）。

- 保留原脚本全部净化功能（首页跳搜索、隐藏广告/推荐/评论区/量化数据/直播消费引导、搜索页相关性过滤+封面模糊、取消自动连播、自动关弹幕……）
- **新增按主题分类的设置面板**：左侧半隐藏齿轮（与 Bilibili Evolved 侧边图标同款，位于 BE 图标正下方）或油猴菜单打开，**216 个开关**按 7 个主题分组、逐条点击开启/关闭，设置持久保存、**所有 B 站子域与标签页统一生效**（详细说明请看[README(2)](https://github.com/ZephyrIsla/BilibiliPurify-Configurable/blob/main/README(2).md)）
- [改动&修复](https://github.com/ZephyrIsla/BilibiliPurify-Configurable/blob/main/README(2).md#%E4%BA%94%E7%9B%B8%E6%AF%94%E5%8E%9F%E7%89%88-210-%E7%9A%84%E4%BB%A3%E7%A0%81%E6%94%B9%E5%8A%A8)
- 仍然是**一个独立油猴脚本**（直接替换原来的 BilibiliPurify，不需要额外脚本，也不是 BE 组件——这样保住 `document-start` 无闪烁、全部子域生效）

- 脚本文件：**`BilibiliPurify-Configurable.user.js`**（单文件、无第三方依赖，改自原 2.1.0；保留原作者 MIT 声明、链接；作者标注 `modified by WorkBuddy`）

<img width="896" height="440" alt="image" src="https://github.com/user-attachments/assets/10424e8a-be23-4022-9797-e473e3481e1b" />


---

## 一、安装

1. 在 Tampermonkey / Violentmonkey 里**停用或删除原版 Bilibili Purify**（避免两份同时跑）
2. Tampermonkey 管理面板 → 添加新脚本（或直接把 `BilibiliPurify-Configurable.user.js` 拖进浏览器/用「导入文件」）
3. 保存后刷新任意 B 站页面
4. 打开设置面板（两种方式任选）：
   - 页面左侧边缘的**半隐藏齿轮**按钮（与 Bilibili-Evolved 侧边图标同款样式，自动定位在 BE 图标组正下方；未安装/未加载 BE 时固定在左侧垂直居中偏下）
   - Tampermonkey 扩展图标 → 菜单命令 **「Bilibili 纯粹化：打开设置面板」**
5. 面板里所有开关**默认全开**（= 原版 2.1.0 的全部效果）；不想要哪个点掉即可，设置自动保存，下次打开自动恢复

> 首次运行如果原版还在启用，两份脚本会重复注入 CSS/监听；务必只留这一份。
</br>

---

# Bilibili Purify 2.0 / Bilibili 纯粹化 2.0

一个应用于 **Bilibili** 平台的篡改猴脚本（Tampermonkey UserScript）。

以一种粗暴而直接的方式，抵抗商业化平台对人类注意力与情绪的利用。
通过削弱算法、广告与信息噪音的影响，让你重新获得对自己使用体验与思考节奏的控制权。

## ✅ 功能

- 自动将主页直接跳转到搜索页，避免无意识刷屏和目的性视频推荐，拒绝算法。

- 隐藏主站、直播区的广告条、活动推送、无关入口与几乎所有推荐列表。
  保留核心功能，去除视觉噪音。

- 移除评论区。
  铲除了情绪裹挟扎根的土壤。

- 移除几乎所有量化指标。包括但不限于播放量、点赞数、投币数、收藏数、粉丝数、获赞数等数值。
  抹除基于情绪表达的社会证明。

- 隐藏了直播页当中绝大部分的可被用于引导消费、心理暗示、群体认同感操控的内容，以及会影响体验的礼物、广告等内容。
  如等级图标、特殊的聊天背景颜色等。

- 默认模糊搜索页中的视频封面，仅在主动选择时才显示。
  限制封面的第一视觉引诱。

- 自动隐藏搜索页中可能的因分析算法而推荐出现的视频。
  让搜索回归本意。

## 🧾 2.0 版本变更说明
> "如果不彻底消除死亡，禁枪便毫无意义。"

以当下的眼光来看，这在复杂的现实中是有失偏颇的。但幸运的是，在这里它成立。

- 1.x 版本中"评论区锁"与"评论区净化"功能被移除。

- 从根本上删除了绝大部分的互动渠道，不再有评论区，亦不再有回复和点赞。将责任全部还给你。

- 隐藏了绝大部分数值显示，视频、番剧或创作者个体，不再拥有数据带来的隐性背书，而都由你自己判断其优劣价值。

- 处理了若干具有引诱性的交互逻辑。

- 弹幕因其在部分情况中不可或缺的工具属性而被保留，但移除其默认合法性，默认关闭弹幕，且不记忆开关状态。

通过移除绝大部分的社交属性本身，显著地消除了情绪裹挟、群体极化、社会证明、无意义评价等问题。

***❗注意： 如果你绝对需要社交属性，可自行获取并回滚至 [v1.4.15](https://github.com/RevenLiu/BilibiliPurify/blob/1ed35e37fa5d74ba2f5398144af2dc4b16c98de9/BilibiliPurify.js)。但请注意，1.x 版本将不会被继续维护。***

## 🔍 安装方式
- 安装 [Tampermonkey 插件](https://www.tampermonkey.net/)
- 点击此处[安装脚本](https://greasyfork.org/zh-CN/scripts/554780-bilibili-purify) 或 [下载](./BilibiliPurify.js)并手动导入

## 📕 开源许可证
[MIT License](./LICENSE)

## 🤔 反馈或建议
欢迎提交 [Issue](https://github.com/RevenLiu/BilibiliPurify/issues)
