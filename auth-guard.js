// auth-guard.js - Proteksi halaman dari akses tanpa login
(async function() {
    // Tunggu supabaseClient siap
    if (typeof supabaseClient === 'undefined') {
        const SUPABASE_URL = 'https://wuahvkkvfnkxuhjmgdcb.supabase.co';
        const SUPABASE_KEY = 'sb_publishable_-1D2_ypAh9WjBPDHGbPKEA_IG_YdMyV';
        window.supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
    }

    const client = window.supabaseClient || supabaseClient;
    const { data: { session } } = await client.auth.getSession();

    if (!session) {
        sessionStorage.setItem('redirectAfterLogin', window.location.pathname);
        window.location.replace('index.html');
    }
})();
