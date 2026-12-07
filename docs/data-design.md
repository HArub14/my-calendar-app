# データ設計書

## 1. ER 図

```
┌──────────────┐       ┌──────────────────┐       ┌───────────────────┐
│    users     │       │    categories    │       │      events       │
├──────────────┤       ├──────────────────┤       ├───────────────────┤
│ id (PK)      │──┐    │ id (PK)          │──┐    │ id (PK)           │
│ email        │  │    │ user_id (FK)     │◄─┘    │ user_id (FK)      │◄─┐
│ password_hash│  └───►│ name             │        │ category_id (FK)  │  │
│ display_name │        │ color            │◄───── │ title             │  │
│ timezone     │        │ created_at       │  NULL │ description       │  │
│ created_at   │        └──────────────────┘       │ start_at          │  │
│ updated_at   │                                   │ end_at            │  │
└──────────────┘                                   │ all_day           │  │
                                                   │ location          │  │
                                                   │ recurring_rule    │  │
                                                   │ parent_event_id   │──┘
                                                   │ created_at        │   (自己参照・将来用)
                                                   │ updated_at        │
                                                   └───────────────────┘
```

**リレーション：**
- `users` 1 対 多 `categories`
- `users` 1 対 多 `events`
- `categories` 1 対 多 `events`（nullable：カテゴリなしのイベントあり）
- `events` 自己参照（`parent_event_id`：繰り返しイベント用、現在未使用）

## 2. テーブル定義

### users テーブル

| カラム名 | 型 | NULL | デフォルト | 説明 |
|---|---|---|---|---|
| id | BIGINT | NOT NULL | AUTO_INCREMENT | 主キー |
| email | VARCHAR(255) | NOT NULL | - | メールアドレス（UNIQUE） |
| password_hash | VARCHAR(255) | NOT NULL | - | パスワードハッシュ（将来の認証用） |
| display_name | VARCHAR(100) | NULL | - | 表示名 |
| timezone | VARCHAR(50) | NULL | - | タイムゾーン（将来用） |
| created_at | DATETIME | NOT NULL | CURRENT_TIMESTAMP | 作成日時 |
| updated_at | DATETIME | NOT NULL | CURRENT_TIMESTAMP | 更新日時 |

**インデックス：**
- PRIMARY KEY (`id`)
- UNIQUE KEY (`email`)

> 現在は認証なしのため `default@schedule.app` の固定ユーザーのみ使用

### categories テーブル

| カラム名 | 型 | NULL | デフォルト | 説明 |
|---|---|---|---|---|
| id | BIGINT | NOT NULL | AUTO_INCREMENT | 主キー |
| user_id | BIGINT | NOT NULL | - | ユーザー ID（FK → users.id） |
| name | VARCHAR(100) | NOT NULL | - | カテゴリ名 |
| color | VARCHAR(7) | NOT NULL | - | HEX カラーコード（例: `#ef4444`） |
| created_at | DATETIME | NOT NULL | CURRENT_TIMESTAMP | 作成日時 |

**インデックス：**
- PRIMARY KEY (`id`)
- FOREIGN KEY (`user_id`) REFERENCES `users`(`id`)

**初期データ（シード）：**

| name | color |
|---|---|
| スポーツ | `#ef4444` |
| 勉強 | `#3b82f6` |
| 遊び | `#22c55e` |
| その他 | `#94a3b8` |

### events テーブル

| カラム名 | 型 | NULL | デフォルト | 説明 |
|---|---|---|---|---|
| id | BIGINT | NOT NULL | AUTO_INCREMENT | 主キー |
| user_id | BIGINT | NOT NULL | - | ユーザー ID（FK → users.id） |
| category_id | BIGINT | NULL | - | カテゴリ ID（FK → categories.id） |
| title | VARCHAR(255) | NOT NULL | - | イベントタイトル |
| description | TEXT | NULL | - | メモ・説明 |
| start_at | DATETIME | NOT NULL | - | 開始日時（UTC） |
| end_at | DATETIME | NOT NULL | - | 終了日時（UTC） |
| all_day | BOOLEAN | NOT NULL | FALSE | 終日フラグ |
| location | VARCHAR(255) | NULL | - | 場所 |
| recurring_rule | VARCHAR(500) | NULL | - | 繰り返しルール（将来用） |
| parent_event_id | BIGINT | NULL | - | 親イベント ID（繰り返し用・将来用） |
| created_at | DATETIME | NOT NULL | CURRENT_TIMESTAMP | 作成日時 |
| updated_at | DATETIME | NOT NULL | CURRENT_TIMESTAMP | 更新日時 |

**インデックス：**
- PRIMARY KEY (`id`)
- INDEX `ix_events_user_start` (`user_id`, `start_at`)
- INDEX `ix_events_user_end` (`user_id`, `end_at`)
- FOREIGN KEY (`user_id`) REFERENCES `users`(`id`)
- FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`)
- FOREIGN KEY (`parent_event_id`) REFERENCES `events`(`id`)

## 3. 日時の扱い

| 項目 | 仕様 |
|---|---|
| DB 保存形式 | UTC の DATETIME（タイムゾーン情報なし） |
| API レスポンス | `+00:00` 付きの ISO 8601 形式（例: `2026-12-07T10:00:00+00:00`） |
| フロントエンド表示 | ブラウザのローカルタイムゾーンに変換して表示（日本では JST = UTC+9） |
| フロント → API | UTC の ISO 8601 形式（例: `2026-12-07T01:00:00.000Z`） |

## 4. 文字コード

| 項目 | 設定 |
|---|---|
| DB 文字コード | `utf8mb4` |
| DB 照合順序 | `utf8mb4_unicode_ci` |
| 理由 | 絵文字・日本語を含む全 Unicode 文字に対応 |
