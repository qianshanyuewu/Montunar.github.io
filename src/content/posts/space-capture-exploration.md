---
title: '空间机械臂如何捕获非合作目标？'
date: '2026-12-12'
category: 'thinking'
slug: 'space-capture-exploration'
description: '为什么夹爪跟上了卫星，合拢时还是会夹空？用一个可交互的算例和 44 篇文献，拆解从感知到稳定保持的五个环节。'
---

想象一颗向右漂移的卫星。它一边向右走，一边逆时针自转。此刻，顶部那根供机械臂夹住的短柱，可能恰好静止。夹爪如果跟着卫星的质心往右走，手指合拢时，短柱还在指间吗？

<nav aria-label="调研与地面实验" style="display:flex; flex-wrap:wrap; gap:.45em 1em; margin-bottom:1.3em">
  <a href="assets/documents/space-capture-survey.html" target="_blank" rel="noopener">阅读完整调研报告 ↗</a>
  <a href="assets/documents/space-capture-survey.html#p1" target="_blank" rel="noopener">逐页汇报（7 页）↗</a>
  <a href="assets/documents/space-capture-ground.html#dlr" target="_blank" rel="noopener">DLR 仿真平台 ↗</a>
  <a href="assets/documents/space-capture-ground.html#demo" target="_blank" rel="noopener">实机 Demo 方案 ↗</a>
</nav>

报告选读了 12 篇论文，围绕三个问题展开。为什么要抓取非合作目标？现有研究做到了哪一步？从发现目标到稳定抓住它，还有哪些难点？

地面实验怎样模拟一颗被碰后会改变运动的卫星？两段官方视频介绍了德国航空航天中心（DLR）的在轨服务实验。我们另拟了一套托架交接方案，先验证机械臂能否在运动中夹住模型，再停稳取走。

在<a href="assets/documents/space-capture-atlas.html#metrics" target="_blank" rel="noopener">「抓捕难点」</a>里，试着把闭爪时间从 50 毫秒拖到 100 毫秒，再切换到「跟随抓取销」，看短柱有没有落在蓝色区域内。

再去「技术演进」里读<a href="assets/documents/space-capture-atlas.html#planning" target="_blank" rel="noopener">双臂规划论文 X01</a>。作者报告的 94.5% 衡量什么？把预测、接近和接触后的保持分开看，才能判断一项研究究竟验证了哪一步。

<a href="assets/documents/space-capture-atlas.html" target="_blank" rel="noopener">在新窗口打开完整图谱 ↗</a>

<iframe src="assets/documents/space-capture-atlas.html" title="空间机械臂非合作目标抓取研究图谱" loading="lazy" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox" style="display: block; width: 100%; height: 78vh; height: 78svh; margin-top: 1rem; border: 1px solid var(--line); border-radius: 8px;"></iframe>
