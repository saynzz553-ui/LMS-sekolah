const SUPABASE_URL = 'https://wuahvkkvfnkxuhjmgdcb.supabase.co';
const SUPABASE_KEY = 'sb_publishable_-1D2_ypAh9WjBPDHGbPKEA_IG_YdMyV';
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

let currentUserProfile = null;

async function checkUser() {
    const { data: { session } } = await supabaseClient.auth.getSession();
    if (!session) {
        window.location.href = 'index.html';
        return;
    }

    const { data: profile, error } = await supabaseClient
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();

    if (profile) {
        currentUserProfile = profile;
        document.getElementById('userEmail').innerText = session.user.email;
        document.getElementById('userName').innerText = profile.role === 'guru' ? 'Guru/Admin' : (profile.full_name || 'Tanpa Nama');
        
        // Avatar initial
        const initial = profile.role === 'guru' ? 'G' : (profile.full_name || '?').charAt(0).toUpperCase();
        document.getElementById('avatarInitial').innerText = initial;

        // Isi halaman profil
        document.getElementById('profileName').innerText = profile.role === 'guru' ? 'Guru/Admin' : (profile.full_name || '-');
        document.getElementById('profileEmail').innerText = session.user.email;
        document.getElementById('profileRole').innerText = profile.role;
        document.getElementById('profileKelas').innerText = profile.kelas || '-';

        // Tampilkan panel guru jika role guru
        if (profile.role === 'guru') {
            document.getElementById('panelGuruModul').style.display = 'block';
            document.getElementById('panelGuruTryout').style.display = 'block';
        }
    }
}

async function loadModul() {
    const { data, error } = await supabaseClient.from('modul').select('*').order('created_at', { ascending: false });
    const container = document.getElementById('listModul');
    if (error) { container.innerHTML = 'Error: ' + error.message; return; }
    if (data.length === 0) {
        container.innerHTML = '<p style="color:#64748b; margin-top:10px;">Belum ada modul.</p>';
        return;
    }
    container.innerHTML = data.map(m => `
        <div class="item-card">
            <h4>${m.judul} (Kelas ${m.kelas})</h4>
            <a href="${m.link_file}" target="_blank">📖 Buka Modul</a>
        </div>
    `).join('');
}

document.getElementById('btnSimpanModul')?.addEventListener('click', async () => {
    const judul = document.getElementById('modulJudul').value;
    const kelas = document.getElementById('modulKelas').value;
    const sumber = document.getElementById('modulSumber').value;
    const btn = document.getElementById('btnSimpanModul');

    if (!judul) return alert('Judul modul wajib diisi!');

    btn.innerText = 'Menyimpan...';
    btn.disabled = true;

    let linkFile = '';

    if (sumber === 'link') {
        linkFile = document.getElementById('modulLink').value;
        if (!linkFile) {
            alert('Link Google Drive wajib diisi!');
            btn.innerText = 'Simpan Modul';
            btn.disabled = false;
            return;
        }
    } else {
        const file = document.getElementById('modulFile').files[0];
        if (!file) {
            alert('Pilih file PDF dulu!');
            btn.innerText = 'Simpan Modul';
            btn.disabled = false;
            return;
        }

        const fileName = `${Date.now()}_${file.name}`;
        const { error: uploadError } = await supabaseClient
            .storage
            .from('modul-pdf')
            .upload(fileName, file);

        if (uploadError) {
            alert('Gagal upload PDF: ' + uploadError.message);
            btn.innerText = 'Simpan Modul';
            btn.disabled = false;
            return;
        }

        const { data: publicUrl } = supabaseClient
            .storage
            .from('modul-pdf')
            .getPublicUrl(fileName);

        linkFile = publicUrl.publicUrl;
    }

    const { error } = await supabaseClient
        .from('modul')
        .insert([{ judul, kelas, link_file: linkFile }]);

    btn.innerText = 'Simpan Modul';
    btn.disabled = false;

    if (error) return alert('Gagal simpan: ' + error.message);

    alert('Modul berhasil disimpan!');
    document.getElementById('modulJudul').value = '';
    document.getElementById('modulLink').value = '';
    document.getElementById('modulFile').value = '';
    loadModul();
});

async function loadTryout() {
    const { data, error } = await supabaseClient.from('tryout').select('*').order('created_at', { ascending: false });
    const container = document.getElementById('listTryout');
    if (error) { container.innerHTML = 'Error: ' + error.message; return; }
    if (data.length === 0) {
        container.innerHTML = '<p style="color:#64748b; margin-top:10px;">Belum ada soal.</p>';
        return;
    }
    container.innerHTML = data.map(s => `
        <div class="item-card">
            <h4>Kelas ${s.kelas}</h4>
            <p style="margin: 10px 0;"><strong>${s.pertanyaan}</strong></p>
            <p>A. ${s.pilihan_a}</p>
            <p>B. ${s.pilihan_b}</p>
            <p>C. ${s.pilihan_c || '-'}</p>
            <p>D. ${s.pilihan_d || '-'}</p>
            <p style="margin-top:8px; color:#16a34a; font-weight:bold;">Jawaban: ${s.jawaban_benar}</p>
        </div>
    `).join('');
}

document.getElementById('btnSimpanSoal')?.addEventListener('click', async () => {
    const kelas = document.getElementById('tryoutKelas').value;
    const pertanyaan = document.getElementById('tryoutPertanyaan').value;
    const pilihan_a = document.getElementById('tryoutA').value;
    const pilihan_b = document.getElementById('tryoutB').value;
    const pilihan_c = document.getElementById('tryoutC').value;
    const pilihan_d = document.getElementById('tryoutD').value;
    const jawaban_benar = document.getElementById('tryoutJawaban').value;

    if(!pertanyaan || !pilihan_a || !pilihan_b) return alert('Soal dan minimal pilihan A/B wajib diisi!');

    const { error } = await supabaseClient.from('tryout').insert([{
        kelas, pertanyaan, pilihan_a, pilihan_b, pilihan_c, pilihan_d, jawaban_benar
    }]);
    if (error) return alert('Gagal simpan: ' + error.message);
    
    alert('Soal berhasil disimpan!');
    document.getElementById('tryoutPertanyaan').value = '';
    document.getElementById('tryoutA').value = '';
    document.getElementById('tryoutB').value = '';
    document.getElementById('tryoutC').value = '';
    document.getElementById('tryoutD').value = '';
    loadTryout();
});

document.getElementById('logoutBtn').addEventListener('click', async () => {
    await supabaseClient.auth.signOut();
    window.location.href = 'index.html';
});

checkUser();
// === FUNGSI SWITCH FORM GURU ===
function switchGuruForm(type) {
    document.getElementById('formSoal').style.display = type === 'soal' ? 'block' : 'none';
    document.getElementById('formTugas').style.display = type === 'tugas' ? 'block' : 'none';
}

// === LOAD TUGAS ===
async function loadTugas() {
    const { data, error } = await supabaseClient.from('tugas').select('*').order('created_at', { ascending: false });
    const container = document.getElementById('listTugas');
    if (error) { container.innerHTML = 'Error: ' + error.message; return; }
    if (data.length === 0) {
        container.innerHTML = '<p style="color:#64748b; margin-top:10px;">Belum ada tugas.</p>';
        return;
    }
    container.innerHTML = data.map(t => `
        <div class="item-card">
            <h4>${t.judul} (Kelas ${t.kelas})</h4>
            <p style="margin: 8px 0;">${t.deskripsi}</p>
            <p style="font-size:12px; color:#64748b;">Deadline: ${t.deadline || '-'}</p>
        </div>
    `).join('');
}

// === SIMPAN TUGAS (Guru) ===
document.getElementById('btnSimpanTugas')?.addEventListener('click', async () => {
    const judul = document.getElementById('tugasJudul').value;
    const deskripsi = document.getElementById('tugasDeskripsi').value;
    const kelas = document.getElementById('tugasKelas').value;
    const deadline = document.getElementById('tugasDeadline').value || null;

    if (!judul || !deskripsi) return alert('Judul dan deskripsi tugas wajib diisi!');

    const { error } = await supabaseClient.from('tugas').insert([{
        judul, deskripsi, kelas, deadline
    }]);
    if (error) return alert('Gagal simpan tugas: ' + error.message);

    alert('Tugas berhasil disimpan!');
    document.getElementById('tugasJudul').value = '';
    document.getElementById('tugasDeskripsi').value = '';
    document.getElementById('tugasDeadline').value = '';
    loadTugas();
});

// Pastikan loadTugas ikut jalan saat buka halaman tryout
const originalLoadTryout = loadTryout;
window.loadTryout = function() {
    originalLoadTryout();
    loadTugas();
};
