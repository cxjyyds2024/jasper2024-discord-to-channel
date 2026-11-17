# koishi-plugin-jasper2024-discord-to-channel

[![npm](https://img.shields.io/npm/v/koishi-plugin-jasper2024-discord-to-channel?style=flat-square)](https://www.npmjs.com/package/koishi-plugin-jasper2024-discord-to-channel)

一个基于 [Koishi](https://koishi.chat/) 的插件，用于自动检测 **TruckersMP** 版本更新，抓取 **Discord** 公告，支持 **百度翻译**，并通过 QQ 官方机器人接口推送到 QQ 群。

## ✨ 核心功能

- 🚀 **版本监控**：定时轮询官方 API，自动记录 ETS2 / ATS 支持版本及更新时间。
- 📢 **版本更新通知**：检测到新版本时，自动向指定 QQ 群发送“版本更新”图片通知。
- 📥 **公告智能抓取**：版本更新后，自动抓取 Discord 频道的对应公告，并自动排版。
- 🌐 **百度翻译支持**：无缝集成百度翻译 API，自动将英文公告翻译为中文。
- 🖼️ **高清图片渲染**：基于 Puppeteer 将公告和版本信息渲染为高清晰度、排版美观的图片。
- 🔍 **历史记录查询**：支持通过指令随时查询最近的版本历史与公告状态。

## 📦 安装

在你的 Koishi 项目根目录下运行：

```bash
npm install koishi-plugin-jasper2024-discord-to-channel
# 或者使用 yarn / pnpm