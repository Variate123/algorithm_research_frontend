# A048 组：XAttnMark 音频水印复现

## 1. 小组与项目

| 项目 | 内容 |
| --- | --- |
| 组号 | A048 |
| 选题 | XAttnMark 音频水印复现 |
| 方法 ID | group_a048_xattnmark_audio |
| 本组仓库与分支 | [Variate123/algorithm_research_frontend · xattnmark-integration](https://github.com/Variate123/algorithm_research_frontend/tree/xattnmark-integration) |

| 成员 | GitHub | 分工 |
| --- | --- | --- |
| 喻祖源 | [yuzuyuan](https://github.com/yuzuyuan) | 复现训练 |
| 沈梓源 | [Variate123](https://github.com/Variate123) | 评测与部署 |

本项目将复现模型接入课程「算法研究平台」。用户上传音频后可以写入一个 16 位消息，下载带水印的 WAV，再重新上传并回读核对。使用已有水印音频时，也可单独运行检测。

## 2. 论文与代码来源

- 论文为 Yixin Liu、Lie Lu、Jihui Jin、Lichao Sun 和 Andrea Fanelli 的《XAttnMark: Learning Robust Audio Watermarking with Cross-Attention》（2025 年预印本，本次对照 v3）。[arXiv 论文](https://arxiv.org/abs/2502.04230v3)
- 平台前端基于课程上游代码的 bc0f399。SEANet 相关组件参考 Meta AudioCraft，随源码保留第三方许可。[课程上游版本](https://github.com/lym-lab/algorithm_research_frontend/tree/bc0f3995608f42b1b225e087f8062287e32376b7) · [AudioCraft](https://github.com/facebookresearch/audiocraft) · [第三方许可证](algorithms/group_a048_xattnmark_audio/inference/xattnmark_repro/vendor/LICENSE)
- 推理使用本组 73,000 步 EMA 导出版本。训练使用了自定义对齐初始化，SEANet 实现与论文有差异。 [推理源码](algorithms/group_a048_xattnmark_audio/inference/) · [模型元数据](algorithms/group_a048_xattnmark_audio/inference/metadata.json)

## 3. 本组实现内容

| 功能 | 完成情况与验证 |
| --- | --- |
| 论文核心模块 | 复现共享消息嵌入、时间调制、交叉注意力和 TF 掩蔽训练，导出完整模型的 73k EMA 权重。 |
| 水印写入与检测 | 支持按秒写入 16 位消息，导出 PCM16 WAV 后重新检测。支持上传已有音频进行独立检测。 |
| 课程页面接入 | 方法加入课程目录，使用平台已有的样例、文件上传、参数、试听及下载组件。后端接收 multipart 请求，并返回 WAV 和 JSON 下载地址。 |
| 评测与案例 | 保留 MusicCaps 的 16 种编辑结果、音质消融表及一组真实输入输出。 |
| 华为云部署 | 课程前端和模型服务已在 ECS 搭建并完成样例写入、下载与重传检测。网页通过 SSH 隧道访问，当前演示使用 CPU 推理。 |

## 4. 输入、输出与参数

| 输入字段 | 类型 | 必填 | 限制 |
| --- | --- | --- | --- |
| input_file | WAV 音频 | 是 | 16 kHz、单声道、PCM16，1–60 秒，最多 2 MiB |

| 参数字段 | 类型 | 默认值与范围 | 用途 |
| --- | --- | --- | --- |
| mode | 选项 | embed 或 detect，默认 embed | 写入并回读，或仅检测 |
| message | 整数 | 0–65535，留空使用 2026 | 写入的 16 位消息；仅检测时不使用 |
| reduced_strength | 开关 | 默认关闭（1.0 倍），开启为 0.5 倍 | 降低嵌入时的水印幅度；仅检测时不使用 |

写入返回带水印的 output.wav 和检测报告 report.json。仅检测返回 report.json。检测分数达到约 0.97723 的 identity 阈值时，message 给出回读整数；未检出时为 null。写入报告中的 verified 表示导出 WAV 被检出且回读值等于写入值。

## 5. 环境与安装

云端验证环境为华为云 ECS、Ubuntu 22.04、Python 3.10、PyTorch 2.5.1（cu118 构建，以 CPU 模式运行）和 NumPy 2.2.6。前端需要 Node.js 22 或更新版本。交付包另提供 PyTorch 2.1.0 的 Python 3.10 依赖配方，可用于本地 CPU 推理。运行推理无需下载训练集或验证集。 [交付依赖](algorithms/group_a048_xattnmark_audio/inference/requirements.txt)

从 [GitHub Release 下载 XAttnMark_full73k_final.tar.gz](https://github.com/Variate123/algorithm_research_frontend/releases/download/a048-xattnmark-73k-v1.0.0/XAttnMark_full73k_final.tar.gz)，放到本仓库根目录后，在 Linux 或 WSL 执行：

    echo 'a4ed284b579610072b6ac3f82b2c67963c9b97789f5fa2bbfd94922f7379bc49  XAttnMark_full73k_final.tar.gz' | sha256sum -c
    mkdir -p models
    tar -xzf XAttnMark_full73k_final.tar.gz -C models
    (cd models/XAttnMark_full73k && sha256sum -c SHA256SUMS)
    python3.10 -m venv .venv
    . .venv/bin/activate
    python -m pip install -r models/XAttnMark_full73k/requirements.txt
    npm install
    npm test
    npm run build

权重文件位于 models/XAttnMark_full73k/full_73000_ema.pt，SHA-256 为 68256b3fef4c2209bcde81a851d2574a77976729885ee051a320e335e675a27a。GitHub 仓库提供代码和公开样例，权重通过交付包提供。

## 6. 启动与运行

在仓库根目录，用第一个终端启动推理服务：

    . .venv/bin/activate
    python algorithms/group_a048_xattnmark_audio/inference_service.py --model-dir models/XAttnMark_full73k --device cpu --port 8787

用第二个终端启动课程页面和 HTTP 适配：

    python3 algorithms/group_a048_xattnmark_audio/gateway.py --dist dist --port 8790 --inference-port 8787

1. 打开 [XAttnMark 方法页](http://127.0.0.1:8790/#/methods/group_a048_xattnmark_audio)，也可从「方法集合」进入。
2. 点击「用样例试一试」，选择「写入并回读」，保留消息 2026，点击「开始处理」。
3. 在「处理结果」查看输入和输出的检测分数、阈值、判定及消息回读。需要试听较低强度时，开启「降低水印强度」并重新运行。下载输出 WAV 和 JSON 报告。把下载的 WAV 重新上传，切换到「仅检测」，再次运行，核对回读消息。

前端通过同站点 /api/xattnmark/process 请求推理。开发时保持两项服务运行，再用 npm run dev 启动 Vite，其 API 代理指向 8790。云端访问、服务检查和版本更新步骤见附加说明。 [方法配置](public/methods/group_a048_xattnmark_audio.json) · [HTTP 适配](algorithms/group_a048_xattnmark_audio/gateway.py) · [部署与接口说明](docs/group-a048-deployment.md)

## 7. 样例与实际结果

| 样例 | 输入 | 输出 | 参数 | 观察重点 |
| --- | --- | --- | --- | --- |
| 5 秒原创合成音 | [input.wav](public/samples/group_a048_xattnmark_audio/input.wav) | [output.wav](public/samples/group_a048_xattnmark_audio/output.wav) · [report.json](public/samples/group_a048_xattnmark_audio/report.json) | mode=embed，message=2026 | 输入未检出，输出检出并读回 2026，16/16 位一致。 |

离线 16 种编辑平均检测准确率为 **99.86%**，平均条件归因为 **94.93%**。变速下检测准确率为 **98.02%**，条件归因为 **19.64%**。完整模型的 SI-SNR 为 **12.22 dB**、PESQ 为 **2.48**，均低于论文表中的数值。 [案例与结果分析](docs/group-a048-results.md)

## 8. 验证与已知限制

- npm test 和 npm run build 已通过。云端验收覆盖样例写入、输出下载、再次上传读回、报告下载以及错误 WAV 拒收。A048 组规范化版本在本地浏览器复测了这些流程，并用另一段普通话合成语音写入、回读消息 48，16/16 位一致。
- 云端现场演示要求 ECS 开机并建立 SSH 隧道。停机期间可在 GitHub 查看代码、样例和报告。
- 推理同步返回，长音频等待时间随素材和负载变化。关闭页面或取消等待后，已开始的推理可能继续。任务输出保存在内存中，链接最多有效 15 分钟，容量满时会先清除最早的结果，请及时下载。
- 页面使用固定 identity 阈值直接回读消息。离线条件归因按编辑校准阈值，并使用候选用户池。现场样例与离线指标应分别解读。

## 9. 附加文档

- [部署、访问、HTTP 接口和故障排查](docs/group-a048-deployment.md)
- [案例、复现结果与音质消融](docs/group-a048-results.md)
- [算法接入规范](docs/算法接入规范.md) · [接入自查清单](docs/接入自查清单.md) · [课程提交指南](docs/算法提交指南.md)
