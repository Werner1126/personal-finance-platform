# 架构设计

```mermaid
flowchart LR
  U["普通用户 / 管理员"] --> N["Nginx + Vue 3"]
  N --> A["FastAPI 模块化单体"]
  A --> M[(MySQL)]
  A --> R[(Redis)]
```

Controller 只处理 HTTP 与依赖注入；Service 负责金额规则、资源归属和事务；Repository 封装带 `user_id` 的资源查询；SQLAlchemy/Alembic 负责持久化和迁移。Redis 仅缓存可重建统计，不作为余额或账目的事实来源。

账目修改先撤销旧账户影响，再校验并应用新影响，最后与账目版本一起提交。任一校验或数据库错误都会回滚整个事务。普通资源接口从 Token 获取用户 ID，不接受客户端指定任意 `user_id`。

