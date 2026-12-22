# Sinuo Sun · Robotics Engineering

个人科研主页，使用纯 HTML、CSS 和 JavaScript。站点默认显示英语，中文切换保存在当前浏览器。页面只加载本地资源，没有追踪脚本、构建步骤或外部字体依赖。

## 预览

直接打开 `index.html`，或在仓库目录运行以下命令后访问 [本机预览](http://127.0.0.1:4173/)。

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

当前设计在 `design/personal-field-notes` 分支上。预览无需合并，仓库的 Pages 设置保持原样。

## 维护

- `index.html` 包含英文内容、对应的 `data-zh` 译文、论文与公开笔记链接。关闭 JavaScript 后英文正文与链接仍可阅读。
- `styles.css` 包含排版、响应式布局和打印规则。主要配色位于开头的 CSS 变量中。
- `app.js` 处理语言偏好、移动导航、图鉴切换和引用复制。更换论文时请同时核对复制文本的年份、期刊与卷期信息。
- `motion-studies.js` 通过 Canvas 与 SVG 绘制水流、感知位置、波面、电场和页尾海面。图示均为概念演示，不使用实验测量或实验室工程文件。
- 图鉴旁的暂停键控制所有动效。页面尊重系统的减少动态效果设置，并在标签页不可见和图形离开视口后暂停绘制。
- `assets/tuna.jpg` 和 `assets/shark.jpg` 是为本站生成的仿版画插图，仅用于说明概念。标注的位置与数量不代表实测解剖数据。页眉图标为手绘 SVG。
- 旧版画廊的静态素材及样式保留在仓库中，当前页面不加载它们。旧版馆藏图像出自大都会艺术博物馆的公共领域藏品[克律西波斯大理石头像](https://www.metmuseum.org/art/collection/search/251787)和[伦勃朗《亚里士多德与荷马半身像》](https://www.metmuseum.org/art/collection/search/437394)。旧版纸张习作是生成式插图。

## 内容核对

更新研究经历时区分合成数据基准测试和实体传感器实验。只列出可公开的经历、正式发表的论文与公开仓库。论文记录可通过 [DOI](https://doi.org/10.1088/1748-3190/ae9d1e) 核对。
