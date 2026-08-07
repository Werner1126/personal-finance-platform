# Linux 部署

在安装 Docker Engine 与 Compose Plugin 的 Linux 服务器执行：

```bash
git clone <repository-url>
cd personal-finance-platform
cp .env.example .env
# 修改全部密码、JWT_SECRET、域名和 COOKIE_SECURE
docker compose -f compose.prod.yaml build
docker compose -f compose.prod.yaml up -d mysql redis
docker compose -f compose.prod.yaml run --rm api alembic upgrade head
docker compose -f compose.prod.yaml run --rm api \
  python -m app.db.seed --admin-password '首次管理员强密码'
docker compose -f compose.prod.yaml up -d
curl -fsS http://127.0.0.1/health/ready
```

MySQL 与 Redis 不映射公网端口。生产环境应在宿主机或云负载均衡终止 HTTPS，保持 `COOKIE_SECURE=true`。更新时先备份 MySQL，再构建镜像、执行一次迁移并滚动启动。数据库卷和 Redis AOF 均需纳入备份策略，且应实际演练恢复。

