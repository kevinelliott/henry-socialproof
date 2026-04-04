import { NextRequest, NextResponse } from 'next/server'
import { getServiceSupabase } from '@/lib/supabase'

const DEMO_EVENTS = [
  { id: '1', type: 'purchase', name: 'Sarah M.', location: 'Austin, TX', product: 'Premium Plan', rating: null, created_at: new Date(Date.now() - 120000).toISOString() },
  { id: '2', type: 'signup', name: 'James K.', location: 'London, UK', product: 'Starter', rating: null, created_at: new Date(Date.now() - 60000).toISOString() },
  { id: '3', type: 'review', name: 'Emily R.', location: 'New York, NY', product: null, rating: 5, created_at: new Date(Date.now() - 300000).toISOString() },
  { id: '4', type: 'visitor', name: null, location: null, product: null, rating: null, created_at: new Date().toISOString() },
  { id: '5', type: 'purchase', name: 'Carlos V.', location: 'Miami, FL', product: 'Growth Plan', rating: null, created_at: new Date(Date.now() - 180000).toISOString() },
]

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ key: string }> }
) {
  const { key } = await params
  const supabase = getServiceSupabase()

  const { data: site } = await supabase
    .from('sites')
    .select('id')
    .eq('site_key', key)
    .single()

  let events = DEMO_EVENTS

  if (site) {
    const { data } = await supabase
      .from('events')
      .select('*')
      .eq('site_id', site.id)
      .order('created_at', { ascending: false })
      .limit(20)

    if (data && data.length > 0) {
      events = data
    }
  }

  return NextResponse.json(events, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'public, max-age=30',
    },
  })
}
