class AdminHomeSection {
    async render(container) {
        try {
            const stats = await apiService.getDashboardStats();
            container.innerHTML = `
                <h2 class="mb-4">Genel Bakış</h2>
                <div class="row g-4 mb-4">
                    <div class="col-md-4">
                        <div class="stats-card">
                            <h6 class="text-secondary">Yurttaki Öğrenci</h6>
                            <h3 class="fw-bold">${stats.studentsInDorm}</h3>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <div class="stats-card" style="border-left-color: #198754;">
                            <h6 class="text-secondary">Toplam Kayıtlı</h6>
                            <h3 class="fw-bold">${stats.totalStudents}</h3>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <div class="stats-card" style="border-left-color: #ffc107;">
                            <h6 class="text-secondary">Bekleyen İzinler</h6>
                            <h3 class="fw-bold">${stats.pendingPermissions}</h3>
                        </div>
                    </div>
                </div>

                <div class="content-card">
                    <h5 class="mb-3">Son Hareketler (Log)</h5>
                    <div class="table-responsive">
                        <table class="table table-hover">
                            <thead>
                                <tr>
                                    <th>Zaman</th>
                                    <th>İşlem</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${stats.recentLogs.map(log => `
                                    <tr>
                                        <td class="text-secondary" style="font-size: 0.9em;">${log.date}</td>
                                        <td>${log.action}</td>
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
