# 测试说明

自动化测试覆盖注册登录、Refresh Token 轮换、跨用户越权、分类类型、金额和时间边界、账目新增/修改/删除后的余额、预算唯一和超额、统计、管理员停用、会话失效和审计。

最近一次实测：7 tests passed，覆盖率 87%，Ruff 与 Mypy 通过。Vue TypeScript 生产构建通过；Element Plus 全量引入产生约 924 kB vendor chunk 警告，不影响功能，后续可按需导入优化。

`scripts/e2e_smoke.py` 通过 Nginx 和真实 MySQL/Redis 验证注册、账户、系统分类、账目、预算、缓存统计和管理员汇总。脚本使用合成数据和时间戳用户名，可重复执行。
