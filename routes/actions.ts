'use server'

import { requireApp, notify } from '@appharbor/sdk'
import { revalidatePath } from 'next/cache'

/**
 * インフォ送信 Server Action.
 *
 * - requireApp で認証
 * - フォーム入力を検証
 * - sdk.notify() で AppHarbor の通知センターへ発火
 */
export async function sendInfoAction(
  slug:     string,
  _prev:    { error?: string; ok?: string } | undefined,
  formData: FormData,
): Promise<{ error?: string; ok?: string }> {
  try {
    const ctx = await requireApp(slug, 'info-sender')

    const title = (formData.get('title') ?? '').toString().trim()
    if (!title) return { error: 'タイトルは必須です' }

    const body  = (formData.get('body')  ?? '').toString().trim()
    const scopeRaw = (formData.get('scope') ?? 'org').toString()
    const scope: 'org' | 'dept' | 'user' =
      scopeRaw === 'dept' ? 'dept' :
      scopeRaw === 'user' ? 'user' : 'org'

    const targetDeptId = (formData.get('targetDeptId') ?? '').toString() || null
    const targetUserId = (formData.get('targetUserId') ?? '').toString() || null

    if (scope === 'dept' && !targetDeptId) return { error: '送信先の部署を選んでください' }
    if (scope === 'user' && !targetUserId) return { error: '送信先のユーザーを選んでください' }

    await notify({
      title,
      body,
      scope,
      targetDeptId: scope === 'dept' ? targetDeptId : null,
      targetUserId: scope === 'user' ? targetUserId : null,
    })

    revalidatePath(`/org/${slug}/apps/info-sender`)
    return { ok: '送信しました' }
  } catch (e) {
    return { error: e instanceof Error ? e.message : '送信に失敗しました' }
  }
}
