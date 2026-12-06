# 智能家居服务平台-毕业设计

一体化实现平台端-硬件端-通信全过程

## 技术栈

- **前端**：Vue 3、Vite、Vue Router、Pinia、Element Plus、ECharts
- **后端**：Node.js、Express
- **数据库**：MongoDB、Mongoose
- **设备通信**：MQTT、MQTT over WebSocket（Aedes 提供内置 Broker），通过 Node SerialPort 实现串口通信
- **硬件固件**：STM32、C 语言、PlatformIO
- **容器部署**：Docker、Docker Compose

## 演示

![演示](demo.png)

https://github.com/user-attachments/assets/32a3d622-df54-44d0-a60e-288b8226c56e

## Docker 部署

使用 Docker Compose 构建并启动 Web 应用和内置 MQTT 服务，同时运行 MongoDB。以下命令均在仓库根目录执行。

### 1. 准备环境

安装并启动 Docker，确认 Compose 可用：

```bash
docker compose version
```

### 2. 修改生产配置

编辑 [`.env.production`](.env.production)，将 `MONGO_URL` 改为：

```dotenv
MONGO_URL=mongodb://mongo:27017/smart-home
```

`mongo` 是 [Compose 文件](docker-compose.yaml)中的数据库服务名。应用容器内的 `localhost` 指向应用容器自身，不能用来连接另一个容器。

- **本机访问**：保留默认的 `VITE_SERVER_URL` 和 `VITE_MQTT_SOCKET_URL`。
- **局域网访问**：将这两个地址中的 `localhost` 改为部署主机的局域网 IP 或域名，保留 WebSocket 地址的 `/mqtt` 路径。例如 `http://192.168.1.10:3000` 和 `ws://192.168.1.10:8083/mqtt`。这两个值会打包进前端，修改后需要重新构建镜像。
- **端口限制**：Compose 默认把端口发布到宿主机。无需从宿主机直连数据库时，删除 `mongo` 服务下的 `ports` 映射（`27017:27017`），不影响容器间连接。仅在本机使用时，可将应用的端口映射也绑定到 `127.0.0.1`（例如 `127.0.0.1:3000:3000`）。不要直接把默认配置暴露到公网。

### 3. 构建并启动

```bash
docker compose up -d --build
docker compose ps
docker compose logs --tail=100 app mongo
```

如果首次启动时应用因 MongoDB 尚未就绪而退出，确认数据库启动后执行 `docker compose up -d app`，再查看应用日志。

### 4. 访问和验证

| 服务 | 本机默认地址 |
| --- | --- |
| Web 管理界面 | `http://localhost:3000` |
| MQTT（设备接入） | `mqtt://localhost:1883` |
| MQTT over WebSocket（浏览器） | `ws://localhost:8083/mqtt` |

在浏览器打开管理界面。服务首次连接数据库时，如果 `sa` 账号不存在，会按[初始化代码](src/server/models/index.js)创建该管理员账号。初始密码见该文件；登录后请尽快更换。使用其他设备接入 MQTT 时，将地址中的 `localhost` 换成部署主机的地址。

### 5. 更新和停止

- 更新代码或生产配置后，运行 `docker compose up -d --build` 重新构建并启动。
- 运行 `docker compose down` 停止并移除容器。MongoDB 数据保存在 `mongo-data` 命名卷中，普通 `down` 会保留该卷。不要在需要保留数据时加 `-v`。