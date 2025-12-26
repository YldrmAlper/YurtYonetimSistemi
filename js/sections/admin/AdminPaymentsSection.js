class AdminPaymentsSection {
    async render(container) {
        try {
            const payments = await apiService.getStudentPayments();
            container.innerHTML = `
                <div class="d-flex justify-content-between align-items-center mb-4">
                    <h2>Ödeme Takibi</h2>
                    <button class="btn btn-outline-primary" onclick="app.loadTab('payments')">
                        <i class="bi bi-arrow-clockwise"></i> Güncelle
                    </button>
                </div>
                <div class="content-card">
                    <div class="table-responsive">
                        <table class="table table-hover align-middle">
                            <thead>
                                <tr>
                                    <th>TC No</th>
                                    <th>Ad Soyad</th>
                                    <th>Oda</th>
                                    <th>Güncel Borç</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${payments.map(s => `
                                    <tr>
                                        <td>${s.tc}</td>
                                        <td>${s.name} ${s.surname}</td>
                                        <td>${s.roomNo}</td>
                                        <td class="fw-bold ${s.debt > 0 ? 'text-danger' : 'text-success'}">${s.debt} TL</td>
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
