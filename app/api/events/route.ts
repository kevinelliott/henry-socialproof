import { NextRequest, NextResponse } from 'next/server'
import { getServiceSupabase } from '@/lib/supabase'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { site_key, type, name, location, product, rating, metadata } = body

    if (!site_key || !type) {
      return NextResponse.json({ error: 'site_key and type are required' }, { status: 400 })
    }

    const supabase = getServiceSupabase()

    // Look up site by key
    const { data: site, error: siteError } = await supabase
      .from('sites')
      .select('id')
      .eq('site_key', site_key)
      .single()

    if (siteError || !site) {
      return NextResponse.json({ error: 'Site not found' }, { status: 404 })
    }

    // Insert event
    const { data, error } = await supabase.from('events').insert({
      site_id: site.id,
      type,
      name,
      location,
      product,
      rating,
      metadata: metadata || {},
    }).select().single()

    if (error) {
      console.error('Event insert error:', error)
      return NextResponse.json({ error: 'Failed to store event' }, { status: 500 })
    }

    return NextResponse.json({ success: true, event: data })
  } catch (err) {
    console.error('Events API error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  })
}
