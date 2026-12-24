# A048 组案例与结果分析

## 云端案例

用 73,000 步 EMA 权重对 5 秒原创合成音写入消息 2026，再从导出的 PCM16 WAV 重新检测。

| 指标 | 结果 |
| --- | --- |
| 原音频检测分数 | 0.39%，未检出 |
| identity 检测阈值 | 97.72% |
| 输出 WAV 检测分数 | 99.99%，检出 |
| 写入 / 回读消息 | 2026 / 2026，16 位全部一致 |
| 输出裁剪比例 | 0% |

可对照[原音频](../public/samples/group_a048_xattnmark_audio/input.wav)、[带水印音频](../public/samples/group_a048_xattnmark_audio/output.wav)和[样例检测报告](../public/samples/group_a048_xattnmark_audio/report.json)。检测分数是对单个文件的评分。试听可以比较听感，零裁剪只说明输出幅度没有越界。

## MusicCaps 离线评测

16 种编辑平均检测准确率 **99.86%**、TPR **99.77%**、FPR **0.064%**、AUC **0.99970**。平均条件归因 **94.93%**。变速时检测准确率为 **98.02%**，条件归因为 **19.64%**；候选池为 10,000 时，变速归因为 **11.22%**。

| 模型 | SI-SNR (dB) ↑ | PESQ ↑ | STOI ↑ | ViSQOL ↑ | 残差响度 (LUFS) ↓ |
| --- | ---: | ---: | ---: | ---: | ---: |
| 完整模型 | 12.22 | 2.48 | 0.914 | 4.62 | −29.39 |
| 去掉 TF 损失 | 8.66 | 2.40 | 0.930 | 4.42 | −23.63 |
| 固定 γ | 12.48 | 2.50 | 0.914 | 4.62 | −29.65 |

去掉 TF 损失后，SI-SNR 下降约 3.56 dB，残差响度升高约 5.75 LUFS。固定 γ 与完整模型接近，单次结果不足以证明带宽自适应有稳定收益。论文 Table 4 的完整模型报告了 29.00 dB SI-SNR 和 4.43 PESQ，本次复现仍有音质差距。交付包未包含可重画 Figure 6 的逐步训练日志。

条件归因只统计已检出的样本，并在候选用户池中匹配。离线阈值按编辑校准，课程页面则使用固定阈值直接回读。以下原始汇总表来自 73k 复现交付包：

- [Table 1：各编辑的检测与归因](../algorithms/group_a048_xattnmark_audio/results/Table1.csv)
- [Table 4：音质与损失消融](../algorithms/group_a048_xattnmark_audio/results/Table4.csv)
- [Table 6：检测准确率与 AUC](../algorithms/group_a048_xattnmark_audio/results/Table6.csv)
- [Table 7：不同候选池的归因](../algorithms/group_a048_xattnmark_audio/results/Table7.csv)
