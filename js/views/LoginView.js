class LoginView {
    constructor() {
        this.container = document.getElementById('app');
    }

    render() {
        this.container.innerHTML = `
            <div class="login-container fade-in">
                <div class="login-card">
                    <div class="text-center mb-4">
                        <h3 class="fw-bold text-primary">Erkek Yurdu YS</h3>
                        <p class="text-secondary">Yönetim Sistemine Giriş</p>
                    </div>
                    <form id="loginForm">
                        <div class="mb-3">
                            <label for="tcInput" class="form-label">TC Kimlik No</label>
                            <input type="text" class="form-control" id="tcInput" required maxlength="11" placeholder="11 haneli TC no">
                        </div>
                        <div class="mb-4">
                            <label for="passwordInput" class="form-label">Şifre</label>
                            <input type="password" class="form-control" id="passwordInput" required placeholder="******">
                        </div>
                        <div class="d-grid">
                            <button type="submit" class="btn btn-primary py-2 fw-semi-bold">
                                <span id="loginBtnText">Giriş Yap</span>
                                <span id="loginSpinner" class="spinner-border spinner-border-sm d-none" role="status"></span>
                            </button>
                        </div>
                        <div id="loginAlert" class="alert alert-danger mt-3 d-none" role="alert"></div>
                    </form>
                </div>
            </div>
        `;

        this.attachEvents();
    }

    attachEvents() {
        document.getElementById('loginForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const tc = document.getElementById('tcInput').value;
            const pass = document.getElementById('passwordInput').value;

            // UI Loading State
            const btnText = document.getElementById('loginBtnText');
            const spinner = document.getElementById('loginSpinner');
            const alertBox = document.getElementById('loginAlert');

            btnText.classList.add('d-none');
            spinner.classList.remove('d-none');
            alertBox.classList.add('d-none');

            try {
                const response = await apiService.login(tc, pass);
                if (response.success) {
                    app.handleLoginSuccess(response.user);
                } else {
                    alertBox.textContent = response.message;
                    alertBox.classList.remove('d-none');
                }
            } catch (error) {
                console.error(error);
                alertBox.textContent = "Bir hata oluştu. Lütfen tekrar deneyiniz.";
                alertBox.classList.remove('d-none');
            } finally {
                btnText.classList.remove('d-none');
                spinner.classList.add('d-none');
            }
        });
    }
}
