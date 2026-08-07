# 数据库与 ER 图

```mermaid
erDiagram
  USERS ||--o{ REFRESH_SESSIONS : owns
  USERS ||--o{ ACCOUNTS : owns
  USERS ||--o{ CATEGORIES : creates
  USERS ||--o{ TRANSACTIONS : records
  ACCOUNTS ||--o{ TRANSACTIONS : affects
  CATEGORIES ||--o{ TRANSACTIONS : classifies
  USERS ||--o{ BUDGETS : sets
  CATEGORIES ||--o{ BUDGETS : limits
  USERS ||--o{ AUDIT_LOGS : acts
```

金额使用 `DECIMAL(19,4)`，Python 使用 `Decimal`，避免二进制浮点误差。同一用户、分类、月份预算唯一；个人分类按用户、类型和规范化名称唯一。账目使用 `deleted_at` 软删除和 `version` 乐观锁。

组合索引覆盖账户状态、用户时间范围、用户分类时间范围等实际查询。进一步优化必须依据 MySQL 慢查询和 `EXPLAIN ANALYZE`。

