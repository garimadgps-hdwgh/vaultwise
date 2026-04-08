import { createClient } from '@/lib/supabase/server'
import { Card } from '@/components/ui'
import Topbar from '@/components/layout/Topbar'
import type { Profile } from '@/lib/types'

export default async function Page() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  const title = 'investments'.charAt(0).toUpperCase() + 'investments'.slice(1)
  return (
    <div>
      <Topbar title={title} profile={profile as Profile} />
      <div className="p-5">
        <Card>
          <div className="py-16 text-center">
            <div className="text-3xl mb-3">🚧</div>
            <div className="text-sm font-medium text-stone-700 mb-1">{title} — coming soon</div>
            <div className="text-xs text-stone-400">This section will be fully built out in the next update.</div>
          </div>
        </Card>
      </div>
    </div>
  )
}
