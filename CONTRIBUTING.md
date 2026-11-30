# 提交作品

欢迎推荐自己的作品，也欢迎补充你发现的书法 Vibe Coding 项目。

1. 在[作品目录](https://qiwei-ma.github.io/awesome-calligraphy-vibe-coding/)里按作品名和作者搜索，看看是否已经收录。
2. Fork 本仓库，把新作品加到 [`docs/projects.json`](docs/projects.json) 的 `projects` 数组末尾。修改已收录的作品时，直接更新对应条目。
3. 向本仓库的 `main` 发起 Pull Request。维护者会核对作品和链接，再决定是否合并。

[在 GitHub 编辑目录数据](https://github.com/qiwei-ma/awesome-calligraphy-vibe-coding/edit/main/docs/projects.json)

## 条目格式

```json
{
  "id": "example-project",
  "title": "作品名",
  "author": "作者公开使用的名字",
  "category": "practice",
  "description": "一句话说明怎么玩或有什么用。",
  "links": [
    {
      "label": "试玩",
      "url": "https://example.org/project"
    }
  ]
}
```

`id` 用小写英文字母、数字和连字符，避免与已有作品重名。`category` 从 `categories` 选一个，与作品的主要玩法对应。

至少提供一个公开可核对的原帖、试玩页或源码链接。可在小红书原帖里打开小工具的作品可以加上 `"inApp": true`。

## 作品图片

可选填 `image`，使用作者已公开发布的作品原封面或实际截图。你拥有图片使用权时，可以把图片放到 `docs/assets/projects/`，在 `src` 填写相对于 `docs/` 的路径。原图可公开访问且允许嵌入时，也可在 `src` 直接填写 HTTPS 图片地址。

用 `alt` 简述画面，在 `credit` 注明作者或来源，有原图出处时可填 `creditUrl`。授权要求署名或注明修改时，把相关信息写进署名，并通过 `license` 的 `label` 和 `url` 附上授权。只提交文字的作品会显示文字卡片。
