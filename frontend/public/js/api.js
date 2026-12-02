document.getElementById('loginForm').addEventListener('submit', async function (e) {
    e.preventDefault();

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    // 1. Baris const role = document.querySelector... SUDAH DIHAPUS
    
    const errorDiv = document.getElementById('errorMessage');
    const btnLogin = document.getElementById('btnLogin');

    errorDiv.classList.add('hidden');
    btnLogin.textContent = 'Memproses...';
    btnLogin.disabled = true;

    try {
        const response = await fetch('http://localhost:3000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            // 2. Hanya kirim username dan password (role dihapus)
            body: JSON.stringify({ username, password }) 
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Login gagal.');
        }

        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));

        // 3. Pengkondisian Redirect berdasarkan data dari database
        if (data.user.role === 'petugas_operasional') {
            window.location.href = 'dashboard_PO.html'; // Sesuaikan dengan nama file Anda
        } else if (data.user.role === 'petugas_lapangan') {
            window.location.href = 'dashboard_PL.html'; // Sesuaikan dengan nama file Anda
        } else {
            throw new Error('Role tidak dikenali');
        }

    } catch (error) {
        errorDiv.textContent = error.message;
        errorDiv.classList.remove('hidden');
    } finally {
        btnLogin.textContent = 'Masuk';
        btnLogin.disabled = false;
    }
});