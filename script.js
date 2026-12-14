const SUPABASE_URL = 'https://wuahvkkvfnkxuhjmgdcb.supabase.co';
const SUPABASE_KEY = 'sb_publishable_-1D2_ypAh9WjBPDHGbPKEA_IG_YdMyV';
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault(); 
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const btn = document.querySelector('.btn-login');

    btn.innerText = 'Memproses...';
    btn.disabled = true;

    const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });

    if (error) {
        alert('Gagal Login: ' + error.message);
        btn.innerText = 'Masuk';
        btn.disabled = false;
    } else {
        // Cek apakah user udah ngisi profil (nama lengkapnya ada isinya atau nggak)
        const { data: profile } = await supabaseClient
            .from('profiles')
            .select('full_name')
            .eq('id', data.user.id)
            .single();

        if (profile && profile.full_name) {
            // Kalau udah ada nama, langsung masuk dashboard
            window.location.href = 'dashboard.html';
        } else {
            // Kalau belum ada nama, suruh isi profil dulu
            window.location.href = 'profile-setup.html';
        }
    }
});
