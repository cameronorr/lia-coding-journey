// Makes and deletes accounts. Signing in, and saving, go straight to Supabase.
//
// Accounts have a username and no email address. Supabase needs one, so each gets an address
// that can never receive mail (".invalid" is reserved for this). See src/lib/account.ts.
import { createClient } from 'npm:@supabase/supabase-js@2.121.0'

const MOST_ACCOUNTS = 100 // each save can be up to 1 MB, and the free database holds 500 MB

const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false, autoRefreshToken: false },
})

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, DELETE, OPTIONS',
  'Content-Type': 'application/json',
}
const reply = (status: number, code: string) => new Response(JSON.stringify({ code }), { status, headers })

async function join(req: Request) {
  const body = await req.json().catch(() => null)
  const username = typeof body?.username === 'string' ? body.username.trim().toLowerCase() : ''
  const password = typeof body?.password === 'string' ? body.password : ''
  if (!/^[a-z0-9_-]{3,20}$/.test(username)) return reply(400, 'bad_username')
  // Supabase hashes at most 72 bytes of a password.
  if (password.length < 8 || new TextEncoder().encode(password).length > 72 || password.toLowerCase() === username)
    return reply(400, 'weak_password')

  const { data: all, error: countError } = await admin.auth.admin.listUsers({ page: 1, perPage: 1 })
  if (countError) throw countError
  if ('total' in all && all.total >= MOST_ACCOUNTS) return reply(403, 'full')

  const { error } = await admin.auth.admin.createUser({
    email: `${username}@whole-field.invalid`,
    password,
    email_confirm: true,
    user_metadata: { username },
  })
  if (error?.code === 'email_exists') return reply(409, 'taken')
  if (error?.code === 'weak_password') return reply(400, 'weak_password')
  if (error) throw error
  return reply(201, 'made')
}

/** Deletes the account whose access token was sent, and its save with it. */
async function leave(req: Request) {
  const token = req.headers.get('Authorization')?.replace(/^Bearer /i, '') ?? ''
  const { data, error } = await admin.auth.getUser(token)
  if (error || !data.user) return reply(401, 'signed_out')
  const { error: deleteError } = await admin.auth.admin.deleteUser(data.user.id)
  if (deleteError) throw deleteError
  return reply(200, 'deleted')
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers })
  try {
    if (req.method === 'POST') return await join(req)
    if (req.method === 'DELETE') return await leave(req)
    return reply(405, 'bad_method')
  } catch (error) {
    console.error(error instanceof Error ? error.message : 'unknown error')
    return reply(500, 'failed')
  }
})
