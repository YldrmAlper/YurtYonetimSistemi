class UpdateDebtModal extends Modal {
    constructor() {
        super();
    }

    render(id, name, oldDebt) {
        const html = `
            <div class="modal fade" id="mainModal" tabindex="-1">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Borç Güncelle: ${name}</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <form id="updateDebtForm">
                                <div class="mb-3"><label>Yeni Borç Miktarı (TL)</label><input type="number" step="0.01" class="form-control" id="mDebt" value="${oldDebt}" required></div>
                                <button type="submit" class="btn btn-primary w-100">Güncelle</button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        `;
        const { modal } = this.renderAndShow(html);

        document.getElementById('updateDebtForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            await apiService.updateStudentDebt(id, document.getElementById('mDebt').value);
            modal.hide();
            app.loadTab('payments');
        });
    }
}
