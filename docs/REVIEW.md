# Docs Review — README, FEATURES, DATABASE

This review covers docs/README.md, docs/FEATURES.md, and docs/DATABASE.md. It highlights inconsistencies, potential pitfalls, and proposes concrete fixes and clarifications.

## Summary

- Scope mismatch: The repository currently contains documentation and a Next.js demo under `docs/ai-info-aggregator`, but the docs describe a full monorepo with `frontend/`, `backend/`, `deployment/`, Docker, and Makefiles that are not present.
- README has several broken references (paths, Docker Compose, LICENSE) and a few tooling mismatches (Axios not in deps, path assumptions).
- FEATURES is generally coherent for a front‑end demo but includes keyboard shortcuts that conflict with browser defaults and naming differences vs. DB schema.
- DATABASE has several MySQL 8.0 issues (query cache removed; view definition invalid with parameter placeholders), a few schema pitfalls (percent field sizing, language code length, strict NOT NULLs), and operational details that warrant tightening (key encryption, migration/backup scripts hygiene).

---

## docs/README.md

Issues
- Nonexistent paths and files:
  - Shows a repo tree with `frontend/`, `backend/`, `deployment/docker`, `deployment/k8s`, `Makefile`, etc., but these do not exist in this repository. The only runnable example code lives under `docs/ai-info-aggregator`.
  - Instructions like `cd infomind/backend` and `cd infomind/frontend` do not match the current repository layout.
- Docker Compose: Mentions `docker-compose up -d` and deployment directories, but there is no `docker-compose.yml` or deployment files.
- LICENSE: Mentions MIT and links to `LICENSE`, but there is no `LICENSE` file.
- Tooling mismatch:
  - Lists Axios under “状态管理”，but Axios is not present in `docs/ai-info-aggregator/package.json`; the demo uses `fetch` instead.
  - `pnpm 7.0+` is stated; modern environments commonly use PNPM 9+. Not strictly wrong, but may be outdated.
- shadcn/ui init instructions:
  - Running `npx shadcn-ui init` on a codebase that already includes `components.json` and a full `components/ui/*` set (as in `docs/ai-info-aggregator`) can cause duplication and conflicts. The doc should clarify context/path and when to skip init.
- Branding/path inconsistency:
  - The doc refers to the project as “InfoMind” while the repo is named “echoes” and the only app source is a demo under `docs/ai-info-aggregator`.

Suggested fixes
- Add a repository‑specific preface clarifying current scope:
  - “This repository currently contains documentation and a Next.js demo at `docs/ai-info-aggregator`. The `frontend/` and `backend/` modules shown in this README represent the intended full architecture but are not yet included.”
- Adjust “项目结构” and all path references to reflect what exists:
  - Either (A) update the tree to the actual layout and point users to `docs/ai-info-aggregator`, or (B) clearly tag the large tree as “目标结构（规划中）/Proposed layout” and add a separate “当前仓库结构/Current layout” section.
- Remove or park Docker instructions until `docker-compose.yml` and deployment files exist. Alternatively, add a TODO note: “Docker compose files pending; section is a placeholder.”
- Either add a `LICENSE` file or change the README to say “License: TBD”.
- Replace Axios in the tech stack with `fetch` (or add Axios to dependencies and code samples if you intend to use it).
- Clarify shadcn steps:
  - If using the demo app, say “Components are already installed under `docs/ai-info-aggregator/components` — do not re‑init unless starting a new app.”
- Environment/tooling:
  - Consider bumping PNPM requirement to 9+ if you standardize on modern tooling.

---

## docs/FEATURES.md

Strengths
- Clear, user‑oriented breakdown of features; fits a front‑end demo and future full‑stack roadmap.
- Data structures are illustrative and helpful for front‑end modeling.

Issues
- Keyboard shortcuts conflict with browser/system defaults:
  - `Ctrl/Cmd + R` is reserved for page reload; hijacking it degrades UX.
  - Consider `Ctrl/Cmd + Shift + R` also conflicts on some platforms.
- Naming consistency:
  - Front‑end interfaces use camelCase (e.g., `aiSummary`), while DB schema uses snake_case (e.g., `ai_summary`). The doc should note the mapping or unify conventions.
- Scope vs. backend reality:
  - The doc promises batch AI analysis, recommendation, etc., but in the current repo there is no backend implementation. Good to tag sections as “已实现（前端Demo）” vs “规划/未来”.

Suggested fixes
- Change or remove conflicting shortcuts. Safer defaults:
  - Search: `Ctrl/Cmd + K` (keep)
  - Theme: `Ctrl/Cmd + Shift + L` or app‑specific keys, avoid overriding reload.
- Add a short “命名约定” note clarifying FE camelCase vs. API/DB snake_case and the mapping policy.
- Add status tags per feature: Implemented in demo / Planned (requires backend) / In progress. This will align expectations.

---

## docs/DATABASE.md

Critical issues
- MySQL query cache settings are invalid for MySQL 8.0:
  - `query_cache_type` and `query_cache_size` were removed; including them will cause startup errors. Remove the entire “查询缓存” block.
- Invalid view definition with parameter placeholder:
  - The example `CREATE VIEW searchable_articles AS ... MATCH(...) AGAINST(? ...)` is not valid SQL. Views cannot include parameter placeholders. Use a view without the AGAINST argument or document dynamic queries, or consider a materialized search table.
- Percent field sizing:
  - `bookmarks.read_progress DECIMAL(3,2)` can only hold up to 9.99, which is incompatible with a “百分比” (0–100). Use `TINYINT UNSIGNED` (0–100) or `DECIMAL(5,2)` if fractional percentages are needed.

Schema quality/pitfalls
- `articles.published_at TIMESTAMP NOT NULL` is too strict for some RSS/manual entries; allow NULL or provide a default policy (e.g., use fetched time when missing). Consider `TIMESTAMP NULL` with an index.
- `tags.count` and `categories.article_count` are denormalized counters. The doc should define how they are maintained (triggers vs. application updates) and how they are reconciled.
- `tags` uses a column named `count`. While valid, it is easy to confuse with the COUNT() function. Prefer `usage_count` or `article_count`.
- `tags` lacks soft‑delete semantics while many tables include `deleted_at`. Decide whether tags are soft‑deleted for consistency.
- Language code length:
  - `articles.language VARCHAR(10)` may be too short for full BCP‑47 tags (e.g., `zh-Hant-HK`). Recommend `VARCHAR(20)`.
- ENUM proliferation:
  - Extensive use of ENUMs (e.g., statuses) makes evolving values harder. Consider lookup tables or CHECK constraints for fields expected to change.
- Unique URL strategy:
  - `articles.url UNIQUE` means a single canonical record per URL across all users, which is acceptable for a global article store. If you plan true multi‑tenant isolation or per‑user drafts, consider either `(user_id, url)` unique or a separate association table; document the intended model.
- JSON indexing:
  - Several JSON fields (e.g., `ai_analysis.key_points`, `rss_feeds.headers`) may require generated columns or functional indexes for performant querying. Add guidance/examples if you plan to filter on them.

Operational/configuration
- MySQL config block:
  - Remove query cache. Add notes that values like `innodb_buffer_pool_size` should be sized to the host (e.g., 50–70% of RAM) instead of a fixed 1G.
  - `expire_logs_days` is deprecated in modern 8.0; prefer `binlog_expire_logs_seconds`.
- Backup/migration scripts hygiene:
  - Avoid `-p$DB_PASS` in scripts (leaks via process list and shell history). Prefer `MYSQL_PWD` env var, `--defaults-extra-file`, or non‑interactive secrets consumption.
  - Provide a `.env.example` for DB connection vars used by scripts.

Indexing/search
- FULLTEXT indices on InnoDB are fine in 8.0+, but for Chinese content you may need the ngram parser (`WITH PARSER ngram`) or alternative search solutions; add a note if Chinese search is a priority.
- Composite indexes look reasonable; consider covering indexes for the top API queries once endpoints are finalized.

Suggested fixes (snippets)
- Remove query cache from my.cnf example and modernize binlog expiry:
```ini
[mysqld]
character-set-server = utf8mb4
collation-server = utf8mb4_unicode_ci
default-time-zone = '+00:00'

# InnoDB sizing (example; tune per host)
innodb_buffer_pool_size = 4G
innodb_log_file_size = 512M
innodb_file_per_table = 1
innodb_flush_log_at_trx_commit = 1

# Connections
max_connections = 200
connect_timeout = 60

# Slow query log
slow_query_log = 1
slow_query_log_file = /var/log/mysql/slow.log
long_query_time = 2

# Binlog (if using replication/point‑in‑time)
log-bin = mysql-bin
binlog_format = ROW
binlog_expire_logs_seconds = 604800  # 7 days
```

- Fix read_progress data type:
```sql
ALTER TABLE bookmarks
  MODIFY COLUMN read_progress TINYINT UNSIGNED DEFAULT 0 COMMENT '0-100 百分比';
```

- Allow nullable published_at:
```sql
ALTER TABLE articles
  MODIFY COLUMN published_at TIMESTAMP NULL;
```

- Increase language tag length and rename tags.count:
```sql
ALTER TABLE articles MODIFY COLUMN language VARCHAR(20) DEFAULT 'zh-CN';
ALTER TABLE tags CHANGE COLUMN count usage_count INT UNSIGNED DEFAULT 0;
```

- Remove invalid view example or present a valid pattern. Example dynamic search query (app‑side):
```sql
SELECT id, title, summary, author, source, category_id, published_at,
       MATCH(title, content) AGAINST(:q IN NATURAL LANGUAGE MODE) AS relevance
FROM articles
WHERE status = 'published'
  AND MATCH(title, content) AGAINST(:q IN NATURAL LANGUAGE MODE)
ORDER BY relevance DESC
LIMIT :limit OFFSET :offset;
```

Security
- `ai_configs.api_key_encrypted`: Document an at‑rest encryption approach (e.g., AES‑GCM with envelope encryption using a KMS‑managed master key) and key rotation. Avoid storing provider secrets unencrypted on disk/backups.
- `users.password_hash`: Specify a modern KDF (Argon2id or bcrypt with strong cost factors) and peppering strategy.

---

## Cross‑cutting recommendations

- Mark “已实现/规划” status across docs so readers know what exists in this repo vs. what is on the roadmap.
- Align naming conventions and types between front‑end models, API payloads, and DB schema (camelCase ⇆ snake_case mapping, field names like `aiSummary` vs `ai_summary`).
- Add missing artifacts that README references (LICENSE, docker-compose, deployment files) or remove those sections until they are introduced.
- If the Next.js demo is the primary artifact for now, add a top‑level quickstart for `docs/ai-info-aggregator` so newcomers can run something immediately.

---

## Quick wins checklist

- [ ] Add `LICENSE` or update README to TBD.
- [ ] Add “Current layout vs. Planned layout” to README and fix path commands.
- [ ] Remove/park Docker Compose instructions.
- [ ] Replace Axios with fetch in tech stack (or add Axios dependency).
- [ ] Update conflicting keyboard shortcuts in FEATURES.
- [ ] Patch DATABASE doc: remove query cache, fix view example, adjust `read_progress`, `language` length, and note JSON indexing.
- [ ] Provide `.env.example` for DB scripts or remove scripts until available.

