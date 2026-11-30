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

可选填 `image`。将有权分享的截图或封面放到 `docs/assets/projects/`，在 `src` 写相对于 `docs/` 的路径，在 `alt` 简述画面。图片需要署名时，用 `credit` 补充作者或来源。未提供项目图片的作品会显示对应分类的配图。

目录的首页主图与五类玩法配图用内置 ImageGen 生成。配图以暖色宣纸、墨迹和朱红印章为共同元素，分别描绘砚台与毛笔、拓片字形拼图、纸上运笔、墨滴涟漪、侧光下的碑帖展陈和笔法对照。主图在 `docs/assets/hero.webp`，分类配图在 `docs/assets/covers/`。《苏轼的撤销键》的作品图来自作者已公开的原帖配图。
