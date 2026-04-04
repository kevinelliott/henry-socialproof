import { NextRequest, NextResponse } from 'next/server'
import { getServiceSupabase } from '@/lib/supabase'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ key: string }> }
) {
  const { key } = await params
  const supabase = getServiceSupabase()

  const { data: site, error } = await supabase
    .from('sites')
    .select('config, domain')
    .eq('site_key', key)
    .single()

  if (error || !site) {
    return NextResponse.json(
      { error: 'Site not found' },
      {
        status: 404,
        headers: { 'Access-Control-Allow-Origin': '*' },
      }
    )
  }

  const config = {
    types: ['purchase', 'signup', 'review', 'visitor'],
    style: 'rounded',
    position: 'bottom-left',
    primaryColor: '#10b981',
    interval: 5000,
    duration: 4000,
    ...(site.config || {}),
  }

  return NextResponse.json(config, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'public, max-age=60',
    },
  })
}
