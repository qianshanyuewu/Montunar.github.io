# 技术栏目与研究生记录

历史技术文章保留原网址，归档地址为 `/categories/technology/`。

技术文章采用标题、摘要、发布日期、文章类型与主题标签的列表。
正文以阅读为主：桌面右侧目录、手机折叠目录，代码高亮与复制，LaTeX 公式、表格、图片和参考链接。
目录来自 Markdown 二、三级标题，至少有两个小节时显示；短文与 PDF 简介不生成空目录。
当前只有一篇《智慧控制理论简谈》，栏目计数与主题均从真实内容生成。

## 内容如何放

- `technology`：具身智能、AI 基础、论文阅读、复现记录、工程实践和问题排查。
- `updates`：研究生日常、阶段小结和生活记录，对应“干了啥”。
- `thinking`：读研中的思考、研究方法和较自由的随笔，对应“思考与探索”。

`tags` 按实际内容填写，例如“具身智能”“论文阅读”“PyTorch”。它们可参与全文搜索；
不要提前创建没有文章的主题、专题或系列。文章增多后，再增加主题筛选和系列导航。

## 技术文章模板

以下内容是写作模板，不是已发表文章。复制到 `src/content/posts/` 后替换标题、日期、slug、摘要和正文。
文件名必须与 slug 一致。日期填写实际写作日期。

````md
---
title: '这里填写文章标题'
date: '2026-10-17'
category: 'technology'
slug: 'replace-with-your-topic'
description: '这篇文章解决什么问题，读者可以带走什么。'
kind: 'note'
tags: ['具身智能', '论文阅读']
pinned: false
---

## 这篇记录什么

先写核心问题、适用场景和结论。未解决的问题也可以明确写出来。

## 背景与前提

交代论文来源、必要概念，或实验的软件、硬件和数据条件。

## 理解与过程

按问题展开，而不是把所有资料顺序堆在一起。
行内公式用 $x$，独立公式用下面的形式：

$$
L = \frac{1}{N}\sum_{i=1}^{N}(\hat{y}_i-y_i)^2
$$

### 代码与实现

代码围栏声明语言后会自动高亮，并提供复制按钮。

```python
def mean_squared_error(prediction, target):
    return ((prediction - target) ** 2).mean()
```

## 结果与局限

记录真实观测、失败尝试和仍需验证的假设。没有实验数据就不填写性能数字。

## 参考资料

列出实际阅读的论文、官方文档和代码仓库，注明版本或访问时间。
````

`kind` 支持：`note`（学习笔记）、`practice`（工程实践）、`research`（研究记录）、
`troubleshooting`（问题排查）；省略时为学习笔记。`tags` 省略时为空。

## 页面与实现依据

目录由 [Astro 内容集合的 render API](https://docs.astro.build/en/reference/modules/astro-content/#render)
返回的标题生成；[Astro / Shiki](https://docs.astro.build/en/guides/syntax-highlighting/) 生成代码高亮。
公式在构建时使用 remark-math 和 rehype-katex 渲染；KaTeX 样式与字体由站点本地提供。
复制使用浏览器 [Clipboard API](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText)，
失败时提示手动复制。技术阅读脚本随技术文章加载，首页不加载公式字体或技术阅读脚本。
