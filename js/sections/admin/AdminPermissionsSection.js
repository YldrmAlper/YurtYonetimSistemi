class AdminPermissionsSection {
    async render(container) {
        try {
            const perms = await apiService.getAllPermissions();
            container.innerHTML = `
                <div class="d-flex justify-content-between align-items-center mb-4">
                        <h2>İzin Talepleri</h2>
                        <button class="btn btn-outline-primary" onclick="app.loadTab('permissions')">
                            <i class="bi bi-arrow-clockwise"></i> Güncelle
                    </button>
                </div>
                <div class="content-card">
                    <div class="table-responsive">
                        <table class="table table-hover">
                            <thead>
                                <tr>
                                    <th>Öğrenci</th>
                                    <th>Tarih Aralığı</th>
                                    <th>Nedeni</th>
                                    <th>Durum</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${perms.map(p => `
                                    <tr onclick="app.showPermissionDetailModal(${p.id})" class="cursor-pointer">
                                        <td>
                                            <div class="fw-bold">${p.studentName}</div>
                                            <small class="text-muted">${p.tc}</small>
                                        </td>
                                        <td>${p.startDate} - ${p.endDate}</td>
                                        <td>${p.reason}</td>
                                        <td><span class="badge bg-${p.status === 'Approved' ? 'success' : p.status === 'Rejected' ? 'danger' : 'warning'}">${p.status === 'Approved' ? 'Onaylandı' : p.status === 'Rejected' ? 'Reddedildi' : 'Bekliyor'}</span></td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            `;
        } catch (error) {
            console.error(error);
            container.innerHTML = '<div class="alert alert-danger">Veriler yüklenirken bir hata oluştu.</div>';
        }
    }
}
