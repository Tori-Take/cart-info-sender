'use client'

import { useActionState, useState } from 'react'
import { sendInfoAction } from './actions'

type Item = { id: string; name: string }

type Props = {
  slug:  string
  users: Item[]
  depts: Item[]
}

export function SendForm({ slug, users, depts }: Props) {
  const bound = sendInfoAction.bind(null, slug)
  const [state, action, isPending] = useActionState(bound, undefined)
  const [scope, setScope] = useState<'org' | 'dept' | 'user'>('org')

  return (
    <form action={action} className="space-y-4 rounded-lg border bg-background p-4">
      <div>
        <label className="mb-1 block text-sm font-medium">タイトル</label>
        <input
          name="title"
          required
          maxLength={200}
          className="w-full rounded-md border px-3 py-2 text-sm"
          placeholder="例: 来週の定例ミーティングの件"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">本文</label>
        <textarea
          name="body"
          rows={3}
          maxLength={2000}
          className="w-full rounded-md border px-3 py-2 text-sm"
          placeholder="詳細を記入してください（任意）"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">送信先</label>
        <div className="flex flex-wrap gap-3 text-sm">
          {(['org', 'dept', 'user'] as const).map((s) => (
            <label key={s} className="inline-flex items-center gap-1.5">
              <input
                type="radio"
                name="scope"
                value={s}
                checked={scope === s}
                onChange={() => setScope(s)}
              />
              {s === 'org' ? '組織全員' : s === 'dept' ? '部署' : '個人'}
            </label>
          ))}
        </div>
      </div>

      {scope === 'dept' && (
        <div>
          <label className="mb-1 block text-sm font-medium">送信先の部署</label>
          <select
            name="targetDeptId"
            className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            defaultValue=""
          >
            <option value="" disabled>選択してください</option>
            {depts.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </div>
      )}

      {scope === 'user' && (
        <div>
          <label className="mb-1 block text-sm font-medium">送信先のユーザー</label>
          <select
            name="targetUserId"
            className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            defaultValue=""
          >
            <option value="" disabled>選択してください</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>{u.name}</option>
            ))}
          </select>
        </div>
      )}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          {isPending ? '送信中…' : '送信する'}
        </button>
        {state?.error && (
          <span className="text-sm text-red-600">⚠ {state.error}</span>
        )}
        {state?.ok && (
          <span className="text-sm text-green-600">✓ {state.ok}</span>
        )}
      </div>
    </form>
  )
}
