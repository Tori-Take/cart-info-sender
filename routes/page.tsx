import { requireApp, getAdminSupabase } from '@appharbor/sdk'
import { SendForm } from './SendForm'

type Profile = {
  id:            string
  display_name:  string | null
  department_id: string | null
}

type Department = {
  id:   string
  name: string
}

type SentRow = {
  id:             string
  title:          string
  body:           string
  scope:          string
  target_dept_id: string | null
  target_user_id: string | null
  created_at:     string
}

export default async function InfoSenderPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const ctx = await requireApp(slug, 'info-sender')
  const supabase = getAdminSupabase()

  const [usersRes, deptsRes, sentRes] = await Promise.all([
    supabase
      .from('profiles')
      .select('id, display_name, department_id')
      .eq('organization_id', ctx.actor.organizationId)
      .order('display_name', { ascending: true }),
    supabase
      .from('departments')
      .select('id, name')
      .eq('organization_id', ctx.actor.organizationId)
      .order('display_order', { ascending: true }),
    supabase
      .from('notifications')
      .select('id, title, body, scope, target_dept_id, target_user_id, created_at')
      .eq('organization_id', ctx.actor.organizationId)
      .eq('source_app_id', 'info-sender')
      .eq('created_by', ctx.actor.id)
      .order('created_at', { ascending: false })
      .limit(20),
  ])

  const users: Profile[]    = (usersRes.data ?? []) as Profile[]
  const depts: Department[] = (deptsRes.data ?? []) as Department[]
  const sent:  SentRow[]    = (sentRes.data  ?? []) as SentRow[]

  const userMap = new Map(users.map((u) => [u.id, u.display_name ?? u.id]))
  const deptMap = new Map(depts.map((d) => [d.id, d.name]))

  return (
    <div className="mx-auto max-w-2xl p-6 space-y-8">
      <header>
        <h1 className="text-2xl font-bold">📢 インフォ送信</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          組織のメンバーへお知らせ通知を送信します。受信者は AppHarbor の通知ベル
          （🔔）に表示されます。
        </p>
      </header>

      <SendForm
        slug={slug}
        users={users.map((u) => ({ id: u.id, name: u.display_name ?? u.id }))}
        depts={depts.map((d) => ({ id: d.id, name: d.name }))}
      />

      <section>
        <h2 className="mb-3 text-lg font-semibold">自分が送った通知（直近 20 件）</h2>
        {sent.length === 0 ? (
          <p className="rounded-md border border-dashed py-8 text-center text-sm text-muted-foreground">
            まだ送信していません
          </p>
        ) : (
          <ul className="space-y-2">
            {sent.map((n) => (
              <li
                key={n.id}
                className="rounded-md border bg-background px-4 py-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium">{n.title}</span>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(n.created_at)}
                  </span>
                </div>
                {n.body && (
                  <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">
                    {n.body}
                  </p>
                )}
                <p className="mt-1 text-xs text-muted-foreground">
                  宛先: {formatTarget(n, userMap, deptMap)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

function formatDate(iso: string): string {
  try {
    const d = new Date(iso)
    return d.toLocaleString('ja-JP', {
      month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit',
    })
  } catch { return iso }
}

function formatTarget(
  n:       SentRow,
  userMap: Map<string, string>,
  deptMap: Map<string, string>,
): string {
  if (n.scope === 'org')                          return '組織全員'
  if (n.scope === 'dept' && n.target_dept_id)     return `部署: ${deptMap.get(n.target_dept_id) ?? n.target_dept_id}`
  if (n.scope === 'user' && n.target_user_id)     return `個人: ${userMap.get(n.target_user_id) ?? n.target_user_id}`
  return n.scope
}
