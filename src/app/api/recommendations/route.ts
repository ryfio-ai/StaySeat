import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { Database } from '@/types/database'

export async function POST(req: Request) {
  try {
    const { query } = await req.json()

    if (!query) {
      return NextResponse.json({ error: 'Query is required' }, { status: 400 })
    }

    // 1. Generate embedding using OpenRouter
    const openRouterRes = await fetch('https://openrouter.ai/api/v1/embeddings', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://stayseat.com', 
        'X-OpenRouter-Title': 'StaySeat', 
      },
      body: JSON.stringify({
        model: 'openai/text-embedding-3-small',
        input: query,
      }),
    })

    if (!openRouterRes.ok) {
      const err = await openRouterRes.text()
      console.error('OpenRouter Error:', err)
      return NextResponse.json({ error: 'Failed to generate embeddings' }, { status: 500 })
    }

    const embedData = await openRouterRes.json()
    const embedding = embedData.data[0].embedding

    // 2. Query Supabase using pgvector
    // We use the service role key to bypass RLS for this read, or anon if public
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
    const supabase = createClient<Database>(supabaseUrl, supabaseKey)

    const { data: properties, error } = await (supabase.rpc as any)('match_properties', {
      query_embedding: embedding,
      match_threshold: 0.2, // Minimum similarity score
      match_count: 10, // Return top 10 matches
    })

    if (error) {
      console.error('Supabase RPC Error:', error)
      return NextResponse.json({ error: 'Failed to match properties' }, { status: 500 })
    }

    return NextResponse.json({ properties })
  } catch (error) {
    console.error('API Route Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
