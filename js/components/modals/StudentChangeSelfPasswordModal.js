class StudentChangeSelfPasswordModal extends Modal {
    constructor() {
        super();
    }

    render(currentUser) {
        const html = `
            <div class="modal fade" id="mainModal" tabindex="-1">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Şifre Değiştir</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <form id="studentChangePassForm">
                                <div class="mb-3">
                                    <label>Eski Şifre</label>
                                    <input type="password" class="form-control" id="oldPass" required>
                                </div>
                                <div class="mb-3">
                                    <label>Yeni Şifre</label>
                                    <input type="password" class="form-control" id="newPass" required>
                                </div>
                                <div class="mb-3">
                                    <label>Yeni Şifre (Tekrar)</label>
                                    <input type="password" class="form-control" id="newPassConfirm" required>
                                </div>
                                <button type="submit" class="btn btn-primary w-100">Şifreyi Güncelle</button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        `;
        const { modal } = this.renderAndShow(html);

        document.getElementById('studentChangePassForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const oldPass = document.getElementById('oldPass').value;
            const newPass = document.getElementById('newPass').value;
            const newPassConfirm = document.getElementById('newPassConfirm').value;

            if (newPass !== newPassConfirm) {
                alert("Yeni şifreler uyuşmuyor!");
                return;
            }

            try {
                await apiService.changeSelfPassword(currentUser.id, oldPass, newPass);
                modal.hide();
                alert("Şifreniz başarıyla değiştirildi.");
            } catch (err) {
                alert(err.message);
            }
        });
    }
}
