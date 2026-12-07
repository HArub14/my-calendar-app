# my-calendar-app

> 個人向けカレンダー Web アプリ — ログイン不要、すぐ使えるスケジュール管理ツール

![Vue 3](https://img.shields.io/badge/Vue-3.x-42b883?logo=vue.js&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.11x-009688?logo=fastapi&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8.0-4479a1?logo=mysql&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178c6?logo=typescript&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.15-3776ab?logo=python&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-3.x-38bdf8?logo=tailwindcss&logoColor=white)

## 🌐 デプロイ先

**https://13-158-131-92.sslip.io**

> AWS EC2 (Amazon Linux 2023) + RDS (MySQL 8.0) 構成。Let's Encrypt による HTTPS 対応済み。

---

## 📸 スクリーンショット

### カレンダー画面（月表示）

![カレンダー月表示](docs/screenshots/calendar-month.png)

左サイドバーのカテゴリ（スポーツ・勉強・遊び・その他）をクリックするとイベントを絞り込み表示できます。ヘッダーの「月 / 週」ボタンでビューを切り替え、祝日は赤字で自動表示されます。

### イベント作成

![イベント作成モーダル](docs/screenshots/event-create.png)

カレンダーの日付セルをクリックするとモーダルが開き、タイトル・開始／終了日時・終日フラグ・カテゴリ・場所・メモを入力してイベントを作成できます。

### イベント編集

![イベント編集モーダル](docs/screenshots/event-edit.png)

登録済みのイベントチップをクリックすると編集モーダルが開きます。内容の変更・保存のほか、削除ボタンからイベントを削除できます。

---

## 目次

- [デプロイ先](#-デプロイ先)
- [スクリーンショット](#-スクリーンショット)
- [ドキュメント](#-ドキュメント)
- [主な機能](#主な機能)
- [機能要件](#機能要件)
- [技術スタック](#技術スタック)
- [AWS 構成](#aws-構成)
- [工夫した点](#工夫した点)
- [ディレクトリ構成](#ディレクトリ構成)
- [開発環境での起動](#開発環境での起動)
  - [前提条件](#前提条件)
  - [データベース](#1-データベース起動docker)
  - [バックエンド](#2-バックエンド)
  - [フロントエンド](#3-フロントエンド)
- [API ドキュメント](#api-ドキュメント)
- [バックエンド詳細](#バックエンド詳細)
- [フロントエンド詳細](#フロントエンド詳細)

---

## 📄 ドキュメント

| ドキュメント | 内容 |
|---|---|
| [要件定義書](docs/requirements.md) | 概要・スコープ・技術スタック・決定事項 |
| [機能要件](docs/functional-requirements.md) | ユースケース・機能一覧・入力項目・絞り込みルール |
| [画面設計書](docs/ui-design.md) | 画面一覧・画面遷移図・ワイヤーフレーム |
| [データ設計書](docs/data-design.md) | ER 図・テーブル定義・日時の扱い |
| [非機能要件](docs/non-functional-requirements.md) | 性能・対応環境・セキュリティ・運用・コスト |
| [インフラ設計書](docs/infra-design.md) | AWS 構成図・リソース・デプロイ手順・セキュリティグループ |

---

## 主な機能

### 📅 月表示 / 週表示

- ヘッダーのボタンでビューをワンクリック切り替え
- **月ビュー** — 6週グリッドで月全体を俯瞰
- **週ビュー** — 時間軸（00:00〜23:00）付きタイムグリッド、現在時刻ラインをリアルタイム表示

### 🗓️ イベント管理

- タイトル / 開始・終了日時 / 終日フラグ / カテゴリ / 場所 / メモ を管理
- モーダルフォームで作成・編集・削除
- カレンダー上の日付セル / 時間帯をクリックしてその時刻でイベント作成

### 🏷️ カテゴリ

- スポーツ・勉強・遊び・その他（初期データ自動投入）
- 任意の色でカテゴリを追加・削除
- イベントチップがカテゴリ色で色分け表示
- サイドバーをクリックするとカテゴリ別フィルタリング

### 🎌 日本の祝日表示

- `date-holidays` ライブラリで祝日を自動取得
- 月ビュー：セル内に祝日名を表示
- 週ビュー：ヘッダーに祝日名を表示
- 祝日・日曜 → 赤、土曜 → 青 で色分け

### 🖱️ ドラッグ＆ドロップ

- **月ビュー** — イベントを別の日セルにドラッグして日付移動（時刻はそのまま維持）
- **週ビュー** — イベントをタイムグリッド上でドラッグして時間帯変更（15分スナップ）、別の日の列への移動も可能

### 🔍 イベント検索

- ヘッダーの検索バーからタイトル・メモをリアルタイムで絞り込み
- カテゴリフィルタと組み合わせて使用可能

### 📋 月ビュー件数省略表示

- 1日に4件以上のイベントがある場合、3件まで表示して「+N件」と省略表示

---

## 機能要件

### ユースケース一覧

| ID | ユースケース | 説明 |
|---|---|---|
| UC-01 | イベントを作成する | 日付セル・時間帯をクリックしてモーダルを開き、イベントを登録する |
| UC-02 | イベントを編集する | カレンダー上のイベントチップをクリックして内容を変更する |
| UC-03 | イベントを削除する | 編集モーダルの削除ボタンからイベントを削除する |
| UC-04 | イベントをドラッグ移動する | 月ビューで日付間、週ビューで時間帯間をドラッグして移動する |
| UC-05 | 月表示・週表示を切り替える | ヘッダーのボタンでビューを切り替える |
| UC-06 | 月・週を移動する | ヘッダーの矢印ボタンで前後の月・週に移動する |
| UC-07 | 今日に戻る | 「今日」ボタンをクリックして当月・当週に戻る |
| UC-08 | カテゴリを追加する | サイドバーのフォームから名前と色を指定してカテゴリを追加する |
| UC-09 | カテゴリを削除する | サイドバーのカテゴリ項目にホバーして削除ボタンを押す |
| UC-10 | カテゴリで絞り込む | サイドバーのカテゴリをクリックして表示イベントを絞り込む |
| UC-11 | 祝日を確認する | 月ビュー・週ビューで日本の祝日名を確認する |
| UC-12 | イベントを検索する | ヘッダーの検索バーにキーワードを入力してリアルタイムで絞り込む |

### イベント入力項目

| 項目名 | 必須 | 説明 |
|---|---|---|
| タイトル | ✅ | 最大 255 文字 |
| 開始日時 | ✅ | デフォルト：クリック日の 09:00 |
| 終了日時 | ✅ | デフォルト：開始の 1 時間後 |
| 終日 | - | ON のとき時刻は意味を持たない |
| カテゴリ | - | 未選択可（カテゴリなし） |
| 場所 | - | 最大 255 文字 |
| メモ | - | 自由記述 |

### カテゴリ絞り込みルール

| 操作 | 動作 |
|---|---|
| 「すべて」をクリック | フィルタなし（全イベント表示） |
| カテゴリをクリック | 選択カテゴリのイベントのみ表示 |
| 同じカテゴリを再クリック | フィルタ解除（すべて表示に戻る） |

詳細は [機能要件ドキュメント](docs/functional-requirements.md) を参照。

---

## 技術スタック

### フロントエンド

| カテゴリ | 技術 | 用途 |
|---|---|---|
| フレームワーク | Vue 3 (Composition API) | UI コンポーネント |
| 言語 | TypeScript | 型安全な開発 |
| ビルドツール | Vite | 開発サーバー＆バンドル |
| スタイリング | Tailwind CSS | ユーティリティファーストCSS |
| 状態管理 | Pinia | グローバルステート |
| ルーティング | Vue Router | SPA ナビゲーション |
| HTTP | axios | API 通信 |
| 日付操作 | date-fns | 日付計算・フォーマット |
| 祝日 | date-holidays | 日本の祝日取得 |

### バックエンド

| カテゴリ | 技術 | 用途 |
|---|---|---|
| 言語 | Python 3.15 | サーバーサイド |
| フレームワーク | FastAPI | REST API |
| ORM | SQLAlchemy 2.x (async) | DB アクセス |
| DB ドライバ | aiomysql | 非同期 MySQL 接続 |
| マイグレーション | Alembic | スキーマ管理 |
| バリデーション | Pydantic v2 | リクエスト/レスポンス検証 |
| サーバー | uvicorn | ASGI サーバー |

### インフラ（本番）

| カテゴリ | 技術 |
|---|---|
| サーバー | AWS EC2 (t2.micro) |
| データベース | AWS RDS MySQL 8.0 (db.t3.micro) |
| リバースプロキシ | Nginx |
| OS | Amazon Linux 2023 |

---

## AWS 構成

```
                    Internet
                       │
                  [Route 53]
                       │
               ┌───────┴───────┐
               │   EC2 (t2.micro)   │
               │                   │
               │   ┌───────────┐   │
               │   │   Nginx   │   │
               │   │  :80/:443 │   │
               │   └─────┬─────┘   │
               │         │         │
               │  ┌──────┴──────┐  │
               │  │   uvicorn   │  │
               │  │  FastAPI    │  │
               │  │  :8000      │  │
               │  └──────┬──────┘  │
               └─────────┼─────────┘
                         │  VPC内
               ┌──────────┴──────────┐
               │  RDS MySQL 8.0      │
               │  (db.t3.micro)      │
               │  :3306              │
               └─────────────────────┘
```

- **EC2** — FastAPI サーバーと Vite でビルドした静的ファイルを配信
- **RDS** — VPC 内のプライベートサブネットに配置、EC2 からのみアクセス許可
- **Nginx** — 静的ファイル配信 + FastAPI への `/api` プロキシ + HTTPS 終端

---

## 工夫した点

### 1. 非同期処理による高速な DB アクセス

SQLAlchemy 2.x の async モードと aiomysql ドライバを採用。FastAPI の非同期エンドポイントと組み合わせることで、I/O 待ちをブロッキングしない設計にした。

```python
# 非同期セッション
async with AsyncSession(engine) as db:
    result = await db.execute(select(Event).where(...))
```

### 2. ログイン不要のシンプルなアーキテクチャ

個人利用を前提として JWT 認証を排除。初回リクエスト時に `default@schedule.app` ユーザーを自動生成し、カテゴリ初期データもその場でシードする設計にした。

```python
# deps.py — リクエストごとにデフォルトユーザーを取得
async def get_default_user(db: AsyncSession = Depends(get_db)) -> User:
    user = await user_crud.get_by_email(db, DEFAULT_USER_EMAIL)
    if not user:
        user = await user_crud.create(...)
    if not _categories_seeded:
        await category_crud.seed_defaults(db, user.id)
    return user
```

### 3. ドラッグ＆ドロップを外部ライブラリなしで実装

HTML5 ネイティブの Drag and Drop API のみで実装。週ビューでは `dragover` イベントの y 座標から分単位の時刻を計算し、15分スナップを実現した。

```typescript
async function onDropTimed(day: Date, e: DragEvent) {
  const y = e.clientY - rect.top + scrollTop - dragOffsetY.value
  const startMin = Math.round(y / 15) * 15  // 15分スナップ
  ...
}
```

### 4. 週ビューの現在時刻インジケーター

`setInterval` で1分ごとに現在時刻を更新し、今日の列に赤いラインをリアルタイム表示。ビュー表示時に自動で現在時刻付近にスクロールする UX を実装した。

### 5. Pinia による関心の分離

- `useEventsStore` — イベントデータ取得・CRUD・カテゴリフィルタ・週/月ナビゲーション
- `useCategoriesStore` — カテゴリ CRUD
- `useUIStore` — モーダル状態・ビュー切り替えモード

各ストアが独立した責務を持ち、コンポーネントはストアを通してのみデータを操作する設計。

### 6. Alembic による安全なスキーマ管理

SQLAlchemy モデルから差分を自動検出してマイグレーションファイルを生成。本番の RDS に対しても `alembic upgrade head` 一発で安全にスキーマを適用できる。

---

## ディレクトリ構成

```
schedule-app/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── deps.py              # デフォルトユーザー依存性・カテゴリシード
│   │   │   └── routes/
│   │   │       ├── events.py        # イベント CRUD エンドポイント
│   │   │       └── categories.py    # カテゴリ CRUD エンドポイント
│   │   ├── core/
│   │   │   ├── config.py            # pydantic-settings 環境変数読み込み
│   │   │   ├── database.py          # 非同期エンジン・セッション・Base
│   │   │   └── security.py         # パスワードハッシュ・JWT（将来の認証用）
│   │   ├── crud/
│   │   │   ├── user.py
│   │   │   ├── category.py          # seed_defaults 含む
│   │   │   └── event.py
│   │   ├── models/
│   │   │   ├── user.py
│   │   │   ├── category.py
│   │   │   └── event.py
│   │   ├── schemas/
│   │   │   ├── category.py
│   │   │   └── event.py
│   │   └── main.py                  # FastAPI アプリ・CORS・ルーター登録
│   ├── alembic/
│   │   ├── versions/                # マイグレーションファイル
│   │   └── env.py                   # 非同期マイグレーション設定
│   ├── requirements.txt
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── api/
    │   │   ├── client.ts            # axios インスタンス
    │   │   ├── events.ts            # イベント API ラッパー
    │   │   └── categories.ts        # カテゴリ API ラッパー
    │   ├── components/
    │   │   ├── calendar/
    │   │   │   ├── CalendarMonthView.vue  # 月ビュー + 祝日 + D&D
    │   │   │   └── CalendarWeekView.vue   # 週ビュー + 時間グリッド + D&D
    │   │   ├── common/
    │   │   │   ├── AppHeader.vue          # ナビ・ビュー切り替えボタン
    │   │   │   └── CategorySidebar.vue    # カテゴリ一覧・フィルタ・追加
    │   │   └── event/
    │   │       ├── EventModal.vue         # 作成・編集モーダル
    │   │       └── EventChip.vue          # カレンダー上のイベントチップ
    │   ├── composables/
    │   │   └── useHolidays.ts       # 日本の祝日マップ生成
    │   ├── stores/
    │   │   ├── events.ts            # イベント・ナビ・フィルタ
    │   │   ├── categories.ts        # カテゴリ
    │   │   └── ui.ts               # モーダル・ビューモード
    │   ├── types/
    │   │   └── index.ts             # Event / Category / EventCreate 型定義
    │   ├── utils/
    │   │   └── date.ts              # formatMonth / formatTime ユーティリティ
    │   ├── views/
    │   │   └── CalendarView.vue     # ページコンポーネント
    │   └── router/
    │       └── index.ts
    ├── vite.config.ts               # プロキシ設定（/api → :8002）
    └── package.json
```

---

## 開発環境での起動

### 前提条件

- Python 3.12+
- Node.js 20+
- Docker（MySQL 用）

### 1. データベース起動（Docker）

```bash
docker run -d \
  --name schedule-mysql \
  -e MYSQL_ROOT_PASSWORD=root \
  -e MYSQL_DATABASE=schedule_app \
  -e MYSQL_USER=schedule \
  -e MYSQL_PASSWORD=devpassword \
  -p 3306:3306 \
  mysql:8.0 \
  --character-set-server=utf8mb4 \
  --collation-server=utf8mb4_unicode_ci
```

### 2. バックエンド

```bash
cd backend

# 仮想環境の作成・有効化
python -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate

# 依存関係のインストール
pip install -r requirements.txt

# 環境変数の設定
cp .env.example .env
```

`.env` の設定例：

```env
DATABASE_URL=mysql+aiomysql://schedule:devpassword@localhost:3306/schedule_app?charset=utf8mb4
SECRET_KEY=dev-secret-key-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=15
REFRESH_TOKEN_EXPIRE_DAYS=30
```

```bash
# DB マイグレーション実行
alembic upgrade head

# 開発サーバー起動
uvicorn app.main:app --port 8002 --reload
```

Swagger UI（API ドキュメント）: http://localhost:8002/docs

### 3. フロントエンド

```bash
cd frontend

npm install
npm run dev
```

http://localhost:5173 でアクセス（Vite が `/api` → `http://localhost:8002` にプロキシ）

---

## API ドキュメント

### Events

| メソッド | エンドポイント | 説明 |
|---|---|---|
| `GET` | `/api/v1/events?start=&end=` | 期間内のイベント一覧取得 |
| `GET` | `/api/v1/events/{id}` | イベント詳細取得 |
| `POST` | `/api/v1/events` | イベント作成 |
| `PUT` | `/api/v1/events/{id}` | イベント更新 |
| `PATCH` | `/api/v1/events/{id}` | イベント部分更新 |
| `DELETE` | `/api/v1/events/{id}` | イベント削除 |

**リクエスト例（POST `/api/v1/events`）：**

```json
{
  "title": "ランニング",
  "start_at": "2026-12-07T07:00:00Z",
  "end_at": "2026-12-07T08:00:00Z",
  "all_day": false,
  "category_id": 1,
  "location": "代々木公園",
  "description": "5km 走る"
}
```

### Categories

| メソッド | エンドポイント | 説明 |
|---|---|---|
| `GET` | `/api/v1/categories` | カテゴリ一覧取得 |
| `POST` | `/api/v1/categories` | カテゴリ作成 |
| `PUT` | `/api/v1/categories/{id}` | カテゴリ更新 |
| `DELETE` | `/api/v1/categories/{id}` | カテゴリ削除 |

**インタラクティブドキュメント（本番）**: https://13-158-131-92.sslip.io/docs（Swagger UI）

**インタラクティブドキュメント（開発）**: http://localhost:8002/docs

---

## バックエンド詳細

### DB スキーマ

```
users
├── id              BIGINT PK
├── email           VARCHAR(255) UNIQUE
├── password_hash   VARCHAR(255)
├── display_name    VARCHAR(100)
├── timezone        VARCHAR(50)
├── created_at      DATETIME
└── updated_at      DATETIME

categories
├── id          BIGINT PK
├── user_id     BIGINT FK → users.id
├── name        VARCHAR(100)
├── color       VARCHAR(7)   # HEX カラーコード
└── created_at  DATETIME

events
├── id             BIGINT PK
├── user_id        BIGINT FK → users.id
├── category_id    BIGINT FK → categories.id (nullable)
├── title          VARCHAR(200)
├── description    TEXT
├── start_at       DATETIME  # INDEX: (user_id, start_at)
├── end_at         DATETIME  # INDEX: (user_id, end_at)
├── all_day        BOOLEAN
├── location       VARCHAR(200)
├── recurring_rule VARCHAR(200)
├── created_at     DATETIME
└── updated_at     DATETIME
```

### 非同期マイグレーション（Alembic）

通常の Alembic は同期処理前提のため、`env.py` を `asyncio.run()` でラップして非同期エンジンに対応させている。

```python
# alembic/env.py
def run_migrations_online():
    asyncio.run(run_async_migrations())
```

---

## フロントエンド詳細

### 状態管理（Pinia）

```
useEventsStore
  ├── events[]             取得済みイベント（月全体）
  ├── filteredEvents       カテゴリフィルタ適用後
  ├── filterCategoryId     フィルタ中のカテゴリ ID（null = すべて）
  ├── currentDate          ナビゲーション基準日
  ├── fetchCurrent()       月ビュー範囲でイベント取得
  ├── prevMonth/nextMonth  月ナビゲーション
  ├── prevWeek/nextWeek    週ナビゲーション
  └── setFilter(id)        カテゴリフィルタ切り替え

useUIStore
  ├── viewMode             'month' | 'week'
  ├── modalOpen            モーダル表示フラグ
  ├── editingEvent         編集中イベント（null = 新規作成）
  └── selectedDate         新規作成の基準日時

useCategoriesStore
  ├── categories[]
  ├── fetchAll()
  ├── create(name, color)
  └── remove(id)
```

### コンポーネント構成

```
CalendarView（ページ）
├── CategorySidebar        カテゴリ一覧・フィルタ・追加フォーム
├── AppHeader              ビュー切り替え・月/週ナビ・今日ボタン
├── CalendarMonthView      月グリッド・祝日・D&D
│   └── EventChip          イベントチップ（色・タイトル・時刻）
├── CalendarWeekView       週タイムグリッド・現在時刻・D&D
│   └── EventChip          終日イベント表示用
└── EventModal             作成・編集・削除フォーム（Teleport to body）
```
