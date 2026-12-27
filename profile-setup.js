const supabaseClient = window.supabaseClient;

document.getElementById('role').addEventListener('change', (e) => {
    document.getElementById('kelasGroup').style.display = e.target.value === 'guru' ? 'none' : 'block';
});

document.getElementById('profileForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.querySelector('.btn-save');
    btn.innerText = 'Menyimpan...';
    btn.disabled = true;

    const fullName = document.getElementById('fullName').value;
    const role = document.getElementById('role').value;
    const kelas = role === 'siswa' ? document.getElementById('kelas').value : null;

    const KODE_GURU_RAHASIA = 'PAI@#2612';

    if (role === 'guru') {
        if (fullName !== KODE_GURU_RAHASIA) {
            alert('Kode Guru salah! Akses ditolak.');
            btn.innerText = 'Simpan Profil';
            btn.disabled = false;
            return;
        }
    }

    const { data: { user } } = await supabaseClient.auth.getUser();

    if (!user) {
        alert("Sesi habis, silakan login ulang.");
        window.location.href = 'index.html';
        return;
    }

    const { error } = await supabaseClient
        .from('profiles')
        .update({ full_name: fullName, role: role, kelas: kelas })
        .eq('id', user.id);

    if (error) {
        alert('Gagal menyimpan: ' + error.message);
        btn.innerText = 'Simpan Profil';
        btn.disabled = false;
    } else {
        alert('Profil berhasil disimpan!');
        window.location.href = 'dashboard.html';
    }
});
