# info-sender — AI 開発ガイド

このカートリッジは「組織メンバーへ通知を送信する」シンプルなアプリ。

## 重要事項

- 自前テーブルは **持たない**。`sdk.notify()` 経由で AppHarbor 側 `notifications` テーブルに書く
- すべての I/O は `@appharbor/sdk` 経由（`@/lib/*` 禁止）
- 送信履歴の参照は `notifications` テーブルを `source_app_id = 'info-sender'` でフィルタ

## 主な SDK 利用

```ts
import { requireApp, getAdminSupabase, notify } from '@appharbor/sdk'

// 認証 + アプリロールチェック
const ctx = await requireApp(slug, 'info-sender')

// 通知発火（AppHarbor 通知センターへ）
await notify({
  title:        '...',
  body:         '...',
  scope:        'org' | 'dept' | 'user',
  targetDeptId: '...' | null,
  targetUserId: '...' | null,
})
```

## カートリッジ規約は AppHarbor 共通ガイドに従う

詳細は `cartridge-template/CLAUDE.md` を参照。
