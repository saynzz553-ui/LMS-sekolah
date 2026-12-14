const SUPABASE_URL = 'https://wuahvkkvfnkxuhjmgdcb.supabase.co';
const SUPABASE_KEY = 'sb_publishable_-1D2_ypAh9WjBPDHGbPKEA_IG_YdMyV';
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// Sembunyikan pilihan kelas kalau yang dipilih Guru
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

    // Ambil data user yang lagi login
    const { data: { user } } = await supabaseClient.auth.getUser();

    if (!user) {
        alert("Sesi habis, silakan login ulang.");
        window.location.href = 'index.html';
        return;
    }

    // Update data profil di tabel 'profiles'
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
        window.location.href = 'dashboard.html'; // Lanjut ke dashboard
    }
});
