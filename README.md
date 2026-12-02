# Cardify

面向 SillyTavern 的 **原创高清长文制卡扩展**。

## 特点
- **告别 html2canvas**：内置离线 `modern-screenshot`（SVG `foreignObject` 矢量管线），内联高清 `<svg>` 图标、圆角、阴影、毛玻璃 **预览与导出 100% 一致，支持 2x / 3x / 4x 视网膜级锐利直出**。
- **零划线侵入**：不改动聊天消息 DOM、不留划线痕迹，绝不与酒馆美化冲突。支持：
  - 聊天中选中文字 → 弹出迷你悬浮胶囊 **「✦ 制卡」**
  - 消息栏快捷魔法棒按钮（可在「外观」里开关）
  - 扩展菜单 → **Cardify 制卡工作台**
- **专为 200~600 字多段长文优化**：自动保留段落空行、`*斜体*` 与 `~~删除线~~`，并保留「**想法 / 副文**」字段。
- **7 套首发高颜值模板（全部支持浅色 / 暗黑双模式）**：
  1. **𝕏 帖子**：多段长文详情页 + 蓝标 + 翻译提示 + 想法化身下方评论回复
  2. **iOS 备忘录**：纯白大圆角便签 + 底部悬浮快捷菜单
  3. **ins 心情日记**：初冬日记卡片 + 头像 + 时间戳 + 喜欢/收藏底栏
  4. **iOS Translate**：全矢量苹果翻译卡片（上栏原文，下栏想法/译文）
  5. **iMessage 音乐**：Apple Music 歌词卡 + 你的回复气泡 + Read 回执
  6. **Apple Mail 信笺**：干净邮件信纸，适合角色独白与长描写
  7. **Editorial 杂志**：文艺衬线刊物内页，500 字以上超长段落也能优雅呼吸
- **自定义 HTML + CSS 模板**：支持导入 `.json` 模板包或工作台内直接新建。
- **三合一导出**：直接下载 PNG / 复制图片到剪贴板 / 弹图长按保存（兼容手机内嵌浏览器）。

## 安装方式
1. **本地安装**：将整个 `Cardify` 文件夹复制到 SillyTavern 的 `public/scripts/extensions/third-party/Cardify/` 目录，刷新酒馆即可启用。
2. **GitHub 安装**：将本文件夹推送到任意 GitHub 仓库后，在 SillyTavern → 扩展 → 安装扩展，粘贴仓库链接即可。

## 自定义模板 JSON 格式
```json
{
  "name": "复古小票",
  "desc": "便利店热敏纸风格",
  "html": "<div class=\"cf-card my-receipt {{themeClass}}\"><h3>{{title}}</h3><div class=\"body\">{{quote}}</div><footer>{{date}} {{time}}</footer></div>",
  "css": ".my-receipt { background: #fffdf7; color: #222; padding: 26px; font-family: monospace; }"
}
```
可用占位符：`{{quote}}` `{{quotePlain}}` `{{thought}}` `{{thoughtPlain}}` `{{author}}` `{{handle}}` `{{user}}` `{{title}}` `{{song}}` `{{artist}}` `{{date}}` `{{time}}` `{{avatar}}` `{{userAvatar}}` `{{cover}}` `{{watermark}}` `{{themeClass}}`。
