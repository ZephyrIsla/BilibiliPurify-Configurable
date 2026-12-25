// ==UserScript==
// @name         Bilibili Purify (Configurable)
// @name:zh-CN   Bilibili纯粹化（可配置版）
// @namespace    https://github.com/RevenLiu
// @version      2.1.0.2
// @description  一个用于Bilibili平台的篡改猴脚本。以一种直接的方式抵抗商业化平台对人类大脑的利用。包含重定向首页、隐藏广告、隐藏推荐视频、隐藏评论区等功能，削弱平台/媒体对你心理的操控，恢复你对自己注意力和思考的主导权。
// @description:zh-CN  【可配置版】Bilibili 纯粹化：原 2.1.0 全部净化功能 + 按主题分类的开关面板（悬浮齿轮 / 油猴菜单打开），逐条开启关闭，设置持久保存
// @author       RevenLiu
// @license      MIT
// Copyright (c) 2025 Reven
// https://github.com/RevenLiu/BilibiliPurify
//
// 本项目采用 MIT 许可证发布。使用、修改和再分发请遵守
// LICENSE 文件中的许可条款。
// 为尊重原作者及方便用户追溯项目来源，衍生版本请保留
// 原始版权声明、作者信息及原项目链接；修改者可注明：
// RevenLiu (modified by ZephyrIsla)
// @icon         https://raw.githubusercontent.com/RevenLiu/BilibiliPurify/main/Icon.png
// @homepage     https://github.com/ZephyrIsla/BilibiliPurify-Configurable
// Modified edition: 可配置版（分类设置面板 + 逐项开关），基于 BilibiliPurify 2.1.0 修改；原作者 RevenLiu
// @supportURL   https://github.com/ZephyrIsla/BilibiliPurify-Configurable/issues
// @match        https://www.bilibili.com/
// @match        https://www.bilibili.com/?*
// @match        https://www.bilibili.com/*
// @match        https://search.bilibili.com/*
// @match        https://space.bilibili.com/*
// @match        https://message.bilibili.com/*
// @match        https://t.bilibili.com/*
// @match        https://live.bilibili.com/*
// @match        https://link.bilibili.com/*
// @match        https://account.bilibili.com/*
// @match        https://passport.bilibili.com/*
// @match        https://pay.bilibili.com/*
// @match        https://music.bilibili.com/*
// @match        https://member.bilibili.com/*
// @grant        GM_addStyle
// @grant        GM_xmlhttpRequest
// @grant        GM_registerMenuCommand
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_addValueChangeListener
// @grant        unsafeWindow
// @connect      www.bilibili.com
// @connect      live.bilibili.com
// @run-at       document-start
// ==/UserScript==

(function() {
    'use strict';

    const __AUTHOR__   = 'RevenLiu';
    const __HOMEPAGE__ = 'https://github.com/RevenLiu/BilibiliPurify';
    const __LICENSE__  = 'MIT';
    const __VERSION__  = '2.1.0-config.2';

    // ===================== 可配置版：设置层 / 分类面板（Modified by WorkBuddy） =====================
    // 设计：
    //   - 原脚本的全部功能默认开启，设置保存在 localStorage 的 bp_purify_config_v2（只存被改过的开关）
    //   - 隐藏 CSS 类开关：每个主题条目一个独立 <style>，点击即时显示/隐藏，无需刷新
    //   - JS 行为类开关：初始化时读取；标记「刷新」的需刷新页面后生效；搜索页的 3 个开关支持即时切换
    //   - 面板：右侧悬浮齿轮 + 油猴菜单命令打开，按主题分类，分组下逐条开关，支持搜索、分类全开/全关、全部开启/关闭、恢复默认
    const BP_SETTINGS_KEY = 'bp_purify_config_v2';
    const BP_LEGACY_HIDE_COURSE_KEY = 'bp_search_hide_course_cards';

    const BP_CATEGORIES = [
        { id: 'nav', label: '首页与导航' },
        { id: 'ads', label: '广告与推荐' },
        { id: 'social', label: '社交与数据' },
        { id: 'player', label: '播放器与弹幕' },
        { id: 'search', label: '搜索页' },
        { id: 'live', label: '直播页' },
        { id: 'pages', label: '其它页面' },
    ];

    const BP_FUNC_FEATURES = [
        // 首页与导航
        { id: 'home_redirect', cat: 'nav', label: '首页自动跳转到搜索页（拒绝算法首页）', desc: '访问 www.bilibili.com/ 时直接跳到搜索页；关闭后首页正常显示（刷新首页生效）' },
        { id: 'popular_redirect', cat: 'nav', label: '热度榜 /popular/ 跳转到搜索页', desc: '访问 /popular/ 时直接跳到搜索页；关闭后热度榜正常显示（刷新生效）' },
        { id: 'search_input_placeholder', cat: 'nav', label: '搜索框统一占位文字为「输入关键字搜索」并去掉 title', desc: '把顶栏搜索框的推荐关键字占位与 title 去掉' },
        { id: 'header_avatar_hide_fans', cat: 'nav', label: '顶部头像下拉面板隐藏「粉丝」一项', desc: '隐藏头像下拉统计里的粉丝数并按两项均分对齐' },

        // 社交与数据
        { id: 'clean_vip_username', cat: 'social', label: '昵称去除 VIP 彩色（视频页/空间/动态/直播/话题）', desc: '去掉昵称的大会员彩色样式，统一为普通文字色' },

        // 播放器与弹幕
        { id: 'video_auto_continuous_off', cat: 'player', label: '视频页取消自动连播', desc: '进入视频页/列表播放页时自动点击关闭「自动连播」开关' },
        { id: 'video_fix_scroll', cat: 'player', label: '修复播放页滚动（取消左右栏 sticky 固定）', desc: '把 .left-container / .right-container-inner 的 scroll-sticky 锁定取消' },
        { id: 'video_auto_close_danmaku', cat: 'player', label: '进入播放页自动关闭弹幕（不记忆开关）', desc: '每次进入视频/番剧播放页都点击关闭弹幕，不记住你的开关状态' },
        { id: 'video_follow_btn_simplify', cat: 'player', label: '关注按钮简化：隐藏关注数，只留「关注 / 已关注」', desc: '视频页关注按钮、关注引导里带数字/粉丝数的文本统一改为纯文字' },
        { id: 'video_hide_topic_tags', cat: 'player', label: '视频页隐藏话题/活动小标签（topic-tag / bgm-tag）', desc: '隐藏视频页播放器下方的话题标签、番剧标签' },
        { id: 'video_up_avatar_link', cat: 'player', label: 'UP 主头像链接从直播间改为个人空间', desc: '把 a.up-avatar 的 live 链接换成对应 UP 的空间链接' },
        { id: 'video_up_avatar_size', cat: 'player', label: '修复有头像框时 UP 主头像尺寸（40.8px → 48px）', desc: '带装扮的头像框下把 UP 主头像尺寸修正' },
        { id: 'bangumi_play_hide_info_text', cat: 'pages', label: '番剧播放页隐藏除「一起看」外的信息文字', desc: '番剧/放映室播放页 span.info-text 只保留「一起看」' },

        // 搜索页
        { id: 'search_fix_header_race', cat: 'search', label: '修复搜索页顶栏初始化竞态（顶栏不显示问题）', desc: '在 B 站搜索页顶栏脚本之前挂占位函数，避免 initializeHeader 未定义导致顶栏不初始化' },
        { id: 'search_hide_irrelevant', cat: 'search', label: '隐藏搜索页无关/算法推荐视频（按关键词匹配标题、标签、简介、作者等）', desc: '用 B 站内置数据与视频页元数据判断搜索词是否相关，不相关的卡片自动隐藏（核心搜索净化）', live: true },
        { id: 'search_blur_covers', cat: 'search', label: '搜索页封面模糊防护（主动点「显示封面」才显示）', desc: '默认给搜索页所有视频封面加模糊遮罩，点按钮显示单个封面；关闭时保留原「确认直接看封面」弹窗', live: true },
        { id: 'search_hide_course', cat: 'search', label: '隐藏搜索页全部课程视频卡片', desc: '自动隐藏搜索页里的课程/课堂卡片；兼容原来的 bp_search_hide_course_cards 设置', live: true },
        { id: 'search_clean_social_stats', cat: 'search', label: '清理搜索页排序按钮里的粉丝数/等级/点赞等，并抹掉关注数文字', desc: '隐藏「粉丝数/等级/点赞/评论/最多播放…」排序按钮，清理用户卡片上的粉丝/视频数与标题里的统计文字' },

        // 直播页
        { id: 'live_chat_remove_colors', cat: 'live', label: '直播聊天框去除彩色气泡与彩色昵称', desc: '移除聊天项的彩色背景和昵称彩色样式' },
        { id: 'live_chat_normalize_danmaku', cat: 'live', label: '直播聊天框特殊弹幕改为普通白色滚动弹幕', desc: '非标准弹幕（礼物/高亮等）统一改为白色滚动弹幕并随机顶部位置' },
        { id: 'live_chat_brush_prompt', cat: 'live', label: '直播聊天框移除进场提示占位（with-brush-prompt）', desc: '去掉 #chat-history-list 的 with-brush-prompt，避免进场提示挤压聊天区' },
        { id: 'live_home_remove_player', cat: 'live', label: '直播首页删除顶部推荐播放器 video', desc: '直播首页 .player-ctnr 里的 video 元素直接移除' },
        { id: 'live_banner_style', cat: 'live', label: '直播分区页横幅改为无图纯色样式', desc: '直播分区/英雄联盟/吃鸡分区页的横幅 class 改为 no_pic + bg-bright-filter' },

        // 其它页面（空间 / 私信 / 番剧信息页 / 专栏 / 动态）
        { id: 'message_hide_social_tabs', cat: 'pages', label: '私信页隐藏「回复我的 / 收到的赞 / @ 我的」入口', desc: 'message.bilibili.com 左侧消息分类只保留其余项' },
        { id: 'space_hide_stat_icons', cat: 'pages', label: '空间 / 稍后再看列表隐藏播放、弹幕、点赞、收听、浏览图标', desc: '隐藏空间页面与稍后再看播放页列表条目底部的统计数据图标' },
        { id: 'space_shadow_hide_social', cat: 'pages', label: '空间子页 shadow DOM 隐藏关注/粉丝/点赞/等级/会员', desc: '向 bili-user-profile 的 shadowRoot 注入样式隐藏社交数据' },
        { id: 'space_hide_fans_collapse', cat: 'pages', label: '空间页隐藏「粉丝」折叠栏', desc: '隐藏 vui 折叠面板中标题含「粉丝」的整块' },
        { id: 'space_remove_oldfan_style', cat: 'pages', label: '空间页去除关注按钮的「老粉」样式', desc: '去掉 .space-follow-btn.oldfan 的 oldfan class' },
        { id: 'bangumi_media_only_detail', cat: 'pages', label: '番剧信息页导航只保留「作品详情」', desc: '番剧/影视信息页顶部导航隐藏除「作品详情」外的其它 tab' },
        { id: 'bangumi_media_hide_related', cat: 'pages', label: '番剧信息页隐藏「相关视频」模块', desc: '隐藏标题为「相关视频」的整块模块' },
        { id: 'article_clean_column_reads', cat: 'pages', label: '专栏文集移除「xx 次阅读」文字', desc: '在文集目录中删除每条「N 次阅读」小字' },
        { id: 'dynamic_stats_flex_layout', cat: 'pages', label: '动态页个人统计改为横向均匀排布', desc: 'div.bili-dyn-my-info__stats 改为 flex 横向 space-around（配合隐藏粉丝项）' },
        { id: 'dynamic_remove_view_count', cat: 'pages', label: '动态 / opus 作者发布时间去掉浏览数', desc: '把「xx浏览」从发布时间文字里删掉' },
        { id: 'dynamic_avatar_size_fix', cat: 'pages', label: '动态 / opus 修复头像框下头像尺寸', desc: '把带头像框时被压小的头像恢复为 48/60px' },
    ];

    // 逐条隐藏样式功能（由构建脚本从原脚本 hideSelectors 的注释分组生成，外加两条专栏专用样式）
    /*__BP_CSS_FEATURES__*/
    const BP_CSS_FEATURES = [{"id":"css_1","cat":"nav","label":"信封红点","selectors":["div.red-num--message"]},{"id":"css_2","cat":"social","label":"视频页评论区","selectors":["#commentapp"]},{"id":"css_3","cat":"pages","label":"番剧页评论区","selectors":["#comment-body"]},{"id":"css_4","cat":"pages","label":"番剧放映室评论区","selectors":["#comment_module"]},{"id":"css_5","cat":"pages","label":"专栏评论区","selectors":["#comment-wrapper"]},{"id":"css_6","cat":"pages","label":"音频页评论区","selectors":["#song-comment","div.comment-wrap"]},{"id":"css_7","cat":"pages","label":"小黑屋评论区 · 小黑屋列表评论条数文字","selectors":["p.comment","div.bili-tabs.opus-tabs","div.bili-tabs__content","div.bili-tabs.dyn-tabs"]},{"id":"css_8","cat":"social","label":"文章内部评论区 · 文章内部评论按钮","selectors":["div.side-toolbar__action.comment"]},{"id":"css_9","cat":"social","label":"文章内部交互数值信息","selectors":["div.side-toolbar__action__text"]},{"id":"css_10","cat":"pages","label":"文章内部作者编号装扮","selectors":["div.opus-module-author__decorate"]},{"id":"css_11","cat":"social","label":"文章内作者头像框","selectors":["div[class=\"b-avatar__layer center\"][data-layer-tag=\"PENDENT_LAYER\"]","a[href$=\"reply\"]","a[href$=\"love\"]","a[href$=\"at\"]"]},{"id":"css_12","cat":"nav","label":"顶部栏回复、点赞、@按钮 · 顶部栏等级图标","selectors":["div.vip-item"]},{"id":"css_13","cat":"nav","label":"顶部栏左上首页下拉菜单三角标","selectors":["svg.trigger-arrow"]},{"id":"css_14","cat":"nav","label":"顶部栏大会员按钮","selectors":["div.vip-entry.right-entry__item","a[href*=\"account.bilibili.com/big\"]"]},{"id":"css_15","cat":"nav","label":"顶部栏游戏中心","selectors":["a[href*=\"game.bilibili.com/platform\"]"]},{"id":"css_16","cat":"nav","label":"顶部栏下载客户端按钮","selectors":["a[href*=\"app.bilibili.com/\"]"]},{"id":"css_17","cat":"nav","label":"顶部栏广告入口","selectors":["a.loc-entry"]},{"id":"css_18","cat":"nav","label":"老顶部栏个人头像对话框粉丝显示","selectors":["a.count-item[href$=\"fans\"]"]},{"id":"css_19","cat":"nav","label":"老顶部栏个人头像对话框等级","selectors":["div.level-content","div.bili-dyn-item__action"]},{"id":"css_20","cat":"social","label":"各类视频条底部按钮 · 视频页交互数值信息","selectors":["span.video-like-info.video-toolbar-item-text","span.video-coin-info.video-toolbar-item-text","span.video-fav-info.video-toolbar-item-text","span.video-share-info.video-toolbar-item-text","div.video-share-info.video-toolbar-item-text"]},{"id":"css_21","cat":"player","label":"视频页正在观看人数文字 · 视频页已装填弹幕文字","selectors":["div.bpx-player-video-info"]},{"id":"css_22","cat":"social","label":"视频页up主社交数值显示","selectors":["p.social"]},{"id":"css_23","cat":"social","label":"视频页up主会员图标","selectors":["span.user-label"]},{"id":"css_24","cat":"social","label":"视频页up主认证图标","selectors":["img.official-icon"]},{"id":"css_25","cat":"social","label":"视频页up主贝壳会员图标","selectors":["span.bili-avatar-nft-icon"]},{"id":"css_26","cat":"social","label":"视频页up主头像框","selectors":["div.bili-avatar-pendent-dom"]},{"id":"css_27","cat":"live","label":"视频页 UP 主头像直播状态","selectors":["div.live-mask","div.live-cycle"]},{"id":"css_28","cat":"social","label":"视频页面笔记点赞量","selectors":["div.note-like"]},{"id":"css_29","cat":"social","label":"视频页面笔记用户等级图标","selectors":["div.up-level-icon.svg-icon","div.up-level.svg-icon"]},{"id":"css_30","cat":"social","label":"视频页面笔记详情用户粉丝量","selectors":["div.up-fans"]},{"id":"css_31","cat":"social","label":"视频页面笔记详情交互数据显示","selectors":["span.tab-num"]},{"id":"css_32","cat":"pages","label":"稍后再看播放页列表播放数","selectors":["div.views"]},{"id":"css_33","cat":"social","label":"视频页播放量显示","selectors":["div.view.item"]},{"id":"css_34","cat":"social","label":"视频页弹幕量显示","selectors":["div.dm.item"]},{"id":"css_35","cat":"social","label":"视频页充电popup人数显示","selectors":["div.count-people"]},{"id":"css_36","cat":"social","label":"视频页列表/合集总播放量","selectors":["div.total-view"]},{"id":"css_37","cat":"social","label":"视频页老粉图标","selectors":["div.triple-oldfan-entry"]},{"id":"css_38","cat":"social","label":"视频页平台认证文字","selectors":["div.official-wrapper"]},{"id":"css_39","cat":"social","label":"播放器内弹幕点赞数量","selectors":["div.bpx-player-dm-tip-like-num"]},{"id":"css_40","cat":"social","label":"播放器内弹幕点赞图标","selectors":["span.bili-danmaku-x-liked-icon","span.bili-danmaku-x-high-icon"]},{"id":"css_41","cat":"player","label":"播放器内弹窗","selectors":["div.bpx-player-cmd-dm-wrap","div[class=\"icon-ctnr live-skin-normal-a-text\"]","div[class=\"icon-ctnr live-skin-normal-a-text not-hover\"]"]},{"id":"css_42","cat":"live","label":"直播页看过和点赞数 · 直播页人数列表","selectors":["div.rank-list-section"]},{"id":"css_43","cat":"live","label":"直播页大航海popup人数显示","selectors":["div[class=\"total flex\"]"]},{"id":"css_44","cat":"live","label":"直播页人员进入提示","selectors":["#brush-prompt"]},{"id":"css_45","cat":"live","label":"直播分区列表眼睛数值","selectors":["div[class*=\"Item_watched_wrap\"]","div[class*=\"Item_onlineCount\"]"]},{"id":"css_46","cat":"live","label":"直播页chat房管图标","selectors":["div.admin-icon.dp-i-block.p-relative.v-middle"]},{"id":"css_47","cat":"live","label":"直播页抽奖popup","selectors":["div.lottery-user-container"]},{"id":"css_48","cat":"live","label":"直播页up主认证图标","selectors":["div.blive-avatar-icons","div.blive-avatar-icon"]},{"id":"css_49","cat":"live","label":"直播页活动样式下方用户认证图标","selectors":[".activity-follow-face::after"]},{"id":"css_50","cat":"live","label":"直播页播放器上方栏活动入口按钮","selectors":["div.activity-gather-entry"]},{"id":"css_51","cat":"live","label":"直播页主播昵称下点赞数","selectors":["div.heat-index-scroll-wrapper.heat-index-scroll"]},{"id":"css_52","cat":"live","label":"直播页chat底部一起玩广告卡","selectors":["div.play-card-box"]},{"id":"css_53","cat":"live","label":"直播页播放效果评分弹窗","selectors":["div.research-container"]},{"id":"css_54","cat":"live","label":"直播页直播小队粉丝数","selectors":["div.fans-count"]},{"id":"css_55","cat":"live","label":"直播页chat位置卡片形提示框","selectors":["div.all-guide-cards","div.relocated-cards-area","div.bili-dyn-card-video__stat__item"]},{"id":"css_56","cat":"pages","label":"动态页视频播发量弹幕量显示 · 动态页自身粉丝数量显示","selectors":["a.bili-dyn-my-info__stat__item[href$=\"fans/fans\"]"]},{"id":"css_57","cat":"pages","label":"动态页自身等级图标","selectors":["div.info__icon"]},{"id":"css_58","cat":"pages","label":"动态页他人社交数据","selectors":["div.bili-user-profile-view__info__stats"]},{"id":"css_59","cat":"pages","label":"动态页他人大会员图标","selectors":["div.bili-user-profile-view__info__level","div.bili-user-profile-view__info__viplabel"]},{"id":"css_60","cat":"pages","label":"动态页他人头像认证图标","selectors":["span.bili-user-profile-view__avatar__icon","i.officialverify--0","i.officialverify--1"]},{"id":"css_61","cat":"pages","label":"动态页认证文字","selectors":["div.bili-user-profile-view__info__officialverify"]},{"id":"css_62","cat":"pages","label":"动态页话题社交数据","selectors":["div.bili-topic-item__cloud__desc","span.bili-video-card__stats--item"]},{"id":"css_63","cat":"search","label":"搜索页视频播放量弹幕量显示 · 搜索页番剧评分","selectors":["div.score.media-card-content-footer-score"]},{"id":"css_64","cat":"search","label":"搜索页直播眼睛数值","selectors":["div.bili-live-card__stats--item"]},{"id":"css_65","cat":"search","label":"搜索页等级图标","selectors":["svg.level-icon"]},{"id":"css_66","cat":"search","label":"搜索页账号验证图标","selectors":["span.bili-avatar-icon.bili-avatar-right-icon"]},{"id":"css_67","cat":"search","label":"搜索页游戏/课程/活动广告","selectors":["div.activity-game-list.i_wrapper.search-all-list"]},{"id":"css_68","cat":"search","label":"搜索页百大特殊遮罩","selectors":["div.bili-100-bg"]},{"id":"css_69","cat":"search","label":"搜索页百大特殊金人","selectors":["img.bili-100-img"]},{"id":"css_70","cat":"search","label":"搜索页大块品牌广告","selectors":["div.brand-ad-pic-card","div.media-info-datas"]},{"id":"css_71","cat":"pages","label":"番剧页评分及数值信息 · 番剧页承包榜","selectors":["div.media-sponsor-wrapper.clearfix"]},{"id":"css_72","cat":"pages","label":"番剧页点评","selectors":["div.bangumi-media"]},{"id":"css_73","cat":"pages","label":"番剧播放页评分","selectors":["div.mediainfo_mediaRating__C5uvV"]},{"id":"css_74","cat":"pages","label":"番剧播放页数值信息","selectors":["div.mediainfo_mediaDesc__jjRiB[style=\"margin-bottom:12px\"]"]},{"id":"css_75","cat":"pages","label":"番剧放映厅数值显示","selectors":["div.media-count"]},{"id":"css_76","cat":"pages","label":"番剧放映厅顶部栏广告","selectors":["a[href$=\"/relation/fans\"]","div.loc-mc-box","a.active.router-link-exact-active.nav-statistics__item.jumpable","div.nav-statistics__item"]},{"id":"css_77","cat":"pages","label":"个人主页导航栏 · 个人主页 关注者社交数据","selectors":["#follow","#fans"]},{"id":"css_78","cat":"pages","label":"个人主页等级图标 (视频页up主等级图标)","selectors":["a.level"]},{"id":"css_79","cat":"pages","label":"个人主页大会员图标","selectors":["div.vip"]},{"id":"css_80","cat":"pages","label":"个人空间头像直播状态","selectors":["a.live-ani"]},{"id":"css_81","cat":"pages","label":"个人主页粉丝勋章","selectors":["div.fans-medal"]},{"id":"css_82","cat":"pages","label":"个人主页充电数","selectors":["div.elec-status__count"]},{"id":"css_83","cat":"pages","label":"个人主页游戏","selectors":["div.game-section"]},{"id":"css_84","cat":"pages","label":"个人主页动态编号装扮","selectors":["div.bili-dyn-item__ornament"]},{"id":"css_85","cat":"pages","label":"个人主页头像大会员图标","selectors":["div[class=\"b-avatar__layer\"]"]},{"id":"css_86","cat":"pages","label":"个人空间右侧平台认证","selectors":["div.auth-section"]},{"id":"css_87","cat":"pages","label":"个人主页最近点赞视频列表","selectors":["div.like-section"]},{"id":"css_88","cat":"pages","label":"个人主页最近投币视频列表","selectors":["div.coin-section"]},{"id":"css_89","cat":"pages","label":"个人空间右侧视频预约人数","selectors":["#app > main > div.space-home > div.aside > div:nth-child(3) > div > div.aside-card__content > div > div.subscribe-section-warp > div > div.subscribe-item-subtitle > div","div[class=\"bili-avatar__layer\"]","span.toolbar-item__num"]},{"id":"css_90","cat":"pages","label":"私信页头像认证图标 · 专栏内部悬浮工具栏数值显示 · 专栏内部粉丝数","selectors":["span.fans","span.fans-num"]},{"id":"css_91","cat":"pages","label":"专栏内部文章数","selectors":["span.view:not(.item)","span.view-num:not(.item)"]},{"id":"css_92","cat":"pages","label":"专栏页专栏数据显示","selectors":["div.article-item__stats"]},{"id":"css_93","cat":"pages","label":"专栏内部作者等级","selectors":["span.level"]},{"id":"css_94","cat":"pages","label":"专栏内部作者勋章","selectors":["div.nameplate-holder"]},{"id":"css_95","cat":"pages","label":"专栏文集页面社交数据","selectors":["div.view:not(.item)","div[class=\"like\"]","div.reply"]},{"id":"css_96","cat":"pages","label":"专栏文集页面作者勋章图标","selectors":["img.nameplate","div.song-play-num"]},{"id":"css_97","cat":"pages","label":"音频页播放量 · 音频页收听/关注显示","selectors":["div.follow-num.clearfix"]},{"id":"css_98","cat":"pages","label":"音频页按钮数据显示","selectors":[".song-share > div","div.match-comment-wrap","div.action-module","div.topic-title.title-gap > span"]},{"id":"css_99","cat":"pages","label":"游戏赛事详情页评论区 · 话题页社交数据 · 话题页活动广告","selectors":["div.active-card","div.bili-dyn-item__interaction","li.v-popover-wrap.left-loc-entry"]},{"id":"css_100","cat":"pages","label":"迷你评论区/点赞文字 (包括动态页，话题页等) · 左上入口栏广告 · 视频页右侧小广告","selectors":["div.video-card-ad-small"]},{"id":"css_101","cat":"ads","label":"视频页右侧广告","selectors":["div.slide-ad-exp"]},{"id":"css_102","cat":"ads","label":"视频页视频推荐列表","selectors":["div.recommend-list-v1"]},{"id":"css_103","cat":"ads","label":"列表视频页推荐列表","selectors":["div.recommend-list-container"]},{"id":"css_104","cat":"ads","label":"视频页右侧底部广告","selectors":["div.ad-report.ad-floor-exp.right-bottom-banner"]},{"id":"css_105","cat":"ads","label":"视频页荣誉标识","selectors":["a.honor.item"]},{"id":"css_106","cat":"ads","label":"视频页活动","selectors":["div.activity-m-v1.act-end"]},{"id":"css_107","cat":"ads","label":"视频页左侧条形广告","selectors":["div.ad-report.strip-ad.left-banner"]},{"id":"css_108","cat":"ads","label":"视频页播放器下方条形广告","selectors":["div.activity-m-v1.act-now"]},{"id":"css_109","cat":"ads","label":"视频页音乐标签点击后视频推荐列表","selectors":["div._pcDetailCardList_0f3be_6"]},{"id":"css_110","cat":"ads","label":"热搜","selectors":["div.trending"]},{"id":"css_111","cat":"search","label":"搜索页封面播放器","selectors":["div.v-inline-player"]},{"id":"css_112","cat":"nav","label":"右上入口栏大会员","selectors":["a.right-entry__outside.right-entry--vip"]},{"id":"css_113","cat":"nav","label":"右上入口栏头像下拉菜单会员中心","selectors":["div.vip-entry-containter"]},{"id":"css_114","cat":"nav","label":"左上入口栏杂项","selectors":["a.default-entry"]},{"id":"css_115","cat":"nav","label":"左上入口栏下载客户端按钮","selectors":["a.download-entry.download-client-trigger"]},{"id":"css_116","cat":"nav","label":"左上入口栏首页下拉菜单","selectors":["div.v-popover.is-bottom-start"]},{"id":"css_117","cat":"nav","label":"左上入口栏首页箭头图标","selectors":["svg.mini-header__arrow"]},{"id":"css_118","cat":"ads","label":"视频结束推荐","selectors":["div.bpx-player-ending-related"]},{"id":"css_119","cat":"player","label":"关注引导 (视频内)","selectors":["div.bpx-player-top-left-follow"]},{"id":"css_120","cat":"player","label":"三连引导 (视频内)","selectors":["div.bili-danmaku-x-guide.bili-danmaku-x-show"]},{"id":"css_121","cat":"player","label":"投票弹幕 (视频内)","selectors":["div.bili-danmaku-x-vote.bili-danmaku-x-show"]},{"id":"css_122","cat":"player","label":"互动引导 (视频内)","selectors":["div.bili-danmaku-x-guide-all.bili-danmaku-x-guide.bili-danmaku-x-show"]},{"id":"css_123","cat":"player","label":"关联视频 (视频内)","selectors":["div.bili-danmaku-x-link.bili-danmaku-x-show"]},{"id":"css_124","cat":"player","label":"评分弹幕及小图片 (视频内)","selectors":["div.bili-danmaku-x-score.bili-danmaku-x-show","div.bili-danmaku-x-cmd-shrink.bili-danmaku-x-show"]},{"id":"css_125","cat":"player","label":"流畅度反馈弹窗 (视频内)","selectors":["div.bpx-player-qoeFeedback.bpx-player-qoeFeedback-score"]},{"id":"css_126","cat":"ads","label":"动态页面热搜","selectors":["div.bili-dyn-search-trendings"]},{"id":"css_127","cat":"ads","label":"剧播放页推荐列表","selectors":["div.recommend_wrap__PccwM"]},{"id":"css_128","cat":"pages","label":"剧播放页大会员广告","selectors":["div.paybar_container__WApBR"]},{"id":"css_129","cat":"pages","label":"剧播放页右侧大会员购买广告","selectors":["#pc-cashier-wrapper-normal","#pc-cashier-wrapper-wide","div.paybar_container__WApBR"]},{"id":"css_130","cat":"pages","label":"剧播放页播放器大会员购买广告","selectors":["#pc-cashier-wrapper-video"]},{"id":"css_131","cat":"pages","label":"剧播放页播放器大会员广告弹窗","selectors":["div.bpx-player-toast-wrap"]},{"id":"css_132","cat":"pages","label":"剧播放页播放器试看结束购买引导","selectors":["div.paywall_vipRightWrap__U6Tw3","div.paywall_btnItemWrap__s351D.paywall_bigBtn__6S6pz","div.paywall_rightBox__pFhO_"]},{"id":"css_133","cat":"live","label":"直播首页顶部播放器","selectors":["div.player-area-ctnr.border-box.p-relative.t-center"]},{"id":"css_134","cat":"live","label":"直播首页广告/公告/推荐","selectors":["div.grid-col-1.grid-col.v-top.dp-i-block","div.grid-col-3,grid-col,v-top,dp-i-block","div.flip-view p-relative.over-hidden.w-100"]},{"id":"css_135","cat":"live","label":"直播首页推荐直播","selectors":["div.recommend-area-ctnr","div.area-detail-ctnr.m-auto"]},{"id":"css_136","cat":"live","label":"直播页左上入口栏","selectors":["div.nav-items-ctnr.dp-i-block.v-middle"]},{"id":"css_137","cat":"live","label":"直播页左上入口栏更多按钮","selectors":["div.showmore-link.p-relative.f-left"]},{"id":"css_138","cat":"live","label":"直播页右上入口栏","selectors":["div.shortcuts-ctnr.h-100.f-left"]},{"id":"css_139","cat":"live","label":"直播页右上入口栏头像菜单","selectors":["div.user-panel.p-relative.border-box.none-select.panel-shadow"]},{"id":"css_140","cat":"live","label":"直播页横向礼物栏","selectors":["div.gift-panel.base-panel.live-skin-coloration-area.gift-corner-mark-ui"]},{"id":"css_141","cat":"live","label":"直播页电池立即充值文字","selectors":["div.recharge-ent-info"]},{"id":"css_142","cat":"live","label":"直播页大航海立即上船文字","selectors":["div.guard-ent-info"]},{"id":"css_143","cat":"live","label":"直播页超能理事会图标","selectors":["div.left-part-ctnr.vertical-middle.dp-table.section.p-relative.adaptive"]},{"id":"css_144","cat":"live","label":"直播页横向活动栏","selectors":["div.activity-gather-entry.activity-entry.s-activity-entry","div.rank-entry-play.rank-entries.hot-normal-area","div.gift-planet-entry"]},{"id":"css_145","cat":"live","label":"直播页观众列表排名图标","selectors":["div.rank"]},{"id":"css_146","cat":"live","label":"直播页观众列表贡献值","selectors":["div.score.live-skin-normal-text"]},{"id":"css_147","cat":"live","label":"直播页观众列表送礼引导文字","selectors":["div.need.live-skin-normal-text.opacity6","div.switch-box"]},{"id":"css_148","cat":"live","label":"直播页观众列表排行榜按钮","selectors":["div.tab-box"]},{"id":"css_149","cat":"live","label":"直播页观众列表粉丝勋章","selectors":["div.fans-medal.fans-medal-item"]},{"id":"css_150","cat":"live","label":"直播页观众列表等级勋章","selectors":["div.wealth-medal.wealth"]},{"id":"css_151","cat":"live","label":"直播页观众列表大航海头像框","selectors":["div.guard-frame"]},{"id":"css_152","cat":"live","label":"直播页观众列表榜前三显示","selectors":["div.top3.top3-3","i.rank-icon.rank-icon-1.v-middle","i.rank-icon.rank-icon-2.v-middle","i.rank-icon.rank-icon-3.v-middle","i.top1-rank-icon","i.top2-rank-icon","i.top3-rank-icon"]},{"id":"css_153","cat":"live","label":"直播页大航海","selectors":["div.item.live-skin-normal-text.dp-i-block.live-skin-separate-border.border-box.t-center.pointer.tab-item.opacity6"]},{"id":"css_154","cat":"live","label":"直播页 粉丝团 / 大航海购买页购买引导","selectors":["div.right-list.flex.small-right","div.subtitle.m-b-30.text-12.font-bold.lh-14","div.h-54.w-full.flex.items-center","div.right-list.flex","div.medal","div.fans-equity","div.m-b-50.m-t-30.h-22.flex.flex-row.items-center.border-rd-11.p-l-4.p-r-6","div.relation-rights-wrapper.relative.m-auto.box-border.max-w-423.border-rd-12.bg-white.p-12.p-t-20.relative.z-2.m-b-10","div.guard-bonus-wrapper.m-auto.m-b-12.box-border.max-w-423.border-rd-12.bg-white.p-12.p-t-20","div.platform-rights-wrapper.m-auto.box-border.max-w-423.border-rd-12.bg-white.p-12.p-b-0.p-t-20"]},{"id":"css_155","cat":"live","label":"直播页 粉丝团 / 大航海购买页成员榜大航海勋章","selectors":["div.rights"]},{"id":"css_156","cat":"live","label":"直播页 粉丝团 / 大航海购买页成员榜排名名次","selectors":["div.rank-icon"]},{"id":"css_157","cat":"live","label":"直播页 粉丝团 / 大航海购买页舰队权益购买引导","selectors":["div.m-t-16.flex.items-center.justify-center.text-14"]},{"id":"css_158","cat":"live","label":"直播页 粉丝团 / 大航海购买页舰队权益大航海图标","selectors":["div.m-r-5.h-26.w-26.bg-cover"]},{"id":"css_159","cat":"live","label":"直播页等级勋章","selectors":["div.wealth-medal-ctnr.fans-medal-item-target.dp-i-block.p-relative.v-middle"]},{"id":"css_160","cat":"live","label":"直播页粉丝勋章","selectors":["div.fans-medal-item-ctnr.fans-medal-item-target.dp-i-block.p-relative.v-middle"]},{"id":"css_161","cat":"live","label":"直播页聊天框装扮","selectors":["div.title-label.dp-i-block.p-relative.v-middle"]},{"id":"css_162","cat":"live","label":"直播页聊天框信息提示/互动引导","selectors":["div.chat-item.common-danmuku-msg.border-box","div.chat-item.convention-msg.border-box","div.chat-item.misc-msg.guard-buy","#combo-card","div.super-gift-item animation","div.welcome-section-bottom"]},{"id":"css_163","cat":"live","label":"直播页聊天框礼物提示","selectors":["div.content-ctnr.border-box.p-relative","div.base-bubble-wrapper.super-gift-bubbles","div.gift-anim-setting","div.gift-bubble-setting","div.chat-item.gift-item"]},{"id":"css_164","cat":"live","label":"直播页聊天框SC","selectors":["div.pay-note-setting","div.msg-bubble-setting","div.chat-item.danmaku-item.superChat-card-detail","div.pay-note-panel"]},{"id":"css_165","cat":"live","label":"直播页主播头像框","selectors":["div.blive-avatar-pendant"]},{"id":"css_166","cat":"live","label":"直播页播放器顶部移动式横幅广告","selectors":["div.announcement-wrapper.clearfix.no-select"]},{"id":"css_167","cat":"live","label":"直播页播放器左上小橙车提示","selectors":["div.shop-popover"]},{"id":"css_168","cat":"live","label":"直播页抽奖提示","selectors":["div.participation-box.bg-100.lottery-start","div.participation-box.bg-100.lottery-end"]},{"id":"css_169","cat":"live","label":"直播页播放器结束推荐","selectors":["div.web-player-ending-panel-recommendList"]},{"id":"css_170","cat":"live","label":"直播页播放器上贴纸","selectors":["div.sticker-item"]},{"id":"css_171","cat":"live","label":"直播页弹幕图标","selectors":["img.bili-danmaku-x-icon"]},{"id":"css_172","cat":"live","label":"直播页弹幕连击","selectors":["div.combo-danmaku"]},{"id":"css_173","cat":"live","label":"直播页中心横向广告","selectors":["div.flip-view.p-relative.over-hidden.w-100"]},{"id":"css_174","cat":"live","label":"直播页主播心愿提示","selectors":["div.gift-wish-card-root"]},{"id":"css_175","cat":"live","label":"直播页互动指令窗口","selectors":["#game-id"]},{"id":"css_176","cat":"live","label":"观赛直播页轮播广告","selectors":["div._root_bhaoj_2"]},{"id":"css_177","cat":"live","label":"直播分区页大型横向广告","selectors":["div.banner-ctn"]},{"id":"css_178","cat":"live","label":"直播分区页横幅广告","selectors":["div.index_flip-view-image-ctnr_ueRWr.index_ts-dot-4_afXVm","div.index_flip-view-titles_ILDY7"]},{"id":"css_179","cat":"live","label":"直播站点粉丝勋章页面顶部导航栏","selectors":["div.mini-vip.van-popover__reference","a.link.download-client-trigger.van-popover__reference","[href=\"//manga.bilibili.com?from=bill_top_mnav\"]","[href=\"//www.bilibili.com/match/home/\"]","[href=\"//show.bilibili.com/platform/home.html?msource=pc_web\"]","[href=\"//live.bilibili.com\"]","[href=\"https://game.bilibili.com/platform/\"]","[href=\"//www.bilibili.com/anime/\"]","div.channel-menu-mini","svg.navbar_pullup"]},{"id":"css_180","cat":"live","label":"直播页PK","selectors":["div.universal-pk-box"]},{"id":"css_article_info_bar","cat":"pages","label":"专栏文章信息栏：只保留发布时间（隐藏浏览/点赞/评论与多余分隔点）","css":".article-read-info span:not(.publish-text) {\n  display: none !important;\n}\n.article-read-info {\n  font-size: 0;\n}\n.article-read-info > * {\n  font-size: 13px;\n}"},{"id":"css_article_comment_toolbar","cat":"pages","label":"专栏侧边栏：隐藏评论入口工具项","selectors":[".side-toolbar .toolbar-item:has(.icon-comment)"]}];

    const BP_ALL_FEATURES = []
        .concat(BP_FUNC_FEATURES.map(f => Object.assign({ kind: 'func' }, f)))
        .concat(BP_CSS_FEATURES.map(f => Object.assign({ kind: 'css' }, f)));
    const BP_FEATURE_BY_ID = {};
    BP_ALL_FEATURES.forEach(f => { BP_FEATURE_BY_ID[f.id] = f; });

    const bpSettings = { features: {} };
    const bpRuntimeBaseline = {};
    const bpRuntime = { search: null };
    const bpPanelState = { el: null, fab: null, open: false, query: '', collapsed: {}, renderedOnce: false };

    function bpLS() {
        try { return window.localStorage; } catch (e) { return null; }
    }
    function isOn(id) {
        return bpSettings.features[id] !== false;
    }
    // 设置存储：Tampermonkey 的 GM 存储在同一脚本内跨所有 @match 子域（www / search / space / message / live …）和所有标签页共享；
    // 而 localStorage 按 origin 隔离（www 改的设置 space 读不到）——所以优先用 GM 存储，localStorage 只做无 GM 环境兜底 + 旧版迁移。
    function bpHasGMStorage() {
        try { return typeof GM_getValue === 'function' && typeof GM_setValue === 'function'; } catch (e) { return false; }
    }
    function bpSaveSettings() {
        const raw = JSON.stringify({ version: 2, features: bpSettings.features, updatedAt: Date.now() });
        try { if (bpHasGMStorage()) GM_setValue(BP_SETTINGS_KEY, raw); } catch (e) {}
        try { const ls = bpLS(); if (ls) ls.setItem(BP_SETTINGS_KEY, raw); } catch (e) {}
    }
    function bpReadSettingsRaw() {
        // 1) GM 全局存储（所有子域 / 所有标签页共享）
        try {
            if (bpHasGMStorage()) {
                const v = GM_getValue(BP_SETTINGS_KEY, null);
                if (v != null) {
                    if (typeof v === 'string') { if (v) return { raw: v, fromGM: true }; }
                    else { try { return { raw: JSON.stringify(v), fromGM: true }; } catch (e) {} }
                }
            }
        } catch (e) {}
        // 2) 当前子域的 localStorage（旧版本存的值 / 无 GM 环境兜底）
        try { const ls = bpLS(); if (ls) { const raw = ls.getItem(BP_SETTINGS_KEY); if (raw) return { raw, fromGM: false }; } } catch (e) {}
        return null;
    }
    function bpLoadSettings() {
        const got = bpReadSettingsRaw();
        let migrated = false;
        if (got && got.raw) {
            try {
                const parsed = JSON.parse(got.raw);
                if (parsed && parsed.features && typeof parsed.features === 'object') {
                    bpSettings.features = Object.assign({}, parsed.features);
                    // 旧版只存在本子域 localStorage 里的设置 → 迁移到 GM 全局存储，之后所有子域/所有标签页共用这一份
                    if (!got.fromGM && bpHasGMStorage()) migrated = true;
                }
            } catch (e) {}
        }
        // 兼容旧版搜索页「隐藏课程卡片」localStorage 设置
        if (bpSettings.features.search_hide_course === undefined) {
            try {
                const ls = bpLS();
                const old = ls ? ls.getItem(BP_LEGACY_HIDE_COURSE_KEY) : null;
                if (old === 'false') { bpSettings.features.search_hide_course = false; migrated = true; }
            } catch (e) {}
        }
        if (migrated) bpSaveSettings();
        BP_ALL_FEATURES.forEach(f => { bpRuntimeBaseline[f.id] = isOn(f.id); });
    }
    bpLoadSettings();

    // ---------- 隐藏样式的按项注入/移除（开关即时生效） ----------
    const bpCssStyleEls = new Map();
    let bpBaseStyleInjected = false;
    function bpFeatureCssText(f) {
        if (f.css) return f.css;
        return (f.selectors || []).map(sel => sel + ' {\n  display: none !important;\n}').join('\n');
    }
    function bpAttachStyle(el) {
        const parent = document.head || document.documentElement;
        if (parent) { parent.appendChild(el); return true; }
        const retry = () => {
            const p = document.head || document.documentElement;
            if (p) { try { p.appendChild(el); } catch (e) {} }
            else setTimeout(retry, 0);
        };
        setTimeout(retry, 0);
        return false;
    }
    function bpApplyCssFeature(id) {
        const f = BP_FEATURE_BY_ID[id];
        if (!f || f.kind !== 'css') return;
        let el = bpCssStyleEls.get(id) || null;
        if (isOn(id)) {
            if (!el) {
                el = document.createElement('style');
                el.setAttribute('data-bp-feature', id);
                bpCssStyleEls.set(id, el);
            }
            el.textContent = bpFeatureCssText(f);
            if (!el.parentNode) bpAttachStyle(el);
        } else if (el) {
            if (el.parentNode) el.parentNode.removeChild(el);
            bpCssStyleEls.delete(id);
        }
    }
    function bpInitStyleSystem() {
        BP_CSS_FEATURES.forEach(f => { if (isOn(f.id)) bpApplyCssFeature(f.id); });
    }
    const BP_ALWAYS_CSS = '.hide-social-btn { display: none !important; }\n';
    function bpInjectBaseStyle(stylesText) {
        if (bpBaseStyleInjected) return;
        bpBaseStyleInjected = true;
        const text = stylesText + '\n' + BP_ALWAYS_CSS + '\n' + BP_PANEL_CSS;
        try {
            if (typeof GM_addStyle === 'function') { GM_addStyle(text); return; }
        } catch (e) {}
        const el = document.createElement('style');
        el.id = 'bp-base-style';
        el.textContent = text;
        bpAttachStyle(el);
    }

    // ---------- 统一开关写入 ----------
    function bpApplyRuntimeFeature(id, val) {
        const s = bpRuntime.search;
        if (!s) return false;
        try {
            if (id === 'search_hide_course') { s.setHideCourse(val, true); return true; }
            if (id === 'search_blur_covers') { s.setBlur(val, true); return true; }
            if (id === 'search_hide_irrelevant') { s.setFilter(val, true); return true; }
        } catch (e) {}
        return false;
    }
    function bpSetFeature(id, enabled, opts) {
        const f = BP_FEATURE_BY_ID[id];
        if (!f) return;
        opts = opts || {};
        const val = !!enabled;
        if (isOn(id) === val) {
            if (!opts.silent) bpRenderPanel();
            return;
        }
        bpSettings.features[id] = val;
        bpSaveSettings();
        if (f.kind === 'css') {
            bpApplyCssFeature(id);
        } else {
            if (id === 'search_hide_course') {
                try { const ls = bpLS(); if (ls) ls.setItem(BP_LEGACY_HIDE_COURSE_KEY, val ? 'true' : 'false'); } catch (e) {}
            }
            if (f.live && !opts.skipRuntime) bpApplyRuntimeFeature(id, val);
        }
        if (!opts.silent) bpRenderPanel();
    }
    function bpBulkSet(predicate, enabled) {
        BP_ALL_FEATURES.forEach(f => {
            if (!predicate(f)) return;
            const val = !!enabled;
            if (isOn(f.id) === val) return;
            bpSettings.features[f.id] = val;
            if (f.kind === 'css') bpApplyCssFeature(f.id);
            else {
                if (f.id === 'search_hide_course') {
                    try { const ls = bpLS(); if (ls) ls.setItem(BP_LEGACY_HIDE_COURSE_KEY, val ? 'true' : 'false'); } catch (e) {}
                }
                if (f.live) bpApplyRuntimeFeature(f.id, val);
            }
        });
        bpSaveSettings();
        bpRenderPanel();
    }
    function bpResetDefaults() {
        bpSettings.features = {};
        try { const ls = bpLS(); if (ls) ls.setItem(BP_LEGACY_HIDE_COURSE_KEY, 'true'); } catch (e) {}
        BP_ALL_FEATURES.forEach(f => {
            if (f.kind === 'css') bpApplyCssFeature(f.id);
        });
        ['search_hide_course', 'search_blur_covers', 'search_hide_irrelevant'].forEach(id => bpApplyRuntimeFeature(id, true));
        bpSaveSettings();
        bpRenderPanel();
    }
    function bpPendingReloadIds() {
        return BP_FUNC_FEATURES.filter(f => !f.live && isOn(f.id) !== bpRuntimeBaseline[f.id]).map(f => f.id);
    }

    // ---------- 面板样式 ----------
    const BP_PANEL_CSS = `
        /* 左侧半隐藏圆形按钮：风格与 Bilibili-Evolved 侧边图标一致（26px 图标 + 8px padding），位于 BE 图标组正下方 */
        #bp-settings-fab {
            position: fixed !important;
            left: 0 !important;
            top: 50% !important;
            right: auto !important;
            bottom: auto !important;
            z-index: 2147483600 !important;
            width: 26px !important;
            height: 26px !important;
            padding: 8px !important;
            margin: 0 !important;
            border-radius: 50% !important;
            border: 0 !important;
            background: rgba(255, 255, 255, 0.72) !important;
            color: #888888 !important;
            box-shadow: none !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            cursor: pointer !important;
            opacity: 0.95 !important;
            box-sizing: content-box !important;
            transform: translateX(-50%) translateY(-50%) !important;
            transition: transform .3s ease-out, background-color .3s ease-out, color .3s ease-out !important;
            outline: none !important;
        }
        body.dark #bp-settings-fab, html[data-theme="dark"] #bp-settings-fab { background: rgba(51, 51, 51, 0.72) !important; color: #aaaaaa !important; }
        #bp-settings-fab:hover { transform: translateX(10%) translateY(-50%) scale(1.1) !important; background: #ffffff !important; color: #222222 !important; }
        body.dark #bp-settings-fab:hover, html[data-theme="dark"] #bp-settings-fab:hover { background: #333333 !important; color: #eeeeee !important; }
        #bp-settings-fab[aria-expanded="true"] { transform: translateX(18%) translateY(-50%) scale(1.1) !important; background: #ffffff !important; color: #00aeec !important; }
        body.dark #bp-settings-fab[aria-expanded="true"], html[data-theme="dark"] #bp-settings-fab[aria-expanded="true"] { background: #333333 !important; color: #00aeec !important; }
        #bp-settings-fab svg { width: 26px !important; height: 26px !important; display: block !important; pointer-events: none !important; }
        #bp-settings-panel {
            position: fixed !important;
            right: 62px !important;
            bottom: 48px !important;
            z-index: 2147483601 !important;
            width: 392px !important;
            max-width: calc(100vw - 24px) !important;
            max-height: min(82vh, 760px) !important;
            display: flex !important;
            flex-direction: column !important;
            box-sizing: border-box !important;
            background: var(--bp-menu-bg, #ffffff) !important;
            color: var(--bili-purify-text-main, #1a1a1a) !important;
            border: 1px solid var(--bp-menu-border, #e3e5e7) !important;
            border-radius: 14px !important;
            box-shadow: var(--bp-menu-shadow, 0 12px 32px rgba(0,0,0,.2)) !important;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif !important;
            font-size: 12.5px !important;
            line-height: 1.45 !important;
            text-align: left !important;
            overflow: hidden !important;
            margin: 0 !important;
            padding: 0 !important;
        }
        #bp-settings-panel[hidden] { display: none !important; }
        #bp-settings-panel * { box-sizing: border-box; }
        .bp-set-header {
            display: flex; align-items: center; justify-content: space-between; gap: 8px;
            padding: 12px 14px 10px; border-bottom: 1px solid var(--bp-menu-border, #e3e5e7);
            flex: 0 0 auto;
        }
        .bp-set-title { font-size: 14px; font-weight: 600; color: var(--bili-purify-text-main, #1a1a1a); display: flex; align-items: center; gap: 6px; }
        .bp-set-title .bp-set-sub {
            font-size: 10.5px; font-weight: 500; color: #00aeec; background: rgba(0, 174, 236, 0.12);
            border-radius: 999px; padding: 1px 7px; line-height: 1.6;
        }
        .bp-set-icon-btn {
            width: 26px; height: 26px; border-radius: 7px; border: none; background: transparent;
            color: var(--bili-purify-text-sub, #666); font-size: 16px; line-height: 1; cursor: pointer;
            display: inline-flex; align-items: center; justify-content: center; padding: 0;
        }
        .bp-set-icon-btn:hover { background: var(--bp-menu-item-hover, #f4f6f8); color: var(--bili-purify-text-main, #1a1a1a); }
        .bp-set-top { padding: 10px 12px 4px; flex: 0 0 auto; }
        .bp-set-search {
            width: 100%; height: 32px; border-radius: 8px; border: 1px solid var(--bili-purify-input-border, #e8e8e8);
            background: var(--bili-purify-input-bg, #fafafa); color: var(--bili-purify-text-main, #1a1a1a);
            padding: 0 10px; font-size: 12.5px; font-family: inherit; outline: none; margin: 0;
        }
        .bp-set-search:focus { border-color: #00aeec; }
        .bp-set-stats { margin-top: 6px; font-size: 11.5px; color: var(--bili-purify-text-sub, #666); display: flex; justify-content: space-between; gap: 8px; }
        .bp-set-stats b { color: #00aeec; font-weight: 600; }
        .bp-set-tabs {
            display: flex; gap: 6px; overflow-x: auto; padding: 8px 12px 6px; flex: 0 0 auto;
            scrollbar-width: thin; border-bottom: 1px solid var(--bp-menu-border, #e3e5e7);
        }
        .bp-set-tab {
            flex: 0 0 auto; border: 1px solid var(--bp-menu-border, #e3e5e7); background: transparent;
            color: var(--bili-purify-text-sub, #666); border-radius: 999px; padding: 2px 9px;
            font-size: 11.5px; line-height: 1.7; font-family: inherit; cursor: pointer; white-space: nowrap;
        }
        .bp-set-tab:hover { border-color: #00aeec; color: #00aeec; }
        .bp-set-list {
            flex: 1 1 auto; overflow-y: auto; overflow-x: hidden; padding: 4px 8px 8px;
            overscroll-behavior: contain; scrollbar-width: thin; min-height: 120px;
        }
        .bp-set-list::-webkit-scrollbar { width: 7px; }
        .bp-set-list::-webkit-scrollbar-thumb { background: rgba(128,128,128,.35); border-radius: 4px; }
        .bp-set-cat { margin: 2px 0 4px; }
        .bp-set-cat-head {
            display: flex; align-items: center; gap: 6px; padding: 8px 6px 6px;
            cursor: pointer; user-select: none; position: sticky; top: 0; z-index: 2;
            background: var(--bp-menu-bg, #ffffff);
        }
        .bp-set-cat-arrow { width: 12px; color: var(--bili-purify-text-sub, #666); font-size: 11px; flex: 0 0 auto; }
        .bp-set-cat-name { font-size: 12.5px; font-weight: 600; color: var(--bili-purify-text-main, #1a1a1a); white-space: nowrap; }
        .bp-set-cat-count { font-size: 11px; color: var(--bili-purify-text-hint, #999); white-space: nowrap; }
        .bp-set-cat-actions { margin-left: auto; display: inline-flex; gap: 4px; }
        .bp-set-cat-actions button {
            border: 1px solid var(--bp-menu-border, #e3e5e7); background: transparent; color: var(--bili-purify-text-sub, #666);
            border-radius: 5px; font-size: 10.5px; line-height: 1.5; padding: 1px 5px; cursor: pointer; font-family: inherit;
        }
        .bp-set-cat-actions button:hover { color: #00aeec; border-color: #00aeec; }
        .bp-set-items { padding: 0 0 4px; }
        .bp-set-item {
            display: flex; align-items: center; justify-content: space-between; gap: 10px;
            padding: 6px 6px 6px 12px; border-radius: 8px; transition: background-color .14s ease;
        }
        .bp-set-item:hover { background: var(--bp-menu-item-hover, #f4f6f8); }
        .bp-set-item.off .bp-set-item-label { color: var(--bili-purify-text-sub, #666); }
        .bp-set-item-info { min-width: 0; flex: 1 1 auto; }
        .bp-set-item-label {
            font-size: 12.5px; line-height: 1.45; color: var(--bili-purify-text-main, #1a1a1a);
            word-break: break-word; overflow-wrap: anywhere;
        }
        .bp-set-item .bp-config-switch { flex: 0 0 auto; }
        .bp-set-tag {
            display: inline-block; margin-left: 5px; padding: 0 4px; border-radius: 4px;
            font-size: 10px; line-height: 1.5; vertical-align: 1px; white-space: nowrap;
        }
        .bp-set-tag.live { color: #0099d4; background: rgba(0, 174, 236, 0.12); }
        .bp-set-tag.reload { color: #b57900; background: rgba(230, 162, 0, 0.14); }
        .bp-set-empty { padding: 26px 12px; text-align: center; color: var(--bili-purify-text-hint, #999); font-size: 12px; }
        .bp-set-footer {
            flex: 0 0 auto; padding: 9px 12px 10px; border-top: 1px solid var(--bp-menu-border, #e3e5e7);
            background: var(--bp-menu-item-hover, #f4f6f8);
        }
        .bp-set-footer-row { display: flex; flex-wrap: wrap; gap: 6px; }
        .bp-set-btn {
            flex: 1 1 auto; min-width: 66px; height: 28px; padding: 0 8px; border-radius: 7px;
            border: 1px solid var(--bp-menu-border, #e3e5e7); background: var(--bp-menu-bg, #ffffff);
            color: var(--bili-purify-text-main, #1a1a1a); font-size: 11.5px; font-family: inherit; cursor: pointer;
            white-space: nowrap;
        }
        .bp-set-btn:hover { border-color: #00aeec; color: #00aeec; }
        .bp-set-btn-primary { background: #00aeec; border-color: #00aeec; color: #ffffff; }
        .bp-set-btn-primary:hover { background: #23bdf5; border-color: #23bdf5; color: #ffffff; }
        .bp-set-btn-primary.has-pending { box-shadow: 0 0 0 2px rgba(0, 174, 236, 0.28); font-weight: 600; }
        .bp-set-hint { margin-top: 7px; font-size: 11px; line-height: 1.5; color: var(--bili-purify-text-sub, #666); }
        .bp-set-hint b { color: #b57900; }
        @media (max-width: 520px) {
            #bp-settings-panel { right: 8px !important; left: 8px !important; width: auto !important; bottom: 64px !important; max-height: 78vh !important; }
        }
    `;

    // ---------- 面板 DOM / 交互 ----------
    function bpEsc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    }
    function bpFeatureTip(f) {
        if (f.kind === 'func') return (f.desc ? f.desc + '\n' : '') + (f.live ? '点击即时生效 / 下一次进入对应页面也生效' : '改动后需刷新页面生效');
        if (f.css) return '附加样式规则（点击即时显示/隐藏）';
        return '隐藏选择器（点击即时显示/隐藏）：\n' + (f.selectors || []).join('\n');
    }
    function bpFeatureSearchBlob(f) {
        if (!f._bpSearch) {
            f._bpSearch = [f.label, f.desc || '', f.id, f.cat, (f.selectors || []).join(' '), f.css || ''].join(' ').toLowerCase();
        }
        return f._bpSearch;
    }
    function bpMatchQuery(f, q) { return bpFeatureSearchBlob(f).indexOf(q) !== -1; }

    function bpRenderTabs() {
        const tabsEl = bpPanelState.el && bpPanelState.el.querySelector('#bp-set-tabs');
        if (!tabsEl) return;
        tabsEl.innerHTML = BP_CATEGORIES.map(cat => {
            const all = BP_ALL_FEATURES.filter(f => f.cat === cat.id);
            return '<button type="button" class="bp-set-tab" data-bp-tab="' + cat.id + '">' + bpEsc(cat.label) + ' <span>' + all.filter(f => isOn(f.id)).length + '/' + all.length + '</span></button>';
        }).join('');
    }
    function bpRenderStats() {
        const statsEl = bpPanelState.el && bpPanelState.el.querySelector('#bp-set-stats');
        if (!statsEl) return;
        const total = BP_ALL_FEATURES.length;
        const onCount = BP_ALL_FEATURES.filter(f => isOn(f.id)).length;
        const pending = bpPendingReloadIds();
        statsEl.innerHTML = '<span>已开启 <b>' + onCount + '</b> / ' + total + ' 项</span>' +
            '<span>' + (pending.length ? '<b>' + pending.length + '</b> 项功能待刷新' : '全部已生效') + '</span>';
    }
    function bpRenderList() {
        const listEl = bpPanelState.el && bpPanelState.el.querySelector('#bp-set-list');
        if (!listEl) return;
        const q = (bpPanelState.query || '').trim().toLowerCase();
        let html = '';
        let totalShown = 0;
        BP_CATEGORIES.forEach(cat => {
            const all = BP_ALL_FEATURES.filter(f => f.cat === cat.id);
            const items = q ? all.filter(f => bpMatchQuery(f, q)) : all;
            if (!items.length) return;
            totalShown += items.length;
            const onCount = all.filter(f => isOn(f.id)).length;
            const collapsed = !q && !!bpPanelState.collapsed[cat.id];
            html += '<section class="bp-set-cat" data-cat="' + cat.id + '" id="bp-set-cat-' + cat.id + '">';
            html += '<div class="bp-set-cat-head" data-bp-cat-head="' + cat.id + '" role="button" tabindex="0">' +
                '<span class="bp-set-cat-arrow">' + (collapsed ? '▸' : '▾') + '</span>' +
                '<span class="bp-set-cat-name">' + bpEsc(cat.label) + '</span>' +
                '<span class="bp-set-cat-count">' + onCount + '/' + all.length + '</span>' +
                '<span class="bp-set-cat-actions">' +
                '<button type="button" data-bp-cat-all="' + cat.id + '" title="本分类全部开启">全开</button>' +
                '<button type="button" data-bp-cat-none="' + cat.id + '" title="本分类全部关闭">全关</button>' +
                '</span></div>';
            if (!collapsed) {
                html += '<div class="bp-set-items">';
                items.forEach(f => {
                    const on = isOn(f.id);
                    let tag = '';
                    if (f.kind === 'func') {
                        tag = '<span class="bp-set-tag ' + (f.live ? 'live' : 'reload') + '">' + (f.live ? '即时' : '刷新') + '</span>';
                    }
                    html += '<div class="bp-set-item' + (on ? '' : ' off') + '" data-id="' + f.id + '" data-cat="' + f.cat + '">' +
                        '<div class="bp-set-item-info"><div class="bp-set-item-label" title="' + bpEsc(bpFeatureTip(f)) + '">' + bpEsc(f.label) + tag + '</div></div>' +
                        '<button type="button" role="switch" aria-checked="' + (on ? 'true' : 'false') + '" aria-label="' + bpEsc(f.label) + '" class="bp-config-switch' + (on ? ' active' : '') + '" data-bp-toggle="' + f.id + '"></button>' +
                        '</div>';
                });
                html += '</div>';
            }
            html += '</section>';
        });
        if (!html) html = '<div class="bp-set-empty">没有匹配「' + bpEsc(bpPanelState.query) + '」的设置项</div>';
        listEl.innerHTML = html;
    }
    function bpRenderFooter() {
        const footerEl = bpPanelState.el && bpPanelState.el.querySelector('#bp-set-footer');
        if (!footerEl) return;
        const pending = bpPendingReloadIds();
        footerEl.innerHTML =
            '<div class="bp-set-footer-row">' +
            '<button type="button" class="bp-set-btn" data-bp-action="all-on">全部开启</button>' +
            '<button type="button" class="bp-set-btn" data-bp-action="all-off">全部关闭</button>' +
            '<button type="button" class="bp-set-btn" data-bp-action="reset-default">恢复默认</button>' +
            '<button type="button" class="bp-set-btn bp-set-btn-primary' + (pending.length ? ' has-pending' : '') + '" data-bp-action="reload">' + (pending.length ? '刷新页面生效（' + pending.length + '）' : '刷新页面') + '</button>' +
            '</div>' +
            '<div class="bp-set-hint">' + (pending.length
                ? '有 <b>' + pending.length + '</b> 项功能开关已改动，<b>刷新页面后生效</b>；隐藏样式类开关已即时生效。'
                : '隐藏/显示类开关即时生效；带「刷新」标记的功能开关需刷新页面生效（搜索页 3 项即时）。设置在所有 B 站子域 / 标签页统一生效。') +
            '</div>';
    }
    function bpRenderPanel() {
        if (!bpPanelState.el) return;
        bpRenderTabs();
        bpRenderList();
        bpRenderFooter();
        bpRenderStats();
    }
    function bpExpandCategory(catId) {
        delete bpPanelState.collapsed[catId];
    }
    function bpJumpToCategory(catId) {
        bpExpandCategory(catId);
        bpRenderList();
        const sec = bpPanelState.el && bpPanelState.el.querySelector('#bp-set-cat-' + catId);
        if (sec && sec.scrollIntoView) {
            try { sec.scrollIntoView({ block: 'start' }); } catch (e) {}
        }
    }
    function bpOnPanelClick(e) {
        e.stopPropagation();
        const t = e.target;
        if (!t || !t.closest) return;
        const closeBtn = t.closest('[data-bp-action="close"]');
        if (closeBtn) { bpClosePanel(); return; }
        const toggle = t.closest('[data-bp-toggle]');
        if (toggle) { bpSetFeature(toggle.getAttribute('data-bp-toggle'), toggle.getAttribute('aria-checked') !== 'true'); return; }
        const catAll = t.closest('[data-bp-cat-all]');
        if (catAll) { const cid = catAll.getAttribute('data-bp-cat-all'); bpBulkSet(f => f.cat === cid, true); return; }
        const catNone = t.closest('[data-bp-cat-none]');
        if (catNone) { const cid = catNone.getAttribute('data-bp-cat-none'); bpBulkSet(f => f.cat === cid, false); return; }
        const tab = t.closest('[data-bp-tab]');
        if (tab) { bpJumpToCategory(tab.getAttribute('data-bp-tab')); return; }
        const catHead = t.closest('[data-bp-cat-head]');
        if (catHead) {
            const cid = catHead.getAttribute('data-bp-cat-head');
            if (bpPanelState.collapsed[cid]) delete bpPanelState.collapsed[cid];
            else bpPanelState.collapsed[cid] = true;
            bpRenderList();
            return;
        }
        const act = t.closest('[data-bp-action]');
        if (act) {
            const a = act.getAttribute('data-bp-action');
            if (a === 'all-on') bpBulkSet(() => true, true);
            else if (a === 'all-off') bpBulkSet(() => true, false);
            else if (a === 'reset-default') bpResetDefaults();
            else if (a === 'reload') { try { location.reload(); } catch (err) {} }
        }
    }
    function bpOpenPanel(focusSearch) {
        if (!bpPanelState.el) return;
        bpPanelState.open = true;
        bpPanelState.el.hidden = false;
        if (bpPanelState.fab) bpPanelState.fab.setAttribute('aria-expanded', 'true');
        bpRenderPanel();
        if (focusSearch) {
            const inp = bpPanelState.el.querySelector('.bp-set-search');
            if (inp) { try { inp.focus({ preventScroll: true }); } catch (e) {} }
        }
    }
    function bpClosePanel() {
        if (!bpPanelState.el) return;
        bpPanelState.open = false;
        bpPanelState.el.hidden = true;
        if (bpPanelState.fab) bpPanelState.fab.setAttribute('aria-expanded', 'false');
    }
    function bpTogglePanel() {
        if (bpPanelState.open) bpClosePanel();
        else bpOpenPanel(false);
    }
    function bpOnDocClick(e) {
        if (!bpPanelState.open) return;
        if (bpPanelState.el && (bpPanelState.el.contains(e.target) || (bpPanelState.fab && bpPanelState.fab.contains(e.target)))) return;
        bpClosePanel();
    }
    function bpOnDocKeydown(e) {
        if (e.key === 'Escape' && bpPanelState.open) {
            try { e.stopPropagation(); e.preventDefault(); } catch (err) {}
            bpClosePanel();
        }
    }
    // 其它标签页 / 其它子域页面改了设置后：同步到本页并立即应用（CSS 即时；标「刷新」的功能会显示为待刷新）
    function bpApplyExternalSettings(raw) {
        if (raw == null || raw === '') return;
        let parsed = raw;
        try {
            if (typeof raw === 'string') parsed = JSON.parse(raw);
            if (!parsed || !parsed.features || typeof parsed.features !== 'object') return;
            bpSettings.features = Object.assign({}, parsed.features);
        } catch (err) { return; }
        BP_CSS_FEATURES.forEach(f => bpApplyCssFeature(f.id));
        ['search_hide_course', 'search_blur_covers', 'search_hide_irrelevant'].forEach(id => bpApplyRuntimeFeature(id, isOn(id)));
        if (bpPanelState.open) bpRenderPanel();
        else if (bpPanelState.el) bpRenderStats();
    }
    function bpOnStorage(e) {
        if (!e) return;
        if (e.key === BP_SETTINGS_KEY && e.newValue) {
            bpApplyExternalSettings(e.newValue);
        } else if (e.key === BP_LEGACY_HIDE_COURSE_KEY) {
            const next = e.newValue === null ? true : e.newValue !== 'false';
            if (isOn('search_hide_course') !== next) {
                bpSettings.features.search_hide_course = next;
                bpSaveSettings();
                bpApplyRuntimeFeature('search_hide_course', next);
                if (bpPanelState.open) bpRenderPanel();
            }
        }
    }

    // 入口按钮定位：BE（Bilibili-Evolved）的侧边图标组在左侧垂直居中（功能 + 设置两枚圆钮）；
    // 找到 .be-settings > .sidebar 就放到它正下方 12px，找不到（BE 未装 / 未渲染 / 被停用）则用「50% + 88px」兜底。
    function bpPositionFab() {
        const fab = bpPanelState.fab;
        if (!fab) return;
        let top = Math.round((window.innerHeight || 0) * 0.5 + 88);
        try {
            const beSidebar = document.querySelector('.be-settings > .sidebar');
            if (beSidebar) {
                const r = beSidebar.getBoundingClientRect();
                // 只有 BE 图标确实在左侧时才跟随（用户把 BE 面板停靠到右侧时我们仍固定在左侧）
                if (r.height > 0 && r.left < (window.innerWidth || 0) / 2) {
                    top = Math.round(r.bottom + 12 + 21); // 12px 间距 + 按钮半径 21px
                }
            }
        } catch (e) {}
        const h = window.innerHeight || 0;
        if (h > 0) top = Math.max(60, Math.min(h - 60, top));
        const val = top + 'px';
        if (fab.style.top !== val) fab.style.setProperty('top', val, 'important');
    }
    function bpInitPanel() {
        if (bpPanelState.el) return;
        if (!document.body) { setTimeout(bpInitPanel, 20); return; }
        const fab = document.createElement('button');
        fab.type = 'button';
        fab.id = 'bp-settings-fab';
        fab.title = 'Bilibili 纯粹化设置';
        fab.setAttribute('aria-label', '打开 Bilibili 纯粹化设置面板');
        fab.setAttribute('aria-expanded', 'false');
        fab.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>';
        const panel = document.createElement('div');
        panel.id = 'bp-settings-panel';
        panel.hidden = true;
        panel.setAttribute('role', 'dialog');
        panel.setAttribute('aria-label', 'Bilibili 纯粹化设置');
        panel.innerHTML =
            '<div class="bp-set-header">' +
            '<div class="bp-set-title">Bilibili 纯粹化 <span class="bp-set-sub">可配置版</span></div>' +
            '<button type="button" class="bp-set-icon-btn" data-bp-action="close" title="关闭 (Esc)" aria-label="关闭设置面板">×</button>' +
            '</div>' +
            '<div class="bp-set-top">' +
            '<input type="search" class="bp-set-search" placeholder="搜索设置项…（名称 / 选择器）" aria-label="搜索设置项" autocomplete="off" spellcheck="false">' +
            '<div class="bp-set-stats" id="bp-set-stats"></div>' +
            '</div>' +
            '<div class="bp-set-tabs" id="bp-set-tabs"></div>' +
            '<div class="bp-set-list" id="bp-set-list"></div>' +
            '<div class="bp-set-footer" id="bp-set-footer"></div>';
        document.body.appendChild(fab);
        document.body.appendChild(panel);
        bpPanelState.fab = fab;
        bpPanelState.el = panel;

        fab.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            bpTogglePanel();
        });
        panel.addEventListener('click', bpOnPanelClick);
        panel.addEventListener('keydown', function (e) { e.stopPropagation(); });
        panel.addEventListener('keyup', function (e) { e.stopPropagation(); });
        const searchInput = panel.querySelector('.bp-set-search');
        searchInput.addEventListener('input', function () {
            bpPanelState.query = searchInput.value || '';
            bpRenderList();
        });
        document.addEventListener('click', bpOnDocClick, true);
        document.addEventListener('keydown', bpOnDocKeydown, true);
        if (bpPanelState.renderedOnce) bpRenderPanel();
        bpPanelState.renderedOnce = true;
        bpPositionFab();
        window.addEventListener('resize', bpPositionFab);
        if (!bpPanelState.posTimer) bpPanelState.posTimer = setInterval(bpPositionFab, 1500);
    }
    window.addEventListener('storage', bpOnStorage);
    // GM 全局存储变更（任意子域 / 任意标签页改了开关）→ 本页即时同步
    try {
        if (typeof GM_addValueChangeListener === 'function') {
            GM_addValueChangeListener(BP_SETTINGS_KEY, function (name, oldValue, newValue, remote) {
                if (remote === false) return;
                bpApplyExternalSettings(newValue);
            });
        }
    } catch (e) {}
    try {
        if (typeof GM_registerMenuCommand === 'function') {
            GM_registerMenuCommand('Bilibili 纯粹化：打开设置面板', function () {
                if (!bpPanelState.el) bpInitPanel();
                if (bpPanelState.open) bpClosePanel(); else bpOpenPanel(false);
            });
        }
    } catch (e) {}
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bpInitPanel, { once: true });
    } else {
        bpInitPanel();
    }
    // =================== 可配置设置层结束 ===================


    
    try {
        console.info(
            `%c Bilibili 纯粹化 %c ${__VERSION__} · ${__AUTHOR__} `,
            'background:#00a1d6;color:#fff;border-radius:3px 0 0 3px;padding:2px 4px;font-weight:bold;',
            'background:#e7f5fb;color:#0a5b76;border-radius:0 3px 3px 0;padding:2px 4px;',
            `\n${__HOMEPAGE__} · ${__LICENSE__} License`
        );
    } catch (e) {
    }

    // 搜索页顶部栏初始化竞态修复：
    // B 站搜索页通过 <script async src="...bili-header.umd.js" onload="initializeHeader()">
    // 加载顶栏脚本，而 initializeHeader 定义在紧随其后的内联 <script> 中。
    // 若异步脚本先执行完，onload 会在 initializeHeader 定义前触发，导致
    // ReferenceError 且顶栏不再初始化。这里提前挂一个占位函数，待页面内联脚本
    // 定义真正的 initializeHeader 后再调用它。
    (function fixSearchHeaderInitRace() {
        if (window.location.hostname !== 'search.bilibili.com') return;
        if (!isOn('search_fix_header_race')) return;

        const pageWindow = (typeof unsafeWindow !== 'undefined' && unsafeWindow) ? unsafeWindow : window;
        if (typeof pageWindow.initializeHeader === 'function') return;

        let handled = false;
        const pendingInitializeHeader = function() {
            if (handled) return;
            handled = true;

            const callRealInitializeHeader = () => {
                const realInitializeHeader = pageWindow.initializeHeader;
                if (typeof realInitializeHeader === 'function' && realInitializeHeader !== pendingInitializeHeader) {
                    realInitializeHeader();
                    return true;
                }
                return false;
            };

            const retryUntilRealFunction = () => {
                if (callRealInitializeHeader()) return;
                let retries = 0;
                const timer = setInterval(() => {
                    if (callRealInitializeHeader() || ++retries > 50) {
                        clearInterval(timer);
                    }
                }, 20);
            };

            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', retryUntilRealFunction, { once: true });
            } else {
                retryUntilRealFunction();
            }
        };

        pageWindow.initializeHeader = pendingInitializeHeader;
    })();

    // 首页重定向逻辑
    if (isOn('home_redirect') && window.location.hostname === 'www.bilibili.com' && window.location.pathname === '/') {
        window.location.replace('https://search.bilibili.com/');
        return;
    }

    // 热度榜页重定向逻辑
    if (isOn('popular_redirect') && window.location.hostname === 'www.bilibili.com' && window.location.pathname.includes("/popular/")) {
        window.location.replace('https://search.bilibili.com/');
        return;
    }

    // 隐藏样式已改由顶部设置层的 BP_CSS_FEATURES 按开关动态注入（逐条可开关）

    // 相关样式
    const Styles = `
        :root {
            --bili-purify-bg: #ffffff;
            --bili-purify-bg-gradient: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
            --bili-purify-text-main: #1a1a1a;
            --bili-purify-text-sub: #666666;
            --bili-purify-text-hint: #999999;
            --bili-purify-input-bg: #fafafa;
            --bili-purify-input-border: #e8e8e8;
            --bili-purify-overlay: rgba(255, 255, 255, 0.95);
            --bili-purify-dialog-shadow: rgba(0, 0, 0, 0.15);
            --bili-purify-toggle-label: #61666d;
            --bp-menu-bg: #ffffff;
            --bp-menu-border: #e3e5e7;
            --bp-menu-shadow: 0 12px 32px rgba(0, 0, 0, 0.14), 0 2px 8px rgba(0, 0, 0, 0.06);
            --bp-menu-item-hover: #f4f6f8;
            --bp-menu-desc: #8a9099;
            --bp-switch-off: #c9ccd0;
            --bp-switch-on: #00aeec;
            --bp-trigger-hover: rgba(0, 0, 0, 0.05);
            --bp-trigger-active-bg: rgba(0, 174, 236, 0.1);
            --bp-dialog-overlay: rgba(0, 0, 0, 0.45);
        }

        [data-theme='dark'] {
            --bili-purify-bg: #18191c;
            --bili-purify-bg-gradient: linear-gradient(135deg, #2d2e32 0%, #18191c 100%);
            --bili-purify-text-main: #e7e9ed;
            --bili-purify-text-sub: #9499a0;
            --bili-purify-text-hint: #757a81;
            --bili-purify-input-bg: #2d2e32; /* 确保深色模式下输入框也是深色 */
            --bili-purify-input-border: #3d3e42;
            --bili-purify-overlay: rgba(24, 25, 28, 0.95);
            --bili-purify-dialog-shadow: rgba(0, 0, 0, 0.5);
            --bili-purify-toggle-label: #9499a0;
            --bp-menu-bg: #232529;
            --bp-menu-border: #35373c;
            --bp-menu-shadow: 0 16px 40px rgba(0, 0, 0, 0.55), 0 2px 8px rgba(0, 0, 0, 0.35);
            --bp-menu-item-hover: #2c2f34;
            --bp-menu-desc: #858b94;
            --bp-switch-off: #4a4d53;
            --bp-switch-on: #00aeec;
            --bp-trigger-hover: rgba(255, 255, 255, 0.08);
            --bp-trigger-active-bg: rgba(0, 174, 236, 0.16);
            --bp-dialog-overlay: rgba(0, 0, 0, 0.6);
        }

        /* 搜索页视频封面遮罩层 */
        .search-cover__mask {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.01);
            /* ↓修改这个来调节模糊度↓ */
            backdrop-filter: blur(10px);
            border-radius: 6px;
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 2;
            transition: opacity 0.2s;
            will-change: transform;
        }

        /* 搜索页视频封面显示按钮 */
        .search-cover__button {
            padding: 8px 16px;
            background: #00aeec;
            color: white;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-size: 14px;
            opacity: 0;
            transition: opacity 0.2s, background 0.2s;
            pointer-events: auto;
        }

        .search-cover__button.visible {
            opacity: 1;
        }

        .search-cover__button.mouse-in {
            background: #40c5f1;
        }
        
        /* 搜索页防护配置菜单 */
        .bp-config-container {
            display: flex;
            align-items: center;
            margin-left: auto;
            padding: 0 16px;
            list-style: none;
        }

        .bp-config-trigger {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            height: 32px;
            padding: 0 12px;
            background: transparent;
            border: 1px solid transparent;
            border-radius: 16px;
            color: var(--bili-purify-toggle-label);
            font-size: 14px;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
            cursor: pointer;
            transition: background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease;
        }

        .bp-config-trigger:hover {
            background-color: var(--bp-trigger-hover);
        }

        .bp-config-trigger.open {
            background-color: var(--bp-trigger-active-bg);
            color: #00aeec;
            border-color: rgba(0, 174, 236, 0.25);
        }

        .bp-config-trigger:focus-visible {
            outline: 2px solid #00aeec;
            outline-offset: 2px;
        }

        .bp-config-trigger-icon {
            width: 16px;
            height: 16px;
            flex: none;
        }

        .bp-config-trigger-label {
            user-select: none;
            white-space: nowrap;
        }

        .bp-config-chevron {
            width: 14px;
            height: 14px;
            flex: none;
            transition: transform 0.2s ease;
            opacity: 0.75;
        }

        .bp-config-trigger.open .bp-config-chevron {
            transform: rotate(180deg);
            opacity: 1;
        }

        .bp-config-menu {
            position: fixed;
            top: 0;
            left: 0;
            z-index: 1000;
            width: 304px;
            max-width: calc(100vw - 16px);
            box-sizing: border-box;
            background: var(--bp-menu-bg);
            border: 1px solid var(--bp-menu-border);
            border-radius: 12px;
            box-shadow: var(--bp-menu-shadow);
            color: var(--bili-purify-text-main);
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
            overflow: hidden;
            opacity: 0;
            visibility: hidden;
            transform: translateY(-6px) scale(0.98);
            transform-origin: top right;
            transition: opacity 0.18s ease, transform 0.18s ease, visibility 0.18s ease;
        }

        .bp-config-menu.open {
            opacity: 1;
            visibility: visible;
            transform: translateY(0) scale(1);
        }

        .bp-config-menu-header {
            padding: 14px 16px 11px;
            border-bottom: 1px solid var(--bp-menu-border);
        }

        .bp-config-menu-title {
            display: flex;
            align-items: center;
            gap: 8px;
            margin: 0;
            font-size: 14px;
            font-weight: 600;
            line-height: 1.4;
            color: var(--bili-purify-text-main);
        }

        .bp-config-menu-title-dot {
            width: 4px;
            height: 14px;
            border-radius: 2px;
            background: #00aeec;
            flex: none;
        }

        .bp-config-menu-subtitle {
            margin: 4px 0 0 12px;
            font-size: 12px;
            line-height: 1.5;
            color: var(--bp-menu-desc);
        }

        .bp-config-menu-body {
            padding: 8px;
        }

        .bp-config-item {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 14px;
            padding: 10px 10px;
            border-radius: 8px;
            transition: background-color 0.16s ease;
        }

        .bp-config-item:hover {
            background: var(--bp-menu-item-hover);
        }

        .bp-config-item-info {
            display: flex;
            flex-direction: column;
            gap: 3px;
            min-width: 0;
        }

        .bp-config-item-label {
            font-size: 13px;
            font-weight: 500;
            line-height: 1.4;
            color: var(--bili-purify-text-main);
        }

        .bp-config-item-desc {
            font-size: 11.5px;
            line-height: 1.45;
            color: var(--bp-menu-desc);
        }

        .bp-config-switch {
            position: relative;
            flex: none;
            width: 38px;
            height: 22px;
            padding: 0;
            border: none;
            border-radius: 11px;
            background-color: var(--bp-switch-off);
            cursor: pointer;
            transition: background-color 0.25s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .bp-config-switch::after {
            content: '';
            position: absolute;
            top: 2px;
            left: 2px;
            width: 18px;
            height: 18px;
            background-color: #ffffff;
            border-radius: 50%;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.28);
            transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .bp-config-switch.active {
            background-color: var(--bp-switch-on);
        }

        .bp-config-switch.active::after {
            transform: translateX(16px);
        }

        .bp-config-switch:focus-visible {
            outline: 2px solid #00aeec;
            outline-offset: 2px;
        }

        .bp-config-menu-footer {
            padding: 9px 16px 11px;
            border-top: 1px solid var(--bp-menu-border);
            font-size: 11.5px;
            line-height: 1.5;
            color: var(--bp-menu-desc);
            background: var(--bp-menu-item-hover);
        }

        /* 确认对话框样式 */
        .bp-confirm-overlay {
            position: fixed !important;
            top: 0 !important;
            left: 0 !important;
            width: 100vw !important;
            height: 100vh !important;
            box-sizing: border-box;
            padding: 16px;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            z-index: 10080 !important;
            margin: 0 !important;
            background-color: rgba(0, 0, 0, 0);
            transition: background-color 0.22s ease;
        }

        .bp-confirm-overlay.show {
            background-color: var(--bp-dialog-overlay);
        }

        .bp-confirm-overlay.closing {
            background-color: rgba(0, 0, 0, 0);
        }

        .bp-confirm-dialog {
            width: min(380px, calc(100vw - 32px));
            box-sizing: border-box;
            background: var(--bp-menu-bg);
            border: 1px solid var(--bp-menu-border);
            border-radius: 14px;
            box-shadow: var(--bp-menu-shadow);
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
            overflow: hidden;
            opacity: 0;
            transition: opacity 0.2s ease;
        }

        .bp-confirm-overlay.show .bp-confirm-dialog {
            opacity: 1;
        }

        .bp-confirm-overlay.closing .bp-confirm-dialog {
            opacity: 0;
        }

        .bp-confirm-body {
            padding: 22px 22px 16px;
        }

        .bp-confirm-title {
            margin: 0 0 8px;
            font-size: 16px;
            font-weight: 600;
            line-height: 1.45;
            color: var(--bili-purify-text-main);
        }

        .bp-confirm-message {
            margin: 0;
            font-size: 13px;
            line-height: 1.65;
            color: var(--bili-purify-text-sub);
        }

        .bp-confirm-actions {
            display: flex;
            justify-content: flex-end;
            gap: 10px;
            padding: 0 22px 20px;
        }

        .bp-confirm-btn {
            height: 34px;
            padding: 0 16px;
            border: 1px solid transparent;
            border-radius: 8px;
            font-size: 13px;
            font-weight: 500;
            font-family: inherit;
            cursor: pointer;
            transition: background-color 0.18s ease, color 0.18s ease, border-color 0.18s ease, transform 0.18s ease;
        }

        .bp-confirm-btn:active {
            transform: scale(0.97);
        }

        .bp-confirm-btn:focus-visible {
            outline: 2px solid #00aeec;
            outline-offset: 2px;
        }

        .bp-confirm-btn-cancel {
            background-color: transparent;
            border-color: var(--bp-menu-border);
            color: var(--bili-purify-text-sub);
        }

        .bp-confirm-btn-cancel:hover {
            background-color: var(--bp-menu-item-hover);
            color: var(--bili-purify-text-main);
        }

        .bp-confirm-btn-confirm {
            background-color: #00aeec;
            color: #ffffff;
        }

        .bp-confirm-btn-confirm:hover {
            background-color: #33bff0;
        }

        @keyframes fadeInText {
            from {
                opacity: 0;
                transform: translateY(-8px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
    `;

    
    // 注入基础样式 + 按开关注入隐藏样式
    bpInjectBaseStyle(Styles);
    bpInitStyleSystem();

    console.log('[Bilibili纯粹化·可配置] 样式已注入（隐藏规则 ' + BP_CSS_FEATURES.filter(f => isOn(f.id)).length + ' / ' + BP_CSS_FEATURES.length + ' 项开启）');

    // 监听 B 站原生主题切换
    function watchTheme() {
        const themeLink = document.getElementById('__css-map__');
        const updateTheme = () => {
            if (!themeLink) return;
            const isDark = themeLink.href.includes('dark.css');
            document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
        };

        if (themeLink) {
            updateTheme();
            // 监听 href 属性变化
            const observer = new MutationObserver(updateTheme);
            observer.observe(themeLink, { attributes: true, attributeFilter: ['href'] });
        } else {
            setTimeout(watchTheme, 500);
        }
    }
    watchTheme();

    // 辅助函数 - 获取范围内随机整数
    function getRandomInt(min, max) {
        min = Math.ceil(min);
        max = Math.floor(max);
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    /**
     * 自动检测并删除指定元素的特定 Class
     * @param {string} selector - CSS 选择器
     * @param {string} classToRemove - 需要移除的类名
     */
    function observeAndRemoveClass(selector, classToRemove) {
        const processElements = () => {
            const elements = document.querySelectorAll(selector);
            elements.forEach(el => {
                if (el.classList.contains(classToRemove)) {
                    el.classList.remove(classToRemove);
                }
            });
        };

        processElements();

        const observer = new MutationObserver((mutations) => {
            mutations.forEach(() => {
                processElements();
            });
        });

        observer.observe(document, {
            childList: true,
            subtree: true
        });
    }

    /**
     * 自动检测并给指定元素的添加特定 Class
     * @param {string} selector - CSS 选择器
     * @param {string} classToAdd - 需要添加的类名
     */
    function observeAndAddClass(selector, classToAdd) {
        const processElements = () => {
            const elements = document.querySelectorAll(selector);
            elements.forEach(el => {
                if (!el.classList.contains(classToAdd)) {
                    el.classList.add(classToAdd);
                }
            });
        };

        processElements();

        const observer = new MutationObserver((mutations) => {
            mutations.forEach(() => {
                processElements();
            });
        });

        observer.observe(document, {
            childList: true,
            subtree: true
        });
    }

    /**
     * 自动检测并修改指定元素的 Style
     * @param {string} selector - CSS 选择器
     * @param {Object} stylesToApply - 样式对象
     */
    function observeAndApplyStyle(selector, stylesToApply) {
        const processElements = () => {
            const elements = document.querySelectorAll(selector);
            const styleKeys = Object.keys(stylesToApply);

            elements.forEach(el => {
                if (styleKeys.length === 0) {
                    if (el.getAttribute('style') !== null && el.getAttribute('style') !== "") {
                        el.style.cssText = "";
                    }
                } else {
                    styleKeys.forEach(key => {
                        if (el.style[key] !== stylesToApply[key]) {
                            el.style[key] = stylesToApply[key];
                        }
                    });
                }
            });
        };

        processElements();

        const observer = new MutationObserver((mutations) => {
            processElements();
        });

        observer.observe(document, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['style']
        });
    }

    /**
     * 监听并执行自定义逻辑
     * @param {string} selector - CSS 选择器
     * @param {function} callback - 找到元素后执行的回调函数
     */
    function observeAndExecute(selector, callback) {
        const processElement = (el) => {
            callback(el);

            const textObserver = new MutationObserver(() => {
                textObserver.disconnect();
                callback(el);
                textObserver.observe(el, { childList: true, characterData: true, subtree: true });
            });

            textObserver.observe(el, { childList: true, characterData: true, subtree: true });
        };

        const mainObserver = new MutationObserver((mutations) => {
            for (const mutation of mutations) {
                mutation.addedNodes.forEach(node => {
                    if (node.nodeType === 1) {
                        if (node.matches(selector)) processElement(node);
                        node.querySelectorAll(selector).forEach(el => processElement(el));
                    }
                });
            }
        });

        document.querySelectorAll(selector).forEach(el => processElement(el));
        mainObserver.observe(document, { childList: true, subtree: true });
    }

    //取消自动连播
    function autoContinuousOff(){
        let hasClicked = false; // 防止重复点击

        const observer = new MutationObserver(() => {
            // 查找自动连播容器
            const continuousBtn = document.querySelector('.continuous-btn');

            if (continuousBtn) {
                // 查找开启状态的按钮
                const switchBtnOn = continuousBtn.querySelector('.switch-btn.on');

                if (switchBtnOn && !hasClicked) {
                    hasClicked = true;
                    switchBtnOn.click();
                    console.log('[Bilibili纯粹化] 尝试关闭自动连播');

                    // 等待 500ms 后检查是否真的关闭了
                    setTimeout(() => {
                        const checkBtn = document.querySelector('.continuous-btn .switch-btn');
                        if (checkBtn && !checkBtn.classList.contains('on')) {
                            console.log('[Bilibili纯粹化] 自动连播已关闭');
                            observer.disconnect();
                        } else {
                            console.log('[Bilibili纯粹化] 自动连播关闭失败，继续尝试');
                            hasClicked = false; // 允许再次点击
                        }
                    }, 500);
                } else {
                    // 检查是否已经是关闭状态
                    const switchBtn = continuousBtn.querySelector('.switch-btn');
                    if (switchBtn && !switchBtn.classList.contains('on')) {
                        console.log('[Bilibili纯粹化] 已经是关闭状态');
                        observer.disconnect();
                    }
                }
            }
        });

        // 开始监听 DOM 变化
        observer.observe(document, {
            childList: true,
            subtree: true
        });

        // 10秒后停止检查
        setTimeout(() => observer.disconnect(), 10000);
    }

    // 修复播放页滚动
    function fixScroll() {
        const style = document.createElement('style');
        style.textContent = `
            .left-container.scroll-sticky, 
            .right-container-inner.scroll-sticky {
                position: static !important;
            }
        `;
        bpAttachStyle(style);

        const targets = ['div.left-container', 'div.right-container-inner'];

        const lockElement = (el) => {
            el.classList.remove('scroll-sticky');
            el.style.setProperty('position', 'static', 'important');

            // 冻结 style 属性
            const originalStyle = el.style;
            Object.defineProperty(el, 'style', {
                get: () => originalStyle,
                set: () => {}, // 拦截赋值
                configurable: false
            });

            // 拦截 setAttribute
            const rawSetAttribute = el.setAttribute;
            el.setAttribute = function(name) {
                if (name.toLowerCase() === 'style') return;
                rawSetAttribute.apply(this, arguments);
            };
        };

        const observer = new MutationObserver(() => {
            targets.forEach(selector => {
                const el = document.querySelector(selector);
                if (el && !el.dataset.locked) {
                    el.dataset.locked = "true";
                    lockElement(el);
                }
            });
        });

        observer.observe(document, {
            childList: true,
            subtree: true
        });
    }

    // 自动关闭弹幕
    const autoCloseDanmaku = () => {
        let executed = false;

        const tryClose = () => {
            if (executed) return;

            const container = document.querySelector('.bpx-player-dm-setting');
            const switchInput = document.querySelector('input.bui-danmaku-switch-input');

            if (container && switchInput && !container.classList.contains('disabled')) {
                switchInput.click();
                executed = true;
                console.log('[Bilibili纯粹化] 弹幕已关闭');
                observer.disconnect();
            } else if (container && container.classList.contains('disabled')) {
                executed = true;
                console.log('[Bilibili纯粹化] 弹幕已关闭');
                observer.disconnect();
            }
        };

        const observer = new MutationObserver(() => {
            tryClose();
        });

        observer.observe(document, {
            childList: true,
            subtree: true
        });

        tryClose();
    };


    // 视频页/列表播放页相关功能
    if (window.location.pathname.includes('/video/') || window.location.pathname.includes('/list/')) {
        if (isOn('video_auto_continuous_off')) autoContinuousOff();
        if (isOn('video_fix_scroll')) fixScroll();
        if (isOn('video_auto_close_danmaku')) autoCloseDanmaku();

        //关注按钮 关注数隐藏
        const hideSubAmount = () => {
            if (!isOn('video_follow_btn_simplify')) return;
            const targets = document.querySelectorAll(`
                .follow-btn.not-follow, 
                .follow-btn.following,
                .bpx-player-ending-functions-follow
            `);

            targets.forEach(container => {
                if (container.style.display === 'none') return;

                const isFollowing = container.classList.contains('following') || 
                                    container.classList.contains('bpx-state-disabled') ||
                                    container.innerText.includes('已关注');
                
                const targetText = isFollowing ? '已关注' : '关注';

                const walk = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, null, false);
                let node;
                
                while (node = walk.nextNode()) {
                    const trimmed = node.textContent.trim();
                    if (trimmed && trimmed !== targetText) {
                        // 只要包含“关注”字样或数字，就统一重写
                        if (trimmed.includes('关注') || /[\d.]+[万]?/.test(trimmed)) {
                            node.textContent = targetText;
                        }
                    }
                }
            });
        };

        const startObserver = () => {
            if (!document.body) {
                requestAnimationFrame(startObserver);
                return;
            }

            hideSubAmount();

            const observer = new MutationObserver((mutations) => {
                const shouldUpdate = mutations.some(m => 
                    m.type === 'childList' || m.type === 'characterData'
                );
                if (shouldUpdate) hideSubAmount();
            });

            observer.observe(document.body, {
                childList: true,
                subtree: true,
                characterData: true
            });
        };

        startObserver();


        // 隐藏特殊标签
        const hideSPTags = () => {
            if (!isOn('video_hide_topic_tags')) return;
            const selectors = ['div.topic-tag', 'div.bgm-tag'];

            selectors.forEach(selector => {
                const elements = document.querySelectorAll(selector);
                elements.forEach(el => {
                    if (el && el.parentElement) {
                        if(el.parentElement.style.display != 'none') el.parentElement.style.setProperty('display', 'none', 'important');
                    }
                });
            });
        };
        hideSPTags();

        const tagObserver = new MutationObserver((mutations) => {
            hideSPTags();
        });

        tagObserver.observe(document, {
            childList: true,
            subtree: true
        });

        if (isOn('clean_vip_username')) {
            observeAndApplyStyle('a.up-name.vip',{});
            observeAndRemoveClass('a.up-name.vip','vip');
            observeAndApplyStyle('a.name',{});
            observeAndApplyStyle('a.staff-name',{});
            observeAndApplyStyle('a.up-name',{color:'var(--text1)'});
        }

        //将头像的直播间链接换为空间
        if (isOn('video_up_avatar_link')) observeAndExecute('a.up-avatar', (el) => {
            if(el.getAttribute("href").includes("live")){
                el.setAttribute("href",document.querySelector('a.up-name').getAttribute("href"));
            }
        })

        //修复有头像框的头像大小
        if (isOn('video_up_avatar_size')) observeAndExecute('.bili-avatar', (el) => {
            if(el.style.width == '40.8px'){
                el.style.width = '48px';
                el.style.height = '48px';
                el.style.transform = 'translate(0px, 0px)';
            }
        })

    }

    //剧播放页相关功能
    if (window.location.pathname.includes('/bangumi/play') || window.location.pathname.includes('/watchroom/')) {
        if (isOn('video_fix_scroll')) fixScroll();
        if (isOn('video_auto_close_danmaku')) autoCloseDanmaku();

        const hideDataText = () => {
            if (!isOn('bangumi_play_hide_info_text')) return;
            const texts = document.querySelectorAll('span.info-text');
            if(!texts) return;
            texts.forEach(text => {
                if(text.textContent.trim() != "一起看"){
                    text.style.setProperty('display', 'none', 'important');
                }
            })
        };
        hideDataText();

        const startObserver = () => {
            if (!document.body) {
                setTimeout(startObserver, 10);
                return;
            }

            hideDataText();

            const observer = new MutationObserver(hideDataText);
            observer.observe(document.body, {
                childList: true,
                subtree: true
            });
        };

        startObserver()
    }

    //信息页
    if (window.location.hostname == ("message.bilibili.com")){
        const hideMessages = () => {
            if (!isOn('message_hide_social_tabs')) return;
            const items = document.querySelectorAll('div.message-sidebar__item-name');
            items.forEach(item => {
                const text = item.textContent.trim();
                if (text === "回复我的" || text === "收到的赞" || text === "@ 我的") {
                    item.parentElement?.style.setProperty('display', 'none', 'important');
                }
            });
        };

        hideMessages();

        const startObserver = () => {
            if (!document.body) {
                setTimeout(startObserver, 10);
                return;
            }

            hideMessages();

            // 启动观察者
            const observer = new MutationObserver(hideMessages);
            observer.observe(document.body, {
                childList: true,
                subtree: true
            });
        };

        startObserver()
    }

    // 空间页 / 稍后再看
    if (window.location.hostname == ("space.bilibili.com") || window.location.pathname.includes("/watchlater/list")){
        const hideViews = () => {
            if (!isOn('space_hide_stat_icons')) return;
            const danmakus = document.querySelectorAll('i.sic-BDC-danmu_square_line');
            danmakus.forEach(danmaku => {
                danmaku.parentElement?.style.setProperty('display', 'none', 'important');
            });
            const views = document.querySelectorAll('i.sic-BDC-playdata_square_line');
            views.forEach(view => {
                view.parentElement?.style.setProperty('display', 'none', 'important');
            });
            const thumbsups = document.querySelectorAll('i.sic-BDC-hand_thumbsup_line');
            thumbsups.forEach(thumbup => {
                thumbup.parentElement?.style.setProperty('display', 'none', 'important');
            })
            const headsetAudios = document.querySelectorAll('i.sic-BDC-headset_audio_line');
            headsetAudios.forEach(headsetAudio => {
                headsetAudio.parentElement?.style.setProperty('display', 'none', 'important');
            })
            const eyeIcons = document.querySelectorAll('i.sic-BDC-eye_browse_line')
            eyeIcons.forEach(eyeIcon => {
                eyeIcon.parentElement?.style.setProperty('display', 'none', 'important');
            })
        };

        const hideSocialDataForSubList = () => {
            if (!isOn('space_shadow_hide_social')) return;
            const hideStyle = `
                #follow, #fans, #like, #ov-icon, #ov, #level, #vip {
                    display: none !important;
                }
                #name {
                    color: var(--text1) !important;
                }
                `;

            const profile = document.querySelector('bili-user-profile');
            if(!profile) return;
            const shadow = profile.shadowRoot;
            if (shadow) {
                const sheet = new CSSStyleSheet();
                sheet.replaceSync(hideStyle);
                shadow.adoptedStyleSheets = [...shadow.adoptedStyleSheets, sheet];
            }
        }

        const hideFansCollapseList = () => {
            if (!isOn('space_hide_fans_collapse')) return;
            const headers = document.querySelectorAll('div.vui_collapse_item_header');
            if(!headers) return;
            headers.forEach(header => {
                if(header.textContent.trim().includes("粉丝")) {
                    header.parentElement?.style.setProperty('display', 'none', 'important');
                }
            })
        }

        hideViews();
        hideSocialDataForSubList();
        hideFansCollapseList();

        const startObserver = () => {
            if (!document.body) {
                setTimeout(startObserver, 10);
                return;
            }

            hideViews();
            hideSocialDataForSubList();
            hideFansCollapseList();

            const hvObserver = new MutationObserver(hideViews);
            hvObserver.observe(document.body, {
                childList: true,
                subtree: true
            });

            const hsObserver = new MutationObserver(hideSocialDataForSubList);
            hsObserver.observe(document.body, {
                childList: true,
                subtree: true
            });

            const hfObserver = new MutationObserver(hideFansCollapseList);
            hfObserver.observe(document.body, {
                childList: true,
                subtree: true
            });
        };

        startObserver();

        if (isOn('clean_vip_username')) {
            observeAndRemoveClass('span.bili-dyn-title__text','normal-vip-color');
            observeAndAddClass('span.bili-dyn-title__text','default');
            observeAndApplyStyle('a.bili-user-profile-view__info__uname',{});
            observeAndApplyStyle('a.relation-card-info__uname.vip',{});
            observeAndRemoveClass('a.relation-card-info__uname','vip');
            observeAndApplyStyle('a.relation-card-info__uname',{color:'var(--text1)'});
        }

        //关注按钮老粉样式
        if (isOn('space_remove_oldfan_style')) observeAndRemoveClass('.space-follow-btn.oldfan','oldfan')

    }

    // 番剧信息页
    if (window.location.pathname.includes('/bangumi/media/')){
        const hideCommentBtn = () => {
            if (!isOn('bangumi_media_only_detail')) return;
            const container = document.querySelector('ul[class="clearfix"]');
            if(!container) return;
            if(!container.childNodes) return;
            container.childNodes.forEach(li => {
                if(li.textContent.trim() != "作品详情") {
                    li.style.setProperty('display', 'none', 'important');
                }
            });
        };

        const hideRelatedVideos = () => {
            if (!isOn('bangumi_media_hide_related')) return;
            const titles = document.querySelectorAll('div.media-tab-module-title');
            if(!titles) return;
            titles.forEach(title => {
                if(title.textContent.trim() == "相关视频"){
                    title.parentElement?.style.setProperty('display', 'none', 'important');
                }
            })
        }

        hideRelatedVideos();
        hideCommentBtn();

        const startObserver = () => {
            if (!document.body) {
                setTimeout(startObserver, 10);
                return;
            }

            hideCommentBtn();
            hideRelatedVideos();

            // 启动观察者
            const cmtObserver = new MutationObserver(hideCommentBtn);
            cmtObserver.observe(document.body, {
                childList: true,
                subtree: true
            });

            const rvdObserver = new MutationObserver(hideRelatedVideos);
            rvdObserver.observe(document.body, {
                childList: true,
                subtree: true
            });
        };

        startObserver()
    }

    // 搜索页功能
    if (window.location.hostname == "search.bilibili.com") {

        const blockedKeywordsForBtn = ['粉丝数', '等级', '点赞', '评论', '最多播放', '最多收藏', '最多喜欢', '最多点击'];

        // .hide-social-btn 的隐藏样式已放入基础样式（BP_ALWAYS_CSS），这里不再内联注入

        // 核心清理函数
        const cleanBilibiliSearch = () => {
            if (!isOn('search_clean_social_stats')) return;
            // --- 隐藏按钮 ---
            const buttons = document.querySelectorAll('button.vui_button--tab');
            buttons.forEach(btn => {
                const shouldHide = blockedKeywordsForBtn.some(keyword => btn.textContent.includes(keyword));
                if (shouldHide) {
                    btn.classList.add('hide-social-btn');
                }
            });

            // --- 删除文字内容 ---
            const regex = /\d+(\.\d+)?[万亿]?\s*(人关注直播间|粉丝|点赞|条评论|个视频)/g;
            const residueRegex = /^[·\s\u00A0]+|[·\s\u00A0]+$/g;

            const selectors = '.text_ellipsis, .atc-info, .text2, [data-v-2532694c], [data-v-1d775126], [data-v-313a3d44]';
            document.querySelectorAll(selectors).forEach(el => {
                if (!el) return;

                // 清理 title 
                const oldTitle = el.getAttribute('title');
                if (oldTitle && regex.test(oldTitle)) {
                    el.setAttribute('title', oldTitle.replace(regex, '').replace(residueRegex, '').trim());
                }

                // 清理文本
                const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null, false);
                let node;
                while (node = walk.nextNode()) {
                    if (regex.test(node.nodeValue)) {
                        node.nodeValue = node.nodeValue.replace(regex, '').replace(residueRegex, '').trim();
                    }
                }

                if (el.children.length === 0 && (el.textContent.trim() === '·' || el.textContent.trim() === '')) {
                    el.textContent = '';
                }
            });

            // 综合栏用户粉丝数
            const userDescElements = document.querySelectorAll('p.user-video-desc');
            if (userDescElements.length > 0) {
                userDescElements.forEach(el => {
                    let htmlContent = el.innerHTML;

                    const fanCountRegex = /(粉丝|视频)：[\d\.万]+(\s·\s)?/;

                    if (fanCountRegex.test(htmlContent)) {
                        el.innerHTML = htmlContent.replace(fanCountRegex, '');
                    }
                });
            }
        };


        const startObserver = () => {
            const targetNode = document.body || document.documentElement;
            if (!targetNode) {
                setTimeout(startObserver, 50);
                return;
            }

            const observer = new MutationObserver(() => {
                window.requestAnimationFrame(cleanBilibiliSearch);
            });

            observer.observe(targetNode, {
                childList: true,
                subtree: true
            });

            cleanBilibiliSearch();
        };

        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', startObserver);
        } else {
            startObserver();
        }
    }

    // 专栏页
    if (window.location.pathname.includes('/read/')) {
        // 文章信息栏 / 侧栏评论入口的隐藏样式改为可配置 CSS 功能（css_article_info_bar / css_article_comment_toolbar）

        //文集页面 "xx次阅读"
        const cleanStrictly = () => {
            if (!isOn('article_clean_column_reads')) return;
            const candidates = document.querySelectorAll('.desc');

            candidates.forEach(container => {
                const subDivs = Array.from(container.querySelectorAll('div'));
                
                const hasColumnInfo = subDivs.some(d => d.textContent.includes('篇专栏'));
                const hasWordCount = subDivs.some(d => d.textContent.includes('个字'));
                
                if (hasColumnInfo || hasWordCount) {
                    subDivs.forEach(div => {
                        if (/^\d+次阅读$/.test(div.textContent.trim())) {
                            div.remove();
                        }
                    });
                }
            });
        };

        const observer = new MutationObserver((mutations) => {
            for (let mutation of mutations) {
                if (mutation.addedNodes.length) {
                    cleanStrictly();
                    break; 
                }
            }
        });

        observer.observe(document, {
            childList: true,
            subtree: true
        });
    }

    // 动态页
    if(window.location.hostname == "t.bilibili.com" || window.location.pathname.includes("/opus/")){
        if (isOn('clean_vip_username')) {
            observeAndApplyStyle('a.bili-user-profile-view__info__uname',{});
            observeAndRemoveClass('span.bili-dyn-title__text','normal-vip-color');
            observeAndAddClass('span.bili-dyn-title__text','default');
            observeAndApplyStyle('div.opus-module-author__name',{color:'var(--text1)'});
        }
        if (isOn('dynamic_stats_flex_layout')) observeAndApplyStyle('div.bili-dyn-my-info__stats',{display:'flex',justifyContent:'space-around'});

        if (isOn('dynamic_remove_view_count')) observeAndExecute('div.opus-module-author__pub__text', (el) => {
            if (el.textContent.includes('浏览')) {
                el.textContent = el.textContent.replace(/\s?\d+浏览/g, '').trim();
            }
        });

        if (isOn('dynamic_avatar_size_fix')) observeAndExecute('div.b-avatar__layer.center[data-layer-tag="AVATAR_LAYER"]', (el) => {
            //去除了头像框的头像
            if(el.style.width == '37.776px'){
                el.style.width = '48px';
                el.style.height = '48px';
            }

            //某些特殊的超大头像
            if(el.style.width == '76.8px'){
                el.style.width = '60px';
                el.style.height = '60px';
            }
        });
    }

    //话题页
    if(window.location.pathname.includes("/topic/")){
        if (isOn('clean_vip_username')) {
            observeAndRemoveClass('span.bili-dyn-title__text','normal-vip-color');
            observeAndApplyStyle('a.bili-user-profile-view__info__uname',{})
        }
    }



    // ==== 顶部栏功能 ====
    function removeAvatarPanelFans() {
        if (!isOn('header_avatar_hide_fans')) return;
        const texts = document.querySelectorAll("div.count-text");
        if(!texts) return;
        texts.forEach(text => {
            const countBox = text.parentElement;
            const panel = countBox?.parentElement;
            if (text.textContent.trim() == "粉丝" && countBox && panel) {
                countBox.style.setProperty('display', 'none', 'important');
                panel.style.display = 'flex';
                panel.style.justifyContent = 'space-around';
            }
        })
    }

    function startHeaderObserver() {
        if (!isOn('header_avatar_hide_fans')) return;
        if (!document.body) {
            setTimeout(startHeaderObserver, 10);
            return;
        }

        removeAvatarPanelFans();

        const observer = new MutationObserver(removeAvatarPanelFans);
        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    // 延后到 DOMContentLoaded，避免在 HTML 解析阶段监听全页面 DOM 变化
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', startHeaderObserver, { once: true });
    } else {
        startHeaderObserver();
    }
    // ====        ====

    
    
    // 直播间聊天框彩色背景/彩色名字/彩色名字/特殊弹幕移除功能
    function removeChatColors() {
        if (isOn('live_chat_remove_colors')) {
        // 查找所有带彩色背景的聊天项
        const colorfulChats = document.querySelectorAll('.chat-item.danmaku-item.has-bubble');
        
        colorfulChats.forEach(chat => {
            // 移除 style 属性以去掉背景颜色
            if (chat.hasAttribute('style')) {
                chat.removeAttribute('style');
            }
        });

        //移除用户名字颜色
        const userNames = document.querySelectorAll('span.user-name.v-middle.pointer.open-menu');
        userNames.forEach(name => {
            if(name.style.color !== '#ffffff'){
                name.setAttribute('style', '');
            }
        })



        }
        if (!isOn('live_chat_normalize_danmaku')) return;
        //修改特殊弹幕
        const regularDanmakuClassname = 'bili-danmaku-x-dm bili-danmaku-x-roll bili-danmaku-x-show';
        // 标准弹幕style
        const regularDanmakuStyle = `--opacity: 1; --fontSize: 25px; --fontFamily: SimHei, "Microsoft JhengHei", Arial, Helvetica, sans-serif; --fontWeight: bold; --color: #ffffff; --textShadow: 1px 0 1px #000000,0 1px 1px #000000,0 -1px 1px #000000,-1px 0 1px #000000; --display: none; --offset: 1275px; --translateX: -1387px; --duration: 9.5s; --top: 0px;`;
        const whiteColorHex = '#ffffff';
        const MAX_TOP_PIXELS = 200; // 特殊弹幕替换滚动顶部随机距离范围上限
        const MIN_TOP_PIXELS = 0;   // 特殊弹幕替换滚动顶部随机距离范围下限
        // 所有不需要处理（非特殊弹幕）的类名集合
        const standardClassnames = new Set([
            regularDanmakuClassname,
            'bili-danmaku-x-dm bili-danmaku-x-roll',    // preparingDanmakuClassname
            'bili-danmaku-x-dm',                       // offScreenDanmakuClassname
            'bili-danmaku-x-dm-rotate',                // danmakuRotateClassname
            'bilibili-combo-danmaku-container'         // comboDanmakucontainerClassname
        ]);

        const danmakuContainer = document.querySelector('.danmaku-item-container');
        if (!danmakuContainer) return;

        const danmakus = danmakuContainer.childNodes;

        danmakus.forEach(danmaku => {
            if (danmaku.nodeType !== 1 || !danmaku.style) return; 

            const currentClassName = danmaku.className;
            const isStandardClass = standardClassnames.has(currentClassName);
            const currentColor = danmaku.style.getPropertyValue('--color').trim();

            //修改非白色弹幕的颜色
            if (isStandardClass && currentColor !== whiteColorHex) {
                //console.log(`[Bilibili纯粹化-调试] [滚动非白色弹幕] ${danmaku.textContent}, 类名:${currentClassName}, 颜色:${currentColor}`);
                // 修改颜色
                danmaku.style.setProperty('--color', whiteColorHex);
            }

            //修改非滚动弹幕的类型
            if (!isStandardClass) {
                //console.log(`[Bilibili纯粹化-调试] [非滚动弹幕] ${danmaku.textContent}, 原始类名:${currentClassName}, 颜色:${currentColor}`);
                // 修改类名并给予随机顶部距离
                danmaku.className = regularDanmakuClassname;
                danmaku.setAttribute('style',regularDanmakuStyle);
            const randomTop = getRandomInt(MIN_TOP_PIXELS, MAX_TOP_PIXELS);
                danmaku.style.setProperty('--top', `${randomTop}px`);
            }
        });
    }

    // 监听直播间聊天框的动态变化
    function initLiveChatObserver() {
        if (!isOn('live_chat_remove_colors') && !isOn('live_chat_normalize_danmaku')) return;
        // 等待聊天框容器加载
        const checkChatContainer = setInterval(() => {
            const chatContainer = document.querySelector('#chat-items');
            
            if (chatContainer) {
                clearInterval(checkChatContainer);
                
                // 处理已存在的彩色背景/彩色名字/彩色名字/特殊弹幕
                removeChatColors();
                
                // 监听新增的聊天消息
                const observer = new MutationObserver((mutations) => {
                    mutations.forEach((mutation) => {
                        if (mutation.addedNodes.length > 0) {
                            removeChatColors();
                        }
                    });
                });
                
                observer.observe(chatContainer, {
                    childList: true,
                    subtree: true
                });
                
                console.log('[Bilibili纯粹化] 直播间聊天净化已启用');
            }
        }, 500);
        
        // 10秒后停止检查（避免无限循环）
        setTimeout(() => clearInterval(checkChatContainer), 10000);
    }

    // 直播页聊天框占比平衡(去除brush-prompt即进场提示)
    function fixLiveChatBrushPrompt(){
        if (!isOn('live_chat_brush_prompt')) return;
        const targetNode = document.getElementById('chat-history-list');

        if (!targetNode) {
            return;
        }

        const removeTargetClass = () => {
            if (targetNode.classList.contains('with-brush-prompt')) {
                targetNode.classList.remove('with-brush-prompt');
            }
        };

        removeTargetClass();

        const observer = new MutationObserver((mutationsList) => {
            for (const mutation of mutationsList) {
                if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
                    removeTargetClass();
                }
            }
        });

        observer.observe(targetNode, { attributes: true });
    }

    // 直播页功能
    if (window.location.hostname === 'live.bilibili.com') {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initLiveChatObserver);
            document.addEventListener('DOMContentLoaded', fixLiveChatBrushPrompt);
        } else {
            initLiveChatObserver();
            fixLiveChatBrushPrompt()
        }

        if (isOn('clean_vip_username')) {
            observeAndRemoveClass('span.bili-dyn-title__text', 'normal-vip-color');
            observeAndAddClass('span.bili-dyn-title__text', 'default');
            observeAndApplyStyle('a.bili-user-profile-view__info__uname',"");
        }
    }

    //直播间首页播放器删除
    function removeVideoOnly() {
        if (!isOn('live_home_remove_player')) return;
        const observer = new MutationObserver(() => {
            const playerCtnr = document.querySelector('.player-ctnr.p-relative.over-hidden.dp-i-block.v-top.t-left');
         if (playerCtnr) {
              const video = playerCtnr.querySelector('video');
             if (video) {
                 video.remove();
                    console.log('[Bilibili纯粹化] 已删除 video');
                    observer.disconnect(); // 删除后停止监控
            }
        }
    });
    
     observer.observe(document, {
          childList: true,
          subtree: true
    });
    }

    if (window.location.hostname === 'live.bilibili.com' && 
       window.location.pathname === '/') {
       removeVideoOnly();
    }

    // 直播分区页横幅样式修改
    function modifyBannerClass() {
        if (!isOn('live_banner_style')) return;
        const observer = new MutationObserver(() => {
            const banners = document.querySelectorAll('div.index_flip-view_R276P.index_banner_bPw9q');
            
            banners.forEach(banner => {
                // 检查是否已经添加了目标 class
                if (!banner.classList.contains('index_no_pic_TF1Ph') || 
                    !banner.classList.contains('bg-bright-filter')) {
                    banner.className = 'index_flip-view_R276P index_banner_bPw9q index_no_pic_TF1Ph bg-bright-filter';
                    console.log('[Bilibili纯粹化] 已修改横幅 class');
                }
            });
        });
        
        // 开始监听
        observer.observe(document, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['class']
        });
        
        console.log('[Bilibili纯粹化] 直播横幅样式修改已启用');
    }

    // 在直播分区页面启用横幅样式修改
    if (window.location.hostname === 'live.bilibili.com'  &&  
        (window.location.pathname.includes('/p/')   ||
        //谁设计的这分区规范？？？
        //英雄联盟分区
         window.location.pathname.includes('/lol/') ||
        //吃鸡行动分区
         window.location.pathname.includes('/area/'))) {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', modifyBannerClass);
        } else {
            modifyBannerClass();
        }
    }

    // 搜索框推荐关键字修改
    function modifySearchInput() {
        if (!isOn('search_input_placeholder')) return;
        // 配置：
        const searchConfig = {
            //包含<input>的div
            containerClasses: [
                'nav-search-content',
                'search-input-wrap.flex_between',
                'p-relative.search-bar.over-hidden.border-box.t-nowrap',
                'nav-search'
            ],
            placeholder: '输入关键字搜索',
            removeTitle: true
        };

        // 构建选择器字符串
        const selectors = searchConfig.containerClasses.map(cls => {
            const selector = cls.split('.').join('.');
            return `.${selector} input`;
        }).join(', ');

        const observer = new MutationObserver(() => {
            const inputs = document.querySelectorAll(selectors);
            
            inputs.forEach(input => {
                // 修改 placeholder
                if (input.placeholder !== searchConfig.placeholder) {
                    input.placeholder = searchConfig.placeholder;
                    //console.log('[Bilibili纯粹化] 已修改搜索框 placeholder');
                }
                
                // 删除 title 属性
                if (searchConfig.removeTitle && input.hasAttribute('title')) {
                    input.removeAttribute('title');
                    //console.log('[Bilibili纯粹化] 已删除搜索框 title 属性');
                }
            });
        });
        
        // 开始监听
        observer.observe(document, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['placeholder', 'title']
        });
        
        console.log('[Bilibili纯粹化] 搜索框修改功能已启用');
    }

    // 启用搜索框推荐关键字修改功能
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', modifySearchInput);
    } else {
        modifySearchInput();
    }


    // 隐藏搜索页广告视频 + 模糊视频封面功能
    function removeSearchPageAdVideo() {
        const hiddenVideos = new Set(); // 记录已隐藏的视频
        const blurredCovers = new Set(); // 记录已添加模糊遮罩的封面
        const unblurredCovers = new Set(); // 记录用户已手动显示的封面
        let isCoversBLurred = isOn('search_blur_covers'); // 封面模糊开关（统一设置，持久化；可在面板/搜索页菜单切换）
        const HIDE_COURSE_STORAGE_KEY = 'bp_search_hide_course_cards';

        // 读取/保存“隐藏所有课程视频卡片”开关（默认开启）
        function loadHideCourseSetting() {
            try {
                const stored = window.localStorage.getItem(HIDE_COURSE_STORAGE_KEY);
                if (stored === null) return true;
                return stored !== 'false';
            } catch (e) {
                return true;
            }
        }

        function saveHideCourseSetting(enabled) {
            try {
                window.localStorage.setItem(HIDE_COURSE_STORAGE_KEY, enabled ? 'true' : 'false');
            } catch (e) {}
        }

        let hideCourseVideosEnabled = isOn('search_hide_course'); // 隐藏课程视频卡片（统一设置，持久化；兼容旧 key 迁移）
        const pendingVideos = new Set(); // 可能的算法推荐视频
        const allRequestInstances = new Set(); // 发起的网络请求
        let currentSearchKeyword = "";
        const URL_CHANGE_EVENT = 'bp-url-change'; // 自定义的url更新事件
        let lastHref = location.href; // 变更前url存储
        let searchGeneration = 0; // 搜索状态代际，防止旧请求回调影响新搜索
        let filterIrrelevantVideosEnabled = isOn('search_hide_irrelevant'); // 是否按相关性隐藏搜索页不相关/推荐视频

        // 恢复被「相关性过滤」隐藏的视频（不误伤课程卡片隐藏标记）
        function restoreIrrelevantVideos(root) {
            const scope = root || document;
            try {
                scope.querySelectorAll('[data-bp-hidden-by-us="true"]').forEach(video => {
                    if (video.dataset.bpCourseHidden !== 'true') video.style.display = '';
                    delete video.dataset.bpHiddenByUs;
                });
            } catch (e) {}
            hiddenVideos.forEach(video => {
                try {
                    if (video && video.dataset && video.dataset.bpHiddenByUs === 'true') {
                        if (video.dataset.bpCourseHidden !== 'true') video.style.display = '';
                        delete video.dataset.bpHiddenByUs;
                    }
                } catch (e) {}
            });
            hiddenVideos.clear();
        }

        // 切换「隐藏搜索页不相关/推荐视频」开关（面板/即时）
        function setFilterIrrelevantEnabled(enabled, fromPanel) {
            filterIrrelevantVideosEnabled = !!enabled;
            if (!fromPanel) bpSetFeature('search_hide_irrelevant', filterIrrelevantVideosEnabled, { skipRuntime: true });
            searchGeneration++;
            try { allRequestInstances.forEach(req => { try { req && req.abort && req.abort(); } catch (e) {} }); } catch (e) {}
            allRequestInstances.clear();
            pendingVideos.clear();
            if (!filterIrrelevantVideosEnabled) {
                restoreIrrelevantVideos(document);
                document.querySelectorAll('.video-list > *').forEach(video => { delete video.dataset.bpSearchResolved; });
            } else {
                document.querySelectorAll('.video-list').forEach(videoList => hideAdVideos(videoList));
            }
            console.log('[Bilibili纯粹化] 搜索页相关性过滤已' + (filterIrrelevantVideosEnabled ? '开启' : '关闭'));
        }

        // 包裹原生 pushState / replaceState 调用后手动派发事件
        function wrapHistoryMethod(type) {
            const orig = history[type];
            return function () {
                const ret = orig.apply(this, arguments);
                // 派发事件
                window.dispatchEvent(new Event(URL_CHANGE_EVENT));
                return ret;
            };
        }
        history.pushState = wrapHistoryMethod('pushState');
        history.replaceState = wrapHistoryMethod('replaceState');

        // 监听浏览器前进/后退
        window.addEventListener('popstate', function () {
            window.dispatchEvent(new Event(URL_CHANGE_EVENT));
        });

        // url变更后行为
        function handleUrlChange() {
            if (location.href === lastHref) return; // 防止重复处理
            lastHref = location.href;
            searchGeneration++;
            //console.log("url变啦!")
            if (allRequestInstances.size >= 1) {
                allRequestInstances.forEach(requestInstance => {
                    try {
                        requestInstance.abort();
                    } catch (e) {}
                    console.log("[Bilibili纯粹化] 已停止之前的网络请求");
                });
            }
            allRequestInstances.clear();

            // 清空状态，等待 DOM/页面数据更新后按新关键词重新判定
            // 旧卡片保持隐藏，避免新关键词下未判定的旧结果短暂露出
            hiddenVideos.clear();
            pendingVideos.clear();
            document.querySelectorAll('.video-list > *').forEach(video => {
                video.removeAttribute('data-checked');
                video.removeAttribute('data-bp-search-resolved');
            });
        }

        // 当视频被添加到 pendingVideos 时，触发 pendingVideoAdded 事件
        function addPendingVideo(video) {
            if (!pendingVideos.has(video)) {
                pendingVideos.add(video);
                document.dispatchEvent(new Event('pendingVideoAdded')); // 触发事件
            }
        }

        // ---------- 搜索页相关性判断辅助（调试模式：控制台设置 window.__BP_DEBUG_SEARCH__ = true） ----------
        const SEARCH_FIELD_WEIGHTS = {
            title: 1,
            tags: 0.9,
            description: 0.6,
            author: 0.4,
            category: 0.35,
            bio: 0.3
        };
        const SEARCH_HIT_COLUMN_FIELDS = {
            title: 'title',
            tag: 'tags',
            tags: 'tags',
            description: 'description',
            author: 'author',
            uname: 'author',
            cate_name: 'category',
            typename: 'category',
            bio: 'bio'
        };
        const CJK_CHAR_RE = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af\uf900-\ufaff]/;
        const LATIN_DIGIT_CHAR_RE = /[A-Za-z0-9]/;

        function isSearchDebugEnabled() {
            try {
                return !!(
                    (typeof unsafeWindow !== 'undefined' && unsafeWindow.__BP_DEBUG_SEARCH__) ||
                    (typeof window !== 'undefined' && window.__BP_DEBUG_SEARCH__)
                );
            } catch (e) {
                return false;
            }
        }

        function searchDebug(reason, detail) {
            if (!isSearchDebugEnabled()) return;
            try {
                console.log(`[Bilibili纯粹化-调试][搜索] ${reason}`, detail || '');
            } catch (e) {}
        }

        function getCurrentSearchKeyword() {
            try {
                return new URL(window.location.href).searchParams.get('keyword') || '';
            } catch (e) {
                return '';
            }
        }

        function stripHtml(str) {
            return String(str == null ? '' : str).replace(/<[^>]*>/g, ' ');
        }

        function cleanText(str) {
            return String(str == null ? '' : str).replace(/\s+/g, ' ').trim();
        }

        function normalizeCompact(str) {
            return stripHtml(str)
                .normalize('NFKC')
                .toLowerCase()
                .replace(/[\u200b-\u200d\ufeff]/g, '')
                .replace(/[\s\-_]+/g, '');
        }

        function splitByScript(str) {
            const runs = [];
            let currentType = null;
            let currentText = '';
            const flush = () => {
                if (currentText) runs.push({ type: currentType, text: currentText });
                currentText = '';
                currentType = null;
            };
            for (const ch of String(str || '')) {
                let type = null;
                if (CJK_CHAR_RE.test(ch)) type = 'cjk';
                else if (LATIN_DIGIT_CHAR_RE.test(ch)) type = 'latin';
                if (!type) {
                    flush();
                    continue;
                }
                if (type !== currentType) {
                    flush();
                    currentType = type;
                }
                currentText += ch;
            }
            flush();
            return runs;
        }

        let zhWordSegmenter = null;
        try {
            if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
                zhWordSegmenter = new Intl.Segmenter('zh', { granularity: 'word' });
            }
        } catch (e) {
            zhWordSegmenter = null;
        }

        function segmentCjkText(text) {
            const raw = cleanText(text);
            if (!raw) return [];
            // 过短的中文串不再拆分
            if (raw.length <= 2) return [raw];

            // 仅用于生成子词的虚词清理，不影响整串 phrase 匹配
            const cleaned = raw.replace(/[的了和与之在是呀啊吗呢吧哦么]/g, '');
            const source = cleaned.length >= 2 ? cleaned : raw;

            let segments = [];
            if (zhWordSegmenter) {
                try {
                    for (const seg of zhWordSegmenter.segment(source)) {
                        if (seg && seg.isWordLike && seg.segment) {
                            segments.push(seg.segment);
                        }
                    }
                } catch (e) {
                    segments = [];
                }
            }

            const words = [];
            let singleBuffer = '';
            const flushSingles = () => {
                if (singleBuffer.length >= 2) {
                    words.push(singleBuffer);
                    // 连续单字过长时补充二字片段
                    if (singleBuffer.length > 2) {
                        for (let i = 0; i < singleBuffer.length - 1; i++) {
                            words.push(singleBuffer.slice(i, i + 2));
                        }
                    }
                }
                singleBuffer = '';
            };

            for (const part of segments) {
                if (part.length === 1) {
                    singleBuffer += part;
                } else {
                    flushSingles();
                    words.push(part);
                }
            }
            flushSingles();

            if (!words.length) {
                for (let i = 0; i < source.length - 1; i++) {
                    words.push(source.slice(i, i + 2));
                }
            }
            return words;
        }

        function addLatinWordTokens(runText, tokenSet) {
            const text = String(runText || '');
            if (!text) return;
            const lowerWhole = text.toLowerCase();
            if (lowerWhole) tokenSet.add(lowerWhole);
            const split = text
                .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
                .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
                .replace(/([A-Za-z])([0-9])/g, '$1 $2')
                .replace(/([0-9])([A-Za-z])/g, '$1 $2');
            split.split(/[^A-Za-z0-9]+/).forEach(part => {
                const p = part.toLowerCase();
                if (p) tokenSet.add(p);
            });
        }

        function makeField(text) {
            const cleaned = cleanText(stripHtml(text));
            if (!cleaned) return null;
            const tokens = new Set();
            splitByScript(cleaned).forEach(run => {
                if (run.type === 'latin') addLatinWordTokens(run.text, tokens);
            });
            return {
                raw: cleaned,
                compact: normalizeCompact(cleaned),
                tokens
            };
        }

        function buildQueryTerms(keyword) {
            const raw = cleanText(keyword);
            const terms = [];
            const seen = new Set();
            const addTerm = (text, kind) => {
                const compact = normalizeCompact(text);
                if (!compact || seen.has(compact)) return;
                seen.add(compact);
                terms.push({
                    raw: cleanText(text),
                    compact,
                    kind,
                    hasCJK: CJK_CHAR_RE.test(compact)
                });
            };

            if (!raw) return terms;
            addTerm(raw, 'phrase');

            if (/\s/.test(raw)) {
                raw.split(/\s+/).filter(Boolean).forEach(part => addTerm(part, 'word'));
                return terms;
            }

            const runs = splitByScript(raw);
            const hasCjk = runs.some(run => run.type === 'cjk');
            const hasLatin = runs.some(run => run.type === 'latin');

            if (hasCjk) {
                runs.forEach(run => {
                    if (run.type === 'cjk') {
                        segmentCjkText(run.text).forEach(word => addTerm(word, 'cjk'));
                    } else if (run.type === 'latin') {
                        addTerm(run.text, 'latin');
                    }
                });
            } else if (hasLatin) {
                // 纯英文/数字：整串已经作为 phrase 加入
            }
            return terms;
        }

        function fieldMatchesTerm(field, term) {
            if (!field || !field.compact || !term) return false;
            const t = term.compact;
            if (term.hasCJK) {
                return field.compact.includes(t) || field.tokens.has(t);
            }
            if (field.tokens.has(t)) return true;
            if (t.length >= 3 && field.compact.includes(t)) return true;
            return false;
        }

        function evaluateSearchRelevance(keyword, meta) {
            const terms = buildQueryTerms(keyword);
            const matched = [];
            const fieldNames = ['title', 'tags', 'description', 'author', 'category', 'bio'];
            const fields = {};
            fieldNames.forEach(name => {
                fields[name] = makeField(meta && meta[name]);
            });

            if (terms.length) {
                fieldNames.forEach(name => {
                    const field = fields[name];
                    if (!field) return;
                    terms.forEach(term => {
                        if (fieldMatchesTerm(field, term)) {
                            matched.push({
                                field: name,
                                term: term.raw,
                                kind: term.kind,
                                weight: SEARCH_FIELD_WEIGHTS[name] || 0.3
                            });
                        }
                    });
                });
            }

            const rawHitColumns = Array.isArray(meta && meta.hitColumns)
                ? meta.hitColumns.filter(Boolean)
                : [];
            const hitColumns = rawHitColumns.filter(name => !!SEARCH_HIT_COLUMN_FIELDS[name]);
            const hasHighlight = !!(meta && meta.highlighted);
            const matchedFields = new Set(matched.map(item => item.field));
            const hasVerifiedHitColumn = hitColumns.some(name => matchedFields.has(SEARCH_HIT_COLUMN_FIELDS[name]));
            // 搜索页内置数据标记的真实命中列（title/tag/description/author/cate_name 等）作为强相关性信号
            const keep = hasHighlight || hitColumns.length > 0 || matched.length > 0;

            let reason = 'HIDE_NO_RELEVANCE';
            if (hasHighlight) reason = 'KEEP_TITLE_HIGHLIGHT';
            else if (hitColumns.length > 0) reason = 'KEEP_HIT_COLUMNS';
            else if (matched.length > 0) reason = 'KEEP_FIELD_MATCH';

            return {
                keep,
                reason,
                matched,
                hitColumns,
                hitColumnsVerified: hasVerifiedHitColumn,
                highlighted: hasHighlight,
                terms: terms.map(t => t.raw),
                score: matched.reduce((sum, item) => sum + item.weight, 0)
            };
        }

        function getCardTitleEl(video) {
            return video.querySelector('.bili-video-card__info--tit');
        }

        function getCardTitleText(video) {
            const el = getCardTitleEl(video);
            return el ? cleanText(el.textContent) : '';
        }

        function getCardAuthorText(video) {
            const el = video.querySelector('.bili-video-card__info--author');
            return el ? cleanText(el.textContent) : '';
        }

        function getCardHighlight(video) {
            const el = getCardTitleEl(video);
            if (!el) return false;
            const marks = el.querySelectorAll('em.keyword, .keyword');
            for (const mark of marks) {
                if (cleanText(mark.textContent)) return true;
            }
            return false;
        }

        function resolveAllowedUrl(href) {
            try {
                const url = new URL(href, location.href);
                if (url.hostname === 'm.bilibili.com') url.hostname = 'www.bilibili.com';
                if (url.protocol !== 'http:' && url.protocol !== 'https:') return '';
                if (url.hostname !== 'www.bilibili.com' && url.hostname !== 'live.bilibili.com') return '';
                return url.href;
            } catch (e) {
                return '';
            }
        }

        function getCardIdentity(video) {
            const identity = { bvid: '', roomId: '', cheeseId: '', videoUrl: '' };
            let firstAllowed = '';
            let bvidUrl = '';
            let liveUrl = '';
            let cheeseUrl = '';
            const anchors = Array.from(video.querySelectorAll('a[href]'));
            for (const anchor of anchors) {
                const href = anchor.href || anchor.getAttribute('href') || '';
                if (!href) continue;
                const absolute = resolveAllowedUrl(href);
                if (!absolute) continue;
                if (!firstAllowed) firstAllowed = absolute;

                const bvMatch = absolute.match(/\/video\/(BV[0-9A-Za-z]+)/);
                if (bvMatch && !identity.bvid) {
                    identity.bvid = bvMatch[1];
                    if (!bvidUrl) bvidUrl = absolute;
                }
                const liveMatch = absolute.match(/live\.bilibili\.com\/(\d+)/);
                if (liveMatch && !identity.roomId) {
                    identity.roomId = liveMatch[1];
                    if (!liveUrl) liveUrl = absolute;
                }
                const cheeseMatch = absolute.match(/cheese\/play\/ss(\d+)/);
                if (cheeseMatch && !identity.cheeseId) {
                    identity.cheeseId = cheeseMatch[1];
                    if (!cheeseUrl) cheeseUrl = absolute;
                }
            }
            identity.videoUrl = bvidUrl || liveUrl || cheeseUrl || firstAllowed;
            return identity;
        }

        //根据视频元素构建视频URL
        function buildUrlForTags(video) {
            return getCardIdentity(video).videoUrl || '';
        }

        function getPagePinia() {
            try {
                if (typeof unsafeWindow !== 'undefined' && unsafeWindow.__pinia) return unsafeWindow.__pinia;
            } catch (e) {}
            try {
                if (typeof window !== 'undefined' && window.__pinia) return window.__pinia;
            } catch (e) {}
            return null;
        }

        function isPiniaAdItem(item) {
            if (!item || typeof item !== 'object') return false;
            const type = String(item.type || '');
            if (/^video_ad/.test(type)) return true;
            const biz = item.biz_data;
            if (biz && typeof biz === 'object') {
                if (biz.ad_content || Number(biz.is_ad_loc) === 1) return true;
            }
            return false;
        }

        function makeTitleAuthorKey(title, author) {
            const t = normalizeCompact(title);
            const a = normalizeCompact(author);
            if (!t && !a) return '';
            return `${t}|${a}`;
        }

        function normalizePiniaItem(item) {
            const rawTitle = String(item && item.title || '');
            const title = cleanText(stripHtml(rawTitle));
            const author = cleanText(item && (item.author || item.uname) || '');
            const rawTags = item && item.tag;
            const tags = cleanText(Array.isArray(rawTags) ? rawTags.join(',') : (rawTags || ''));
            const description = cleanText(item && item.description || '');
            const category = cleanText([
                item && item.cate_name,
                item && item.typename
            ].filter(Boolean).join(' '));
            const hitColumns = Array.isArray(item && item.hit_columns)
                ? item.hit_columns.filter(Boolean)
                : [];
            const highlighted = /<em[^>]*class=["'][^"']*\bkeyword\b/i.test(rawTitle) ||
                /<em[^>]*\bkeyword\b/i.test(rawTitle);
            return {
                bvid: String(item && item.bvid || ''),
                type: String(item && item.type || ''),
                id: item && item.id != null ? String(item.id) : '',
                roomid: item && item.roomid ? String(item.roomid) : '',
                arcurl: String(item && item.arcurl || ''),
                title,
                rawTitle,
                tags,
                description,
                category,
                author,
                hitColumns,
                highlighted,
                isAd: isPiniaAdItem(item)
            };
        }

        let piniaIndexCache = null;

        function getPiniaResultState(pinia) {
            try {
                const response = pinia && pinia.searchResponse && pinia.searchResponse.searchAllResponse;
                const result = response && response.result;
                if (!response || !Array.isArray(result)) return null;
                const firstGroup = result.find(group => group && Array.isArray(group.data) && group.data.length);
                const firstItem = firstGroup ? firstGroup.data[0] : null;
                const signature = [
                    response.seid != null ? String(response.seid) : '',
                    response.numResults != null ? String(response.numResults) : '',
                    result.length,
                    result.map(group => group && Array.isArray(group.data) ? group.data.length : 0).join('.'),
                    firstItem ? String(firstItem.bvid || firstItem.id || '') : '',
                    firstItem ? String(firstItem.title || '') : ''
                ].join('|');
                return { result, signature };
            } catch (e) {
                return null;
            }
        }

        function buildPiniaIndex(result, keyword) {
            const index = {
                keyword,
                byBvid: new Map(),
                byRoomId: new Map(),
                byCheeseId: new Map(),
                byTitleAuthor: new Map()
            };
            if (!Array.isArray(result)) return index;

            result.forEach(group => {
                const data = group && Array.isArray(group.data) ? group.data : [];
                data.forEach(item => {
                    if (!item || typeof item !== 'object') return;
                    const meta = normalizePiniaItem(item);
                    if (!meta.title && !meta.bvid && !meta.isAd && !meta.id) return;
                    if (meta.bvid) index.byBvid.set(meta.bvid, meta);
                    const roomId = meta.roomid || (meta.type === 'live_room' ? meta.id : '');
                    if (roomId) index.byRoomId.set(roomId, meta);
                    if (meta.type === 'ketang' && meta.id) index.byCheeseId.set(meta.id, meta);
                    const key = makeTitleAuthorKey(meta.title, meta.author);
                    if (key) index.byTitleAuthor.set(key, meta);
                });
            });
            return index;
        }

        function getPiniaIndex(keyword) {
            const pinia = getPagePinia();
            if (!pinia) return null;
            const state = getPiniaResultState(pinia);
            if (!state) return null;
            if (!piniaIndexCache || piniaIndexCache.pinia !== pinia || piniaIndexCache.signature !== state.signature) {
                piniaIndexCache = {
                    pinia,
                    signature: state.signature,
                    keyword,
                    index: buildPiniaIndex(state.result, keyword)
                };
            }
            // 同一份搜索响应只对应构建索引时的关键词；URL 已变化但响应尚未更新时暂不信任旧数据
            if (piniaIndexCache.keyword !== keyword) return null;
            return piniaIndexCache.index;
        }

        function getPiniaMetadata(video, keyword) {
            const index = getPiniaIndex(keyword);
            if (!index) return null;
            const identity = getCardIdentity(video);
            let meta = null;
            if (identity.bvid) meta = index.byBvid.get(identity.bvid) || null;
            if (!meta && identity.roomId) meta = index.byRoomId.get(identity.roomId) || null;
            if (!meta && identity.cheeseId) meta = index.byCheeseId.get(identity.cheeseId) || null;
            if (!meta) {
                const key = makeTitleAuthorKey(getCardTitleText(video), getCardAuthorText(video));
                if (key) meta = index.byTitleAuthor.get(key) || null;
            }
            return meta;
        }

        function mergeCardMetadata(video, piniaMeta) {
            const domTitle = getCardTitleText(video);
            const domAuthor = getCardAuthorText(video);
            const domHighlighted = getCardHighlight(video);
            return {
                title: (piniaMeta && piniaMeta.title) || domTitle,
                tags: (piniaMeta && piniaMeta.tags) || '',
                description: (piniaMeta && piniaMeta.description) || '',
                author: (piniaMeta && piniaMeta.author) || domAuthor,
                category: (piniaMeta && piniaMeta.category) || '',
                bio: '',
                hitColumns: (piniaMeta && piniaMeta.hitColumns) || [],
                highlighted: domHighlighted || !!(piniaMeta && piniaMeta.highlighted),
                isAd: !!(piniaMeta && piniaMeta.isAd)
            };
        }

        function getMetaContent(doc, selector) {
            const el = doc.querySelector(selector);
            return el ? cleanText(el.getAttribute('content') || '') : '';
        }

        function cleanVideoPageKeywords(keywordsText) {
            if (!keywordsText) return '';
            const boilerplate = new Set(['哔哩哔哩', 'bilibili', 'b站', '弹幕']);
            return keywordsText
                .split(/[,，]/)
                .map(s => cleanText(s))
                .filter(Boolean)
                .filter(s => !boilerplate.has(s.toLowerCase()))
                .join(',');
        }

        function cleanVideoPageDescription(descriptionText) {
            if (!descriptionText) return '';
            return cleanText(descriptionText.replace(/[，,]\s*视频播放量[\s\S]*$/, ''));
        }

        function extractInitialStateTags(doc) {
            const tags = [];
            const scripts = doc.querySelectorAll('script');
            for (const script of scripts) {
                const text = script.textContent || '';
                if (!text.includes('tag_name')) continue;
                const re = /"tag_name"\s*:\s*"((?:[^"\\]|\\.)*)"/g;
                let match;
                while ((match = re.exec(text))) {
                    let value = match[1];
                    try {
                        value = JSON.parse(`"${value}"`);
                    } catch (e) {}
                    if (value) tags.push(value);
                }
                if (tags.length) break;
            }
            return tags;
        }

        function extractVideoPageMetadata(doc) {
            const rawTitle = getMetaContent(doc, 'meta[property="og:title"]') ||
                getMetaContent(doc, 'meta[name="title"]') ||
                getMetaContent(doc, 'meta[itemprop="name"]') ||
                cleanText(doc.title || '');
            const title = rawTitle.replace(/_哔哩哔哩_bilibili$/, '');
            const metaKeywords = getMetaContent(doc, 'meta[name="keywords"]') ||
                getMetaContent(doc, 'meta[itemprop="keywords"]');
            const metaDescription = getMetaContent(doc, 'meta[name="description"]');
            const metaAuthor = getMetaContent(doc, 'meta[name="author"]');
            const descEl = doc.querySelector('.video-desc-container .basic-desc-info, .basic-desc-info, span.desc-info-text');
            const description = cleanText(descEl ? descEl.textContent : '') || cleanVideoPageDescription(metaDescription);
            const bioEl = doc.querySelector('.up-description.up-detail-bottom');
            const bio = bioEl ? cleanText(bioEl.getAttribute('title') || bioEl.textContent || '') : '';
            const stateTags = extractInitialStateTags(doc);
            const tags = [cleanVideoPageKeywords(metaKeywords), stateTags.join(',')].filter(Boolean).join(',');
            return {
                title,
                tags,
                description,
                author: metaAuthor,
                bio,
                hitColumns: [],
                highlighted: false
            };
        }

        // 隐藏广告视频/推送视频
        function hideAdVideos(container) {
            if (!filterIrrelevantVideosEnabled) {
                restoreIrrelevantVideos(container || document);
                return;
            }
            if (!container) return;

            const currentUrl = new URL(window.location.href);
            const rawKeyword = currentUrl.searchParams.get('keyword');
            if (!rawKeyword) return;
            currentSearchKeyword = rawKeyword;

            const videos = container.querySelectorAll(':scope > *');
            videos.forEach(video => {
                // 隐藏广告视频（页面 DOM 标记）
                if (hiddenVideos.has(video)) return;
                const adFeedbackEntry = video.querySelector('.ad-feedback-entry');
                if (adFeedbackEntry) {
                    video.style.display = 'none';
                    video.dataset.bpHiddenByUs = 'true';
                    hiddenVideos.add(video);
                    console.log('[Bilibili纯粹化] 已隐藏一个广告视频');
                    searchDebug('hide-ad-dom', { keyword: rawKeyword, title: getCardTitleText(video) });
                    return;
                }

                if (pendingVideos.has(video)) return;

                const piniaMeta = getPiniaMetadata(video, rawKeyword);
                const merged = mergeCardMetadata(video, piniaMeta);

                // 搜索页内置数据标记为广告时直接隐藏
                if (merged.isAd) {
                    video.style.display = 'none';
                    video.dataset.bpHiddenByUs = 'true';
                    hiddenVideos.add(video);
                    console.log('[Bilibili纯粹化] 已隐藏一个广告视频');
                    searchDebug('hide-ad-pinia', { keyword: rawKeyword, title: merged.title });
                    return;
                }

                // 标题尚未渲染或不是标准视频卡片时，保持原有行为，不在此阶段处理
                if (!merged.title) return;

                const decision = evaluateSearchRelevance(rawKeyword, merged);
                searchDebug('decision', {
                    keyword: rawKeyword,
                    bvid: getCardIdentity(video).bvid,
                    title: merged.title,
                    source: piniaMeta ? 'pinia' : 'dom',
                    keep: decision.keep,
                    reason: decision.reason,
                    matched: decision.matched,
                    terms: decision.terms,
                    hitColumns: decision.hitColumns,
                    hitColumnsVerified: decision.hitColumnsVerified,
                    highlighted: decision.highlighted,
                    tags: merged.tags,
                    description: merged.description ? merged.description.slice(0, 200) : '',
                    author: merged.author,
                    category: merged.category,
                    bio: merged.bio
                });

                if (decision.keep) {
                    // 关键词切换后复用的 old DOM 节点可能需要恢复显示
                    if (video.dataset.bpHiddenByUs === 'true') {
                        video.style.display = '';
                        delete video.dataset.bpHiddenByUs;
                    }
                    return; // 不隐藏
                }

                // 否则视为推荐视频，隐藏
                video.style.display = 'none';
                video.dataset.bpHiddenByUs = 'true';
                hiddenVideos.add(video);
                console.log('[Bilibili纯粹化] 已隐藏一个可能的分析算法推荐视频');

                if (piniaMeta) {
                    // 搜索页内置数据已经完整判断过，无需再请求视频页
                    video.dataset.bpSearchResolved = 'true';
                    searchDebug('hide-resolved-pinia', { keyword: rawKeyword, title: merged.title });
                } else {
                    addPendingVideo(video);
                }
            });
        }

        // 为视频封面添加模糊遮罩
        function addBlurMask(container) {
            if (!container || !isCoversBLurred) return; // 检查开关状态

            const imageWraps = container.querySelectorAll('.bili-video-card__image--wrap');
            imageWraps.forEach(wrap => {
                if (blurredCovers.has(wrap) || unblurredCovers.has(wrap)) return;

                const picture = wrap.querySelector('.v-img.bili-video-card__cover');
                if (!picture) return;

                const searchPageCoverBlurMask = document.createElement('div');
                searchPageCoverBlurMask.className = 'search-cover__mask';

                const searchPageCoverShowButton = document.createElement('button');
                searchPageCoverShowButton.textContent = '显示封面';
                searchPageCoverShowButton.className = 'search-cover__button';

                searchPageCoverBlurMask.addEventListener('mouseenter', () => {
                    searchPageCoverShowButton.classList.add('visible');
                });

                searchPageCoverBlurMask.addEventListener('mouseleave', () => {
                    searchPageCoverShowButton.classList.remove('visible');
                });

                searchPageCoverShowButton.addEventListener('mouseenter', () => {
                    searchPageCoverShowButton.classList.add('mouse-in');
                });

                searchPageCoverShowButton.addEventListener('mouseleave', () => {
                    searchPageCoverShowButton.classList.remove('mouse-in');
                });

                searchPageCoverShowButton.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    searchPageCoverBlurMask.remove();
                    blurredCovers.delete(wrap);
                    unblurredCovers.add(wrap);
                });

                searchPageCoverBlurMask.appendChild(searchPageCoverShowButton);

                if (getComputedStyle(wrap).position === 'static') {
                    wrap.style.position = 'relative';
                }

                wrap.appendChild(searchPageCoverBlurMask);
                blurredCovers.add(wrap);
            });
        }

        // 移除所有模糊遮罩
        function removeAllBlurMasks() {
            const allMasks = document.querySelectorAll('.search-cover__mask');
            allMasks.forEach(mask => {
                const wrap = mask.parentElement;
                mask.remove();
                blurredCovers.delete(wrap);
                unblurredCovers.add(wrap);
            });
            //console.log('[Bilibili纯粹化] 已移除所有模糊遮罩');
        }

        // 判断一个视频卡片是否为课程（课堂）视频卡片
        function isCourseVideoCard(video) {
            if (!video || video.nodeType !== 1) return false;
            if (video.dataset && video.dataset.bpCourseCard === 'true') return true;

            const classList = video.classList;
            if (classList && (
                classList.contains('bili-course-card') ||
                classList.contains('bili-cheese-card') ||
                classList.contains('search-course-card')
            )) return true;

            const dataType = video.getAttribute('data-type') || '';
            if (/ketang|course|cheese/i.test(dataType)) return true;

            // 课程卡片内常见的课堂标签 / 样式类
            if (video.querySelector('.bili-video-card__info--cheese, [class*="cheese"], .course-tag, .course-card-tag')) return true;

            // 页面内置搜索数据（Pinia）中的课程类型
            try {
                const keyword = currentSearchKeyword || getCurrentSearchKeyword();
                const piniaMeta = keyword ? getPiniaMetadata(video, keyword) : null;
                if (piniaMeta) {
                    if (piniaMeta.type === 'ketang') return true;
                    if (piniaMeta.arcurl && /\/cheese\/|\/course\//i.test(piniaMeta.arcurl)) return true;
                }
            } catch (e) {}

            // 链接指向课程（课堂）播放页
            const anchors = video.querySelectorAll('a[href]');
            for (const anchor of anchors) {
                const href = anchor.getAttribute('href') || anchor.href || '';
                if (!href) continue;
                if (/\/cheese\//i.test(href) || /\/course\//i.test(href)) return true;
            }
            return false;
        }

        // 隐藏课程视频卡片（仅在开关开启时生效）
        function hideCourseVideos(container) {
            if (!container) return;
            if (!hideCourseVideosEnabled) {
                restoreCourseVideos(container);
                return;
            }
            const cards = container.querySelectorAll(':scope > *');
            cards.forEach(video => {
                if (!isCourseVideoCard(video)) return;
                if (video.dataset.bpCourseCard !== 'true') {
                    video.dataset.bpCourseCard = 'true';
                    console.log('[Bilibili纯粹化] 已隐藏一个课程视频卡片');
                }
                video.dataset.bpCourseHidden = 'true';
                if (video.style.display !== 'none') {
                    video.style.display = 'none';
                }
            });
        }

        // 恢复被课程隐藏逻辑隐藏的卡片（不影响广告/无关视频隐藏）
        function restoreCourseVideos(root) {
            const scope = root && typeof root.querySelectorAll === 'function' ? root : document;
            scope.querySelectorAll('[data-bp-course-hidden="true"]').forEach(video => {
                delete video.dataset.bpCourseHidden;
                if (video.dataset.bpHiddenByUs !== 'true') {
                    video.style.display = '';
                }
            });
        }

        // 切换课程卡片隐藏开关并持久化（统一设置 + 兼容旧 key）
        function setHideCourseVideosEnabled(enabled, fromPanel) {
            hideCourseVideosEnabled = !!enabled;
            if (!fromPanel) {
                saveHideCourseSetting(hideCourseVideosEnabled);
                bpSetFeature('search_hide_course', hideCourseVideosEnabled, { skipRuntime: true });
            }
            if (hideCourseVideosEnabled) {
                document.querySelectorAll('.video-list').forEach(videoList => hideCourseVideos(videoList));
            } else {
                restoreCourseVideos(document);
            }
            syncConfigMenuState();
            console.log(`[Bilibili纯粹化] 隐藏所有课程视频卡片已${hideCourseVideosEnabled ? '开启' : '关闭'}`);
        }

        // 创建确认对话框
        function showConfirmDialog(onConfirm, onCancel) {
            const existingOverlay = document.querySelector('.bp-confirm-overlay');
            if (existingOverlay) existingOverlay.remove();

            const dialogOverlay = document.createElement('div');
            dialogOverlay.className = 'bp-confirm-overlay';
            // 使用内联 !important 样式确保遮罩始终铺满视口并让弹窗居中（避免被站点样式覆盖）
            dialogOverlay.style.cssText = 'position: fixed !important; top: 0 !important; left: 0 !important; right: 0 !important; bottom: 0 !important; width: 100vw !important; height: 100vh !important; box-sizing: border-box !important; margin: 0 !important; padding: 16px !important; display: flex !important; align-items: center !important; justify-content: center !important; z-index: 10080 !important;';

            const dialogBox = document.createElement('div');
            dialogBox.className = 'bp-confirm-dialog';
            dialogBox.setAttribute('role', 'dialog');
            dialogBox.setAttribute('aria-modal', 'true');
            dialogBox.setAttribute('aria-labelledby', 'bp-confirm-title');
            // 弹窗自身也使用内联 !important 固定居中，不依赖父容器布局
            dialogBox.style.cssText = 'position: fixed !important; top: 50% !important; left: 50% !important; right: auto !important; bottom: auto !important; transform: translate(-50%, -50%) !important; margin: 0 !important; z-index: 10081 !important;';

            const body = document.createElement('div');
            body.className = 'bp-confirm-body';

            const title = document.createElement('h3');
            title.id = 'bp-confirm-title';
            title.className = 'bp-confirm-title';
            title.textContent = '关闭视觉防护后，你将直接看到所有封面。';

            const message = document.createElement('p');
            message.className = 'bp-confirm-message';
            message.textContent = '你此刻的观看意图是什么？';

            const buttonGroup = document.createElement('div');
            buttonGroup.className = 'bp-confirm-actions';

            const cancelBtn = document.createElement('button');
            cancelBtn.type = 'button';
            cancelBtn.className = 'bp-confirm-btn bp-confirm-btn-cancel';
            cancelBtn.textContent = '返回';

            const confirmBtn = document.createElement('button');
            confirmBtn.type = 'button';
            confirmBtn.className = 'bp-confirm-btn bp-confirm-btn-confirm';
            confirmBtn.textContent = '我已确认';

            let closed = false;
            const handleKeydown = (e) => {
                if (e.key === 'Escape') {
                    e.preventDefault();
                    closeDialog(onCancel);
                }
            };

            const closeDialog = (afterClose) => {
                if (closed) return;
                closed = true;
                document.removeEventListener('keydown', handleKeydown, true);
                dialogOverlay.classList.remove('show');
                dialogOverlay.classList.add('closing');
                // 点击/确认后立即执行回调，避免等待遮罩动画结束才恢复封面显示
                if (typeof afterClose === 'function') afterClose();
                setTimeout(() => {
                    dialogOverlay.remove();
                }, 200);
            };

            cancelBtn.addEventListener('click', () => closeDialog(onCancel));
            confirmBtn.addEventListener('click', () => closeDialog(onConfirm));

            dialogOverlay.addEventListener('click', (e) => {
                if (e.target === dialogOverlay) closeDialog(onCancel);
            });
            document.addEventListener('keydown', handleKeydown, true);

            buttonGroup.appendChild(cancelBtn);
            buttonGroup.appendChild(confirmBtn);
            body.appendChild(title);
            body.appendChild(message);
            dialogBox.appendChild(body);
            dialogBox.appendChild(buttonGroup);
            dialogOverlay.appendChild(dialogBox);
            (document.body || document.documentElement).appendChild(dialogOverlay);

            requestAnimationFrame(() => {
                dialogOverlay.classList.add('show');
                cancelBtn.focus({ preventScroll: true });
            });
        }

        // 配置菜单开关元素引用
        let configTriggerEl = null;
        let configMenuEl = null;
        let blurConfigSwitchEl = null;
        let courseConfigSwitchEl = null;

        // 同步配置菜单中的开关状态
        function syncConfigMenuState() {
            if (blurConfigSwitchEl) {
                blurConfigSwitchEl.classList.toggle('active', isCoversBLurred);
                blurConfigSwitchEl.setAttribute('aria-checked', String(isCoversBLurred));
            }
            if (courseConfigSwitchEl) {
                courseConfigSwitchEl.classList.toggle('active', hideCourseVideosEnabled);
                courseConfigSwitchEl.setAttribute('aria-checked', String(hideCourseVideosEnabled));
            }
        }

        // 切换封面模糊防护开关（统一设置，持久化；面板/搜索页菜单都可切换）
        function setBlurCoversEnabled(enabled, fromPanel) {
            isCoversBLurred = !!enabled;
            if (!fromPanel) bpSetFeature('search_blur_covers', isCoversBLurred, { skipRuntime: true });
            if (isCoversBLurred) {
                unblurredCovers.clear();
                document.querySelectorAll('.video-list').forEach(videoList => addBlurMask(videoList));
            } else {
                removeAllBlurMasks();
            }
            syncConfigMenuState();
            console.log('[Bilibili纯粹化] 视觉防护已' + (isCoversBLurred ? '开启' : '关闭'));
        }
        // 兼容原有搜索页配置菜单调用
        function enableBlurProtection() { setBlurCoversEnabled(true); }
        function disableBlurProtection() { setBlurCoversEnabled(false); }

        // 将配置菜单定位到触发按钮下方
        function positionConfigMenu() {
            if (!configMenuEl || !configTriggerEl || !configMenuEl.classList.contains('open')) return;
            const triggerRect = configTriggerEl.getBoundingClientRect();
            const menuRect = configMenuEl.getBoundingClientRect();
            const gap = 8;
            const margin = 8;
            let left = triggerRect.right - menuRect.width;
            const maxLeft = window.innerWidth - menuRect.width - margin;
            if (left < margin) left = margin;
            if (left > maxLeft) left = Math.max(margin, maxLeft);
            let top = triggerRect.bottom + gap;
            if (top + menuRect.height > window.innerHeight - margin) {
                const above = triggerRect.top - menuRect.height - gap;
                top = above >= margin ? above : Math.max(margin, window.innerHeight - menuRect.height - margin);
            }
            configMenuEl.style.left = `${Math.round(left)}px`;
            configMenuEl.style.top = `${Math.round(top)}px`;
        }

        function handleConfigOutsideClick(e) {
            if (!configMenuEl || !configMenuEl.classList.contains('open')) return;
            if (configMenuEl.contains(e.target) || (configTriggerEl && configTriggerEl.contains(e.target))) return;
            closeConfigMenu();
        }

        function handleConfigKeydown(e) {
            if (e.key === 'Escape') {
                e.preventDefault();
                closeConfigMenu();
                if (configTriggerEl) configTriggerEl.focus({ preventScroll: true });
            }
        }

        function openConfigMenu() {
            if (!configMenuEl || !configTriggerEl) return;
            syncConfigMenuState();
            configMenuEl.classList.add('open');
            configTriggerEl.classList.add('open');
            configTriggerEl.setAttribute('aria-expanded', 'true');
            positionConfigMenu();
            document.addEventListener('click', handleConfigOutsideClick, true);
            document.addEventListener('keydown', handleConfigKeydown, true);
            window.addEventListener('resize', positionConfigMenu);
            window.addEventListener('scroll', positionConfigMenu, true);
        }

        function closeConfigMenu() {
            if (!configMenuEl || !configTriggerEl) return;
            if (!configMenuEl.classList.contains('open')) return;
            configMenuEl.classList.remove('open');
            configTriggerEl.classList.remove('open');
            configTriggerEl.setAttribute('aria-expanded', 'false');
            document.removeEventListener('click', handleConfigOutsideClick, true);
            document.removeEventListener('keydown', handleConfigKeydown, true);
            window.removeEventListener('resize', positionConfigMenu);
            window.removeEventListener('scroll', positionConfigMenu, true);
        }

        // 创建“搜索页防护配置”菜单（保留原按钮位置）
        function createSearchProtectConfigMenu() {
            // 查找导航栏
            const navBar = document.querySelector('.vui_tabs--nav.vui_tabs--nav-pl0');
            if (!navBar) {
                setTimeout(createSearchProtectConfigMenu, 500);
                return;
            }

            // 检查是否已经添加过
            if (document.querySelector('.bp-config-container')) return;

            // 创建触发按钮容器
            const configContainer = document.createElement('li');
            configContainer.className = 'bp-config-container';

            const triggerButton = document.createElement('button');
            triggerButton.type = 'button';
            triggerButton.className = 'bp-config-trigger';
            triggerButton.setAttribute('aria-haspopup', 'menu');
            triggerButton.setAttribute('aria-expanded', 'false');
            triggerButton.setAttribute('aria-label', '搜索页防护配置');
            triggerButton.innerHTML = `
                <svg class="bp-config-trigger-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="3"></circle>
                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
                </svg>
                <span class="bp-config-trigger-label">搜索页防护配置</span>
                <svg class="bp-config-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
            `;
            configContainer.appendChild(triggerButton);

            // 创建配置菜单（挂载到 body，避免被顶栏裁剪）
            const menu = document.createElement('div');
            menu.className = 'bp-config-menu';
            menu.setAttribute('role', 'menu');
            menu.setAttribute('aria-label', '搜索页防护配置');
            menu.innerHTML = `
                <div class="bp-config-menu-header">
                    <div class="bp-config-menu-title">
                        <span class="bp-config-menu-title-dot"></span>
                        <span>搜索页防护配置</span>
                    </div>
                    <div class="bp-config-menu-subtitle">调整当前搜索页的防护项，设置即时生效</div>
                </div>
                <div class="bp-config-menu-body">
                    <div class="bp-config-item">
                        <div class="bp-config-item-info">
                            <span class="bp-config-item-label">封面模糊防护</span>
                            <span class="bp-config-item-desc">模糊视频封面，仅在主动选择时显示</span>
                        </div>
                        <button type="button" class="bp-config-switch" role="switch" aria-checked="true" aria-label="封面模糊防护"></button>
                    </div>
                    <div class="bp-config-item">
                        <div class="bp-config-item-info">
                            <span class="bp-config-item-label">隐藏所有课程视频卡片</span>
                            <span class="bp-config-item-desc">在搜索结果中隐藏全部课程视频卡片</span>
                        </div>
                        <button type="button" class="bp-config-switch" role="switch" aria-checked="true" aria-label="隐藏所有课程视频卡片"></button>
                    </div>
                </div>
                <div class="bp-config-menu-footer">封面模糊防护关闭仅本次临时生效，刷新后自动恢复；课程卡片隐藏设置会自动保存。</div>
            `;

            configTriggerEl = triggerButton;
            configMenuEl = menu;

            const switches = menu.querySelectorAll('.bp-config-switch');
            blurConfigSwitchEl = switches[0];
            courseConfigSwitchEl = switches[1];

            // 触发按钮点击事件
            triggerButton.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (menu.classList.contains('open')) {
                    closeConfigMenu();
                } else {
                    openConfigMenu();
                }
            });

            // 封面模糊防护开关
            blurConfigSwitchEl.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (isCoversBLurred) {
                    closeConfigMenu();
                    showConfirmDialog(
                        () => disableBlurProtection(),
                        () => {
                            console.log('[Bilibili纯粹化] 取消关闭视觉防护');
                        }
                    );
                } else {
                    enableBlurProtection();
                }
            });

            // 隐藏所有课程视频卡片开关
            courseConfigSwitchEl.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                setHideCourseVideosEnabled(!hideCourseVideosEnabled);
            });

            document.body.appendChild(menu);
            navBar.appendChild(configContainer);
            syncConfigMenuState();
            console.log('[Bilibili纯粹化] 搜索页防护配置菜单已添加');
        }

        // 监听页面变化
        function setupObserver() {
            const observer = new MutationObserver(() => {
                const videoLists = document.querySelectorAll('.video-list');
                videoLists.forEach(videoList => {
                    hideAdVideos(videoList);
                    hideCourseVideos(videoList);
                    addBlurMask(videoList);
                });
            });

            observer.observe(document.body, {
                childList: true,
                subtree: true
            });
            
            console.log('[Bilibili纯粹化] 搜索页功能已启用');
        }

        // 兜底：搜索页内置数据不可用时，请求视频页解析公开 DOM 元数据
        document.addEventListener('pendingVideoAdded', () => {
            pendingVideos.forEach(video => {
                // 如果未被检查过，进行检查流程
                if (video.dataset.checked) return;
                const keyword = currentSearchKeyword;
                if (!keyword) return;
                if (!video.isConnected) {
                    video.dataset.checked = 'true';
                    searchDebug('fallback-skip-detached', { keyword, title: getCardTitleText(video) });
                    return;
                }
                const generation = searchGeneration;
                const url = buildUrlForTags(video);
                if (!url) {
                    video.dataset.checked = 'true';
                    searchDebug('fallback-skip-no-url', {
                        keyword,
                        title: getCardTitleText(video)
                    });
                    return;
                }
                video.dataset.checked = 'true'; // 设置标记已检查
                const requestInstances = GM_xmlhttpRequest({
                    method: "GET",
                    url: url,
                    headers: {
                        "Connection": "close",
                        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0"
                    },
                    onload: function(response) {
                        if (generation !== searchGeneration || getCurrentSearchKeyword() !== keyword) {
                            searchDebug('fallback-stale', { keyword, url });
                            return;
                        }
                        if (!video.isConnected) {
                            requestInstances.abort();
                            console.log("[Bilibili纯粹化] 检测到废弃节点，已停止对应的请求。");
                            return;
                        }

                        const html = response.responseText || '';
                        const parser = new DOMParser();
                        const doc = parser.parseFromString(html, "text/html");
                        const meta = extractVideoPageMetadata(doc);
                        const decision = evaluateSearchRelevance(keyword, meta);

                        searchDebug('fallback-decision', {
                            keyword,
                            url,
                            title: meta.title,
                            tags: meta.tags,
                            description: meta.description ? meta.description.slice(0, 200) : '',
                            author: meta.author,
                            bio: meta.bio,
                            keep: decision.keep,
                            reason: decision.reason,
                            matched: decision.matched,
                            terms: decision.terms
                        });

                        if (decision.keep) {
                            delete video.dataset.bpHiddenByUs;
                            if (hideCourseVideosEnabled && video.dataset.bpCourseHidden === 'true') {
                                video.style.display = 'none';
                            } else {
                                video.style.display = '';
                            }
                            const title = video.querySelector('.bili-video-card__info--tit')?.textContent || meta.title || '';
                            console.log(`[Bilibili纯粹化] 在视频【${title}】的标签/简介/作者简介中命中关键词，已恢复该视频显示`);
                        }
                    },
                    onerror: function(error) {
                        if (generation !== searchGeneration || getCurrentSearchKeyword() !== keyword) {
                            return;
                        }
                        console.error('请求视频数据失败:', error);
                        searchDebug('fallback-error', { keyword, url, error: String(error) });
                    },
                    onprogress: function(response) {
                        if (!video.isConnected) {
                            requestInstances.abort();
                            console.log("[Bilibili纯粹化] 检测到废弃节点，已停止对应的请求。");
                        }
                    },
                    onreadystatechange: function(respons) {
                        if (!video.isConnected) {
                            requestInstances.abort();
                            console.log("[Bilibili纯粹化] 检测到废弃节点，已停止对应的请求。");
                        }
                    }
                });
                allRequestInstances.add(requestInstances);
            });
        });

        // 多标签页同步课程卡片隐藏配置
        window.addEventListener('storage', (e) => {
            if (e.key !== HIDE_COURSE_STORAGE_KEY) return;
            const nextEnabled = e.newValue === null ? true : e.newValue !== 'false';
            if (nextEnabled !== hideCourseVideosEnabled) {
                setHideCourseVideosEnabled(nextEnabled);
            }
        });

        // 暴露给全局设置面板，支持即时切换 / 跨标签同步
        bpRuntime.search = {
            setHideCourse: setHideCourseVideosEnabled,
            setBlur: setBlurCoversEnabled,
            setFilter: setFilterIrrelevantEnabled,
            syncMenu: syncConfigMenuState,
        };

        // 监听url变动
        window.addEventListener(URL_CHANGE_EVENT, handleUrlChange);
        
        // 初始化
        function init() {
            const videoLists = document.querySelectorAll('.video-list');
            
            if (videoLists.length > 0) {
                videoLists.forEach(videoList => {
                    hideAdVideos(videoList);
                    hideCourseVideos(videoList);
                    addBlurMask(videoList);
                });
                setupObserver();
                createSearchProtectConfigMenu(); // 创建搜索页防护配置菜单
            } else {
                setTimeout(init, 500);
            }
        }
        
        init();
    }

    // 启用搜索页功能
    if (window.location.hostname === 'search.bilibili.com') {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', removeSearchPageAdVideo);
        } else {
            removeSearchPageAdVideo();
        }
    }

})();