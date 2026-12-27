const supabaseClient = window.supabaseClient;

const KODE_UNDANGAN = 'PAISMPN02'; // Ganti sesuai keinginan lu

document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.querySelector('.btn-register');
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    const confirm = document.getElementById('regConfirm').value;
    const kode = document.getElementById('regKode').value;

    if (kode !== KODE_UNDANGAN) {
        alert('Kode undangan salah!');
        return;
    }

    if (password !== confirm) {
        alert('Password dan konfirmasi tidak sama!');
        return;
    }

    btn.innerText = 'Mendaftarkan...';
    btn.disabled = true;

    const { data, error } = await supabaseClient.auth.signUp({
        email: email,
        password: password
    });

    btn.innerText = 'Daftar Sekarang';
    btn.disabled = false;

    if (error) {
        alert('Gagal Daftar: ' + error.message);
    } else {
        alert('Pendaftaran berhasil! Silakan login.');
        window.location.href = 'index.html';
    }
});
