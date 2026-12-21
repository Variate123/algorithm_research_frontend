# XAttnMark 音频水印复现

本项目将 XAttnMark 的 73,000 步 EMA 权重接入课程「算法研究平台」。从方法列表打开 XAttnMark，上传 WAV，写入消息并下载；将下载的 WAV 重新上传后，可独立检测并核对回读编号。

| 项目 | 信息 |
| --- | --- |
| 选题 | XAttnMark 音频水印 |
| 方法 ID | xattnmark_audio |
| Fork 与接入分支 | Variate123/algorithm_research_frontend / xattnmark-integration |
| 组号和成员分工 | 由小组确认后补充 |

复现依据是 Liu 等的论文《XAttnMark: Learning Robust Audio Watermarking with Cross-Attention》。本组实现包含共享消息嵌入、时间调制、交叉注意力和 TF 掩蔽训练。训练中的自定义对齐初始化和 SEANet 实现与原论文有差异。课程前端继承自 lym-lab 的上游仓库，推理中的 AudioCraft vendor 保留原 MIT 许可。

## 操作

1. 在「方法集合」选择 **XAttnMark 音频水印**。
2. 上传 **16 kHz、单声道、PCM16 WAV**（1–60 秒，最多 2 MiB），或点「用样例试一试」。
3. 选择「写入并回读」，输入 **0–65535** 的整数。留空时使用 **2026**。点击「开始处理」，下载带水印的 WAV 和 JSON 检测报告。
4. 上传下载的 WAV，将「操作」改为「仅检测」，再次处理。界面显示回读的消息；未检出时报告的 message 为 null。仅检测返回报告。

[原音频](public/samples/xattnmark_audio/input.wav) · [实际输出](public/samples/xattnmark_audio/output.wav) · [样例检测报告](public/samples/xattnmark_audio/report.json) · [方法配置](public/methods/xattnmark_audio.json)

## 本地启动

准备 Node.js 22 或更高版本，以及 Python 3.10 和组内交付的 XAttnMark_full73k_final.tar.gz。先单独解压、校验包中的 SHA256SUMS，再使用包的 requirements.txt 安装模型依赖。模型权重 SHA-256 为 68256b3fef4c2209bcde81a851d2574a77976729885ee051a320e335e675a27a。权重随交付包提供。

    npm install
    npm test
    npm run build

第一个终端启动模型，将路径替换为实际解压目录：

    python algorithms/xattnmark_audio/inference_service.py --model-dir /path/to/XAttnMark_full73k --device cpu --port 8787

第二个终端启动课程前端和适配服务：

    python algorithms/xattnmark_audio/gateway.py --dist dist --port 8790 --inference-port 8787

打开 <http://127.0.0.1:8790/#/methods/xattnmark_audio>。前端和接口由同一进程提供；适配服务接收课程规定的 multipart 数据，再把 WAV 转给本机模型服务。

## 华为云演示

ECS 上先启动原 xattnmark-demo 模型服务，在 checkout 中构建前端后，由 xattnmark-course.service 提供课程页面。通过 SSH 转发访问，不需要额外开放 ECS 入站端口：

    ssh -N -L 127.0.0.1:8790:127.0.0.1:8790 root@服务器公网IP

保持 PowerShell 窗口打开，在浏览器使用 <http://127.0.0.1:8790/#/methods/xattnmark_audio>。如果调整本地端口，网页也用相应端口。服务器停机期间不能现场推理。

## 已知限制

演示以 CPU 推理，上传后同步等待。取消前端等待时，已经开始的推理可能继续完成。输出 WAV 和 JSON 暂存在内存，链接最多有效 15 分钟，容量满时会提前清除最旧的结果；需留档请及时下载。样例回读使用固定 identity 阈值。变速后可能仍能检出水印，但无法准确回读。离线条件归因使用候选用户池，与页面直接回读的协议不同。

[模型推理源码与许可证](algorithms/xattnmark_audio/inference/) · [HTTP 适配代码](algorithms/xattnmark_audio/gateway.py) · [平台接入规范](docs/算法接入规范.md) · [课程提交指南](docs/算法提交指南.md)
