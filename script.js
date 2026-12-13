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

    const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: email,
        password: password,
    });

    if (error) {
        alert('Gagal Login: ' + error.message);
        btn.innerText = 'Masuk';
        btn.disabled = false;
    } else {
        alert('Login Berhasil! Selamat datang.');
        // Nanti kita arahkan ke dashboard di sini
    }
});
