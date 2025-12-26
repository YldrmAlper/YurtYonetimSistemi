class PermissionDetailModal extends Modal {
    constructor() {
        super();
    }

    async render(permId) {
        let perm = null;
        try {
            const allPerms = await apiService.getAllPermissions();
            perm = allPerms.find(p => p.id === permId);
        } catch (e) { console.error(e); }

        if (!perm) return;

        let actionButtons = '';
        if (perm.status === 'Pending') {
            actionButtons = `
                <div class="d-flex gap-2">
                    <button class="btn btn-success flex-grow-1" id="btnApprove">Onayla</button>
                    <button class="btn btn-danger flex-grow-1" id="btnReject">Reddet</button>
                </div>
            `;
        } else if (perm.status === 'Approved') {
            actionButtons = `<div class="alert alert-success text-center m-0">Bu talep <strong>ONAYLANDI</strong></div>`;
        } else {
            actionButtons = `<div class="alert alert-danger text-center m-0">Bu talep <strong>REDDEDİLDİ</strong></div>`;
        }

        const html = `
            <div class="modal fade" id="mainModal" tabindex="-1">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">İzin Talebi Detayı</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="mb-3">
                                <label class="text-secondary small">Öğrenci</label>
                                <div class="fw-bold">${perm.studentName}</div>
                                <small>${perm.tc}</small>
                            </div>
                            <div class="row mb-3">
                                <div class="col-6">
                                    <label class="text-secondary small">Başlangıç</label>
                                    <div>${perm.startDate}</div>
                                </div>
                                <div class="col-6">
                                    <label class="text-secondary small">Bitiş</label>
                                    <div>${perm.endDate}</div>
                                </div>
                            </div>
                            <div class="mb-4">
                                <label class="text-secondary small">Neden</label>
                                <div class="p-2 bg-light rounded">${perm.reason}</div>
                            </div>
                            
                            ${actionButtons}
                        </div>
                    </div>
                </div>
            </div>
        `;
        const { modal } = this.renderAndShow(html);

        if (perm.status === 'Pending') {
            const btnApprove = document.getElementById('btnApprove');
            const btnReject = document.getElementById('btnReject');

            if (btnApprove) {
                btnApprove.addEventListener('click', async () => {
                    await this.updatePermissionStatus(perm.id, 'Approved', modal);
                });
            }
            if (btnReject) {
                btnReject.addEventListener('click', async () => {
                    await this.updatePermissionStatus(perm.id, 'Rejected', modal);
                });
            }
        }
    }

    async updatePermissionStatus(id, status, modalInstance) {
        try {
            await apiService.updatePermissionStatus(id, status);
            modalInstance.hide();
            app.loadTab('permissions');
        } catch (e) {
            alert(e.message);
        }
    }
}
