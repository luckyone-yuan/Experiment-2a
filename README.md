# 实验 2a（PsychoPy 2026.2.4 / PsychoJS）

本仓库包含一个 PsychoPy Builder 项目及其 PsychoJS 网页导出。网页提交通过 DataPipe experiment `tTgFBxDBEyJn`，由 DataPipe 写入该 experiment 已连接的 Google Drive 文件夹。短视频成瘾组和对照组共用同一 experiment ID。

## 网页文件

- `study2a.psyexp`：PsychoPy Builder 工程源文件。
- `build_project.py`：用 PsychoPy 2026.2.4 重新导出 PsychoJS 脚本和页面的构建脚本。
- `study2a.js`：PsychoPy Builder 导出的 PsychoJS 程序。
- `study2a_runtime.js`：实验页面与流程状态机。
- `style.css`、`index.html`：GitHub Pages 页面和样式。

PsychoJS 运行库从 `https://lib.pavlovia.org/psychojs-2026.2.4.js` 加载；网页不需要图像刺激，n-back 字母序列由程序生成。使用国内网络正式测试前，应确认该运行库网址、GitHub Pages 和 DataPipe 都可访问。

## 统一实验链接

所有参与者共用一个网址：

https://luckyone-yuan.github.io/Experiment-2a/

无需任何分组参数，参与者无需选择组别。新记录的 `group` 为 `null`，`group_assignment` 为 `match_by_participant_id_after_collection`；研究者收数后使用 `participant_id` 与研究一的分组表匹配。旧链接中的 `g` 参数不再用于分组。旧版已保存记录保留原有字段，并可在统一入口恢复。

## 数据字段与保存

每名被试完成后，页面向 DataPipe 提交一份 JSON 文件。文件中包括被试编号、手机号、组别和完整行为数据（NFC 回答、n-back 试次反应与正确率、主观评价、CAD 选择、抽中轮次及实验时长）。手机号和行为数据按研究者确认的方案保存在同一份记录中。文件名以被试编号开头，格式为 `被试编号_study2a_会话ID_final.json`（完成记录）或 `被试编号_study2a_会话ID_checkpoint_00001.json`（中途保存）。重试或补交时会附加原因与随机标识以避免重名。文件名不包含手机号；编号中的文件名特殊字符会替换为下划线，文件名编号部分最长 32 个字符，JSON 内保留完整原始编号。已上传的历史文件不会自动重命名。

作答过程中在本浏览器保存进度，并约每 60 秒尝试上传检查点；恢复网络和页面隐藏时也会尝试上传。完成后提交完整记录。关闭后可在同一设备、同一浏览器重新打开统一链接继续作答；未完成的 n-back 区块从该区块开始重做，原部分记录另存。离线数据需联网后再次打开页面才能补交，清除浏览器数据会移除尚未上传的本地记录。DataPipe experiment 需在后台启用接收新数据，并连接到目标 Drive 文件夹。

## 更新或重新导出

在安装 PsychoPy 2026.2.4 的 Python 环境中运行：

```bash
python build_project.py
```

重新导出后，应检查 `study2a.js` 仍使用固定 PsychoJS 版本，并保留本构建脚本对被试信息弹窗和在线页面的修改。不要将参与者数据文件提交到此公开仓库。

## GitHub Pages 部署

仓库内 `.github/workflows/pages.yml` 会在 `main` 更新时发布站点。首次启用时，在 GitHub 仓库 Settings → Pages → Build and deployment 中将 Source 设为 **GitHub Actions**。待 Actions 部署成功后，再检查上面的统一实验链接。

## 收数前验收

由中国大陆实际参与者网络和拟使用的电脑浏览器完整试跑：

1. 打开统一实验链接，页面与 PsychoJS 运行库成功加载。
2. 完成编号/手机号登记、设备检查、17 项 NFC、四级 n-back、主观评价和 CAD。
3. 完成抽中的 32 试次 n-back 区块并提交。
4. 在 DataPipe experiment 后台确认该次提交成功，并在关联 Google Drive 文件夹确认收到 JSON 文件。
5. 打开 JSON 核对 `participant_id`、`phone`、`group`（新记录应为 `null`）和行为数据字段。

只有以上链路在国内网络实测成功后，才开始正式招募。


