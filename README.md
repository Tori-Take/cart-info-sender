# 📢 インフォ送信 (info-sender)

AppHarbor カートリッジ。組織メンバーへお知らせ通知を送信するシンプルなアプリ。

## 機能

- 「タイトル / 本文 / 送信先（組織全員・部署・個人）」を入力して送信
- `sdk.notify()` 経由で AppHarbor の通知センター（🔔）に届く
- 自分が送った通知の履歴（直近 20 件）

## 開発

```bash
npm install
npm run type-check
```

AppHarbor Studio に登録すると `http://localhost:3200/org/studio-sandbox/apps/info-sender` で動作確認できる。

## ライセンス

社内利用。
