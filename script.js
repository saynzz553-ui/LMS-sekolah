const supabaseClient = window.supabaseClient;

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
        const { data: profile } = await supabaseClient
            .from('profiles')
            .select('full_name')
            .eq('id', data.user.id)
            .single();

        if (profile && profile.full_name) {
            window.location.href = 'dashboard.html';
        } else {
            window.location.href = 'profile-setup.html';
        }
    }
});
