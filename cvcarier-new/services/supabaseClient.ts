
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.48.1';

/**
 * Supabase proje yapılandırması.
 * Kullanıcı tarafından sağlanan güncel kimlik bilgileri entegre edildi.
 */
const supabaseUrl: string = 'https://gonxlvaqvrhelpyeuerd.supabase.co';
const supabaseAnonKey: string = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdvbnhsdmFxdnJoZWxweWV1ZXJkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzEwMDg2NTEsImV4cCI6MjA4NjU4NDY1MX0.sUC0-yAqC3hKeensfz6PmmmzFnhbu5qEKZgYhvKy910';

export const isSupabaseConfigured = 
  supabaseUrl !== 'https://your-project-id.supabase.co' && 
  supabaseAnonKey !== 'your-anon-key';

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey
);
