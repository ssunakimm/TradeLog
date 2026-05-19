/// <reference types="vite/client" />

import { createClient } from '@supabase/supabase-js';

// Vite 환경에서는 import.meta.env를 통해 .env 파일이나
// 배포 플랫폼(Vercel 등)에 설정한 환경 변수에 접근합니다.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// URL과 Key가 없을 경우를 대비한 예외 처리를 추가하면 배포 시 디버깅이 쉽습니다.
export const supabase = createClient(supabaseUrl, supabaseKey);
