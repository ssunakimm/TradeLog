/// <reference types="vite/client" />

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.log(supabaseUrl, supabaseKey);
  console.error('환경 변수가 설정되지 않았습니다. 루트 폴더의 .env 파일을 확인해 주세요.');
}

export const supabase = createClient(supabaseUrl || '', supabaseKey || '');
