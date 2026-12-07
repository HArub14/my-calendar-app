# インフラ設計書

## 1. AWS 構成図

```
                         Internet
                             │
                    https://13-158-131-92.sslip.io
                             │
                    ┌────────▼────────┐
                    │   EC2 t2.micro  │
                    │  Amazon Linux   │
                    │      2023       │
                    │                 │
                    │  ┌───────────┐  │
                    │  │   Nginx   │  │
                    │  │  :80/:443 │  │
                    │  └─────┬─────┘  │
                    │        │        │
                    │   静的ファイル配信
                    │   /frontend/dist│
                    │        │        │
                    │  ┌─────▼─────┐  │
                    │  │  uvicorn  │  │
                    │  │  FastAPI  │  │
                    │  │  :8000    │  │
                    │  └─────┬─────┘  │
                    └────────┼────────┘
                             │ VPC プライベート通信
                    ┌────────▼────────┐
                    │  RDS MySQL 8.0  │
                    │  db.t3.micro    │
                    │  :3306          │
                    └─────────────────┘
```

## 2. リソース一覧

| リソース | 設定値 |
|---|---|
| **EC2 インスタンスタイプ** | t2.micro |
| **EC2 OS** | Amazon Linux 2023 |
| **EC2 リージョン** | ap-northeast-1（東京） |
| **EC2 パブリック IP** | 13.158.131.92 |
| **RDS インスタンスタイプ** | db.t3.micro |
| **RDS エンジン** | MySQL 8.0 |
| **RDS データベース名** | schedule_app |
| **RDS ユーザー** | schedule |
| **ドメイン** | 13-158-131-92.sslip.io |
| **SSL 証明書** | Let's Encrypt（有効期限 2027-03-07、自動更新） |

## 3. ミドルウェア構成（EC2 内）

| ミドルウェア | バージョン | 役割 |
|---|---|---|
| Nginx | 最新（dnf） | リバースプロキシ・静的配信・HTTPS 終端 |
| uvicorn | pip（venv） | ASGI サーバー（FastAPI 実行） |
| Python | 3.11 | バックエンドランタイム |
| Node.js | 20.x | フロントエンドビルド用 |
| Certbot | 4.2.0（pip） | SSL 証明書取得・更新 |

## 4. Nginx 設定

```nginx
server {
    listen 80;
    server_name 13-158-131-92.sslip.io;
    # HTTP → HTTPS リダイレクト（Certbot が自動追加）
}

server {
    listen 443 ssl;
    server_name 13-158-131-92.sslip.io;

    ssl_certificate     /etc/letsencrypt/live/13-158-131-92.sslip.io/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/13-158-131-92.sslip.io/privkey.pem;

    root  /home/ec2-user/schedule-app/frontend/dist;
    index index.html;

    # API プロキシ
    location /api {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # ヘルスチェック
    location /health {
        proxy_pass http://127.0.0.1:8000;
    }

    # SPA フォールバック
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

## 5. systemd サービス設定

```ini
# /etc/systemd/system/schedule-app.service
[Unit]
Description=schedule-app FastAPI
After=network.target

[Service]
User=ec2-user
WorkingDirectory=/home/ec2-user/schedule-app/backend
Environment=PATH=/home/ec2-user/schedule-app/backend/venv/bin
ExecStart=/home/ec2-user/schedule-app/backend/venv/bin/uvicorn \
          app.main:app --host 127.0.0.1 --port 8000
Restart=always

[Install]
WantedBy=multi-user.target
```

## 6. デプロイ手順

### 初回セットアップ

```bash
# 1. パッケージインストール
sudo dnf install -y git nginx python3.11 python3.11-pip nodejs npm

# 2. リポジトリ取得
git clone https://github.com/HArub14/schedule-app.git
cd schedule-app

# 3. バックエンドセットアップ
cd backend
python3.11 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env  # DB 接続情報を設定

# 4. DB マイグレーション
alembic upgrade head

# 5. フロントエンドビルド
cd ../frontend
npm install
npm run build

# 6. systemd サービス登録・起動
sudo cp /path/to/schedule-app.service /etc/systemd/system/
sudo systemctl enable schedule-app
sudo systemctl start schedule-app

# 7. Nginx 設定・起動
sudo cp /path/to/schedule-app.conf /etc/nginx/conf.d/
sudo systemctl enable nginx
sudo systemctl start nginx

# 8. SSL 証明書取得
sudo certbot --nginx -d 13-158-131-92.sslip.io \
  --non-interactive --agree-tos --email your@email.com
```

### コード更新時のデプロイ

```bash
cd /home/ec2-user/schedule-app

# 最新コードを取得
git pull origin main

# バックエンド変更があれば再起動
sudo systemctl restart schedule-app

# フロントエンド変更があればリビルド
cd frontend && npm run build
```

## 7. SSL 証明書自動更新

```bash
# /etc/cron.d/certbot-renew
0 3 * * * root certbot renew --quiet --post-hook "systemctl reload nginx"
```

毎日午前3時に有効期限を確認し、30日以内に期限切れの場合は自動更新。

## 8. セキュリティグループ設定

| ルール | ポート | 送信元 | 用途 |
|---|---|---|---|
| インバウンド | 22 | 管理者 IP のみ | SSH アクセス |
| インバウンド | 80 | 0.0.0.0/0 | HTTP（HTTPS リダイレクト） |
| インバウンド | 443 | 0.0.0.0/0 | HTTPS |
| アウトバウンド | すべて | 0.0.0.0/0 | 外部通信 |

RDS セキュリティグループ：
| ルール | ポート | 送信元 | 用途 |
|---|---|---|---|
| インバウンド | 3306 | EC2 セキュリティグループ | MySQL 接続（EC2 のみ許可） |
