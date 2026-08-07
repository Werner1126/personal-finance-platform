# 个人财务管理平台

面向个人用户的全栈财务后台，重点展示金额精度、用户数据隔离、账目与余额事务一致性、预算规则和统计聚合。项目不连接真实银行，不提供支付、投资建议或虚构 AI 功能。

## 核心功能

- 注册登录、短期 JWT、HttpOnly Refresh Token 轮换与退出失效
- 现金、银行卡、电子钱包账户及余额管理
- 系统/个人收支分类，已使用分类只能归档
- 收支账目新增、修改、软删除，余额影响在同一事务撤销和重算
- `version` 乐观锁避免并发覆盖
- 月度分类预算、已用金额、剩余和超预算状态
- 收支汇总、分类占比和最多 24 个月连续趋势
- Redis 历史统计缓存；账目变化按用户主动失效，Redis 故障回退 MySQL
- 管理员用户状态、非敏感系统汇总和审计记录
- 参数校验、统一错误、请求 ID、访问日志、Swagger 和健康检查

## 技术栈

FastAPI、SQLAlchemy 2、Alembic、MySQL 8.4、Redis 7.4、Vue 3、TypeScript、Element Plus、Nginx、Docker Compose。

## 一键启动

```powershell
docker compose up -d --build mysql redis
docker compose run --rm api alembic upgrade head
docker compose run --rm api python -m app.db.seed --admin-password "自行设置的管理员密码"
docker compose up -d
```

- Web：http://localhost:8081
- Swagger：http://localhost:8081/docs
- API 直连：http://localhost:8100
- 就绪检查：http://localhost:8081/health/ready

管理员用户名是 `admin`，密码为初始化命令提供的值。普通用户可在页面注册。

## 质量验证

```powershell
cd backend
python -m pytest --cov=app
python -m ruff check .
python -m mypy app
cd ..\frontend
npm run build
```

容器启动后运行真实业务闭环：

```powershell
python scripts\e2e_smoke.py --admin-password "初始化时的管理员密码"
```

## 文档

- [架构设计](docs/architecture.md)
- [数据库设计](docs/database.md)
- [Linux 部署](docs/deployment-linux.md)
- [测试说明](docs/testing.md)

## 已知边界

- 首期仅支持人民币，不实现汇率与多币种。
- 账户余额是便于查询的派生值，所有修改必须经过 Service 事务，禁止直接改库。
- 月度口径当前按 UTC 存储边界计算；若发展为多时区产品，应为用户保存 IANA 时区并按本地月转换为 UTC 查询边界。
- 未进行正式压测，因此不声明 QPS、P99 或性能提升比例。

