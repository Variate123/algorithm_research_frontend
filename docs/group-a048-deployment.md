# A048 组部署与接口

## 本地和云端访问

本地安装和启动见[根目录 README](../README.md)。阶段验收在华为云 ECS 上完成，前端和推理均使用回环地址。已有权限的用户先在华为云控制台启动 ECS，再建立 SSH 隧道：

    ssh -N -o ExitOnForwardFailure=yes -L 127.0.0.1:8790:127.0.0.1:8790 <SSH用户>@<ECS公网IP>

保持 SSH 窗口开启，打开 [A048 组方法页](http://127.0.0.1:8790/#/methods/group_a048_xattnmark_audio)。如果 8790 已占用，换一个本机端口，并相应修改浏览器地址。公网 IP 与账号由小组授予有权限的演示者。

## 在已有华为云环境更新课程页面

推理服务 xattnmark-demo.service 已部署，监听 127.0.0.1:8787。以服务器上具备部署权限的账户在该分支 checkout 的根目录构建与安装课程前端：

    npm install
    npm test
    npm run build
    sudo install -d /opt/xattnmark-course/algorithms/group_a048_xattnmark_audio
    sudo cp -r dist /opt/xattnmark-course/
    sudo install -m 0644 algorithms/group_a048_xattnmark_audio/gateway.py \
      /opt/xattnmark-course/algorithms/group_a048_xattnmark_audio/gateway.py
    sudo install -m 0644 algorithms/group_a048_xattnmark_audio/xattnmark-course.service \
      /etc/systemd/system/xattnmark-course.service
    sudo systemctl daemon-reload
    sudo systemctl enable xattnmark-course.service
    sudo systemctl restart xattnmark-course.service

课程 systemd 单元依赖 `xattnmark-demo.service`。正式模型目录为 `/opt/xattnmark-demo/paperfast-119/report`。将 Release 解压出的模型文件与本仓库的校准配置、四张结果表、样例组装在同一个目录，步骤见根目录 README。服务需调用本仓库的 `inference_service.py`，它会拒绝加载与校准配置来源不一致的导出包。云端部署同步更新两项服务，核对 `/healthz` 的模型名、EMA SHA-256 与 `identity_threshold=0.9938837289810181`。 [课程部署单元](../algorithms/group_a048_xattnmark_audio/xattnmark-course.service)

检查云端服务：

    systemctl is-active xattnmark-demo xattnmark-course
    curl -fsS http://127.0.0.1:8787/healthz
    curl -fsS http://127.0.0.1:8790/methods/group_a048_xattnmark_audio.json
    journalctl -u xattnmark-course -n 50 --no-pager

## HTTP 接口

POST /api/xattnmark/process 接收 multipart/form-data：

| 字段 | 内容 |
| --- | --- |
| input_file | 一份符合格式限制的 WAV |
| method_id | group_a048_xattnmark_audio |
| parameters | JSON 字符串，如 {"mode":"embed","message":2026,"reduced_strength":true}。reduced_strength 可省略；默认关闭（1.0 倍），开启为 0.5 倍，仅写入时生效。 |

例如，先运行两项服务，再在仓库根目录执行：

    curl --fail-with-body \
      -F 'method_id=group_a048_xattnmark_audio' \
      -F 'parameters={"mode":"embed","message":2026}' \
      -F 'input_file=@public/samples/group_a048_xattnmark_audio/input.wav;type=audio/wav' \
      http://127.0.0.1:8790/api/xattnmark/process

成功返回 message 和 artifacts。每个结果含 kind、label、filename、url，将 url 按课程站点地址解析即可试听或下载。仅检测使用 {"mode":"detect"}。非法参数返回 400，文件过大返回 413，格式不符返回 422，模型暂不可用或繁忙返回 503。前端和接口同源部署。

结果最多在内存中保留 15 分钟，超过缓存容量时旧结果可能提前失效。关闭窗口或清空页面会释放浏览器引用，服务器已开始的请求可能继续执行。
