import { createClient } from '@supabase/supabase-js'
import { HOST, KEY, SESSION } from './cloud-address'

/** Loaded only for people with an account, or on the account pages. */
export const cloud = createClient(HOST, KEY, {
  auth: { storageKey: SESSION, detectSessionInUrl: false },
})
