class ChangePasswordModal extends Modal {
    constructor() {
        super();
    }

    render(id, name) {
        const html = `
            <div class="modal fade" id="mainModal" tabindex="-1">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Şifre Değiştir: ${name}</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <form id="changePassForm">
                                <div class="mb-3"><label>Yeni Şifre</label><input type="text" class="form-control" id="mNewPass" required></div>
                                <button type="submit" class="btn btn-primary w-100">Güncelle</button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        `;
        const { modal } = this.renderAndShow(html);

        document.getElementById('changePassForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            await apiService.updateStudentPassword(id, document.getElementById('mNewPass').value);
            modal.hide();
            alert('Şifre güncellendi.');
        });
    }
}
