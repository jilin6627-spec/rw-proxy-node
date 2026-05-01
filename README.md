# Railway Proxy Node

这是一个轻量级、安全的 HTTP/HTTPS 代理服务器，专为 Railway 环境设计。

## 特性
- 支持标准 HTTP 代理。
- 支持 HTTPS CONNECT 隧道（用于加密流量）。
- 支持内置 Basic Auth 认证。
- 完美适配 Railway TCP Proxy。

## 部署到 Railway
1. 在 Railway 中创建一个新项目，连接到此 GitHub 仓库。
2. 设置环境变量（可选）：
   - `PROXY_USER`: 账号（默认: admin）
   - `PROXY_PASS`: 密码（默认: railway2026）
3. 在 Railway 项目设置中开启 **TCP Proxy**。

## 使用方法
当你开启 TCP Proxy 后，Railway 会给你一个地址，例如 `shuttle.proxy.rlwy.net:12345`。

### 1. v2rayN 填法
- 协议：`HTTP`
- 地址：`shuttle.proxy.rlwy.net`
- 端口：`12345` (填 Railway 分配给你的具体端口)
- 用户名：`admin`
- 密码：`railway2026`

### 2. 命令行测试
```bash
curl -x http://admin:railway2026@shuttle.proxy.rlwy.net:12345 https://www.google.com
```
