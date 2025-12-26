class AdminStudentsSection {
    async render(container) {
        try {
            const students = await apiService.getAllStudents();
            container.innerHTML = `
                <div class="d-flex justify-content-between align-items-center mb-4 gap-2 flex-wrap">
                    <h2>Öğrenci Yönetimi</h2>
                    <div class="d-flex gap-2">
                            <button class="btn btn-outline-primary" onclick="app.loadTab('students')">
                            <i class="bi bi-arrow-clockwise"></i> Yenile
                        </button>
                        <button class="btn btn-danger" onclick="app.showDeleteStudentModal()">
                            <i class="bi bi-trash"></i> Öğrenci Sil
                        </button>
                        <button class="btn btn-primary" onclick="app.showAddStudentModal()">+ Yeni Ekle</button>
                    </div>
                </div>
                <div class="content-card">
                    <div class="table-responsive">
                        <table class="table table-hover align-middle">
                            <thead>
                                <tr>
                                    <th>TC No</th>
                                    <th>Ad Soyad</th>
                                    <th>Oda</th>
                                    <th>Durum</th>
                                    <th>İşlemler</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${students.map(s => `
                                    <tr>
                                        <td>${s.tc}</td>
                                        <td>${s.name} ${s.surname}</td>
                                        <td>${s.roomNo}</td>
                                        <td>
                                            <span class="${s.isInDorm ? 'badge-status-true' : 'badge-status-false'}">
                                                ${s.isInDorm ? 'Yurtta' : 'Dışarıda'}
                                            </span>
                                        </td>
                                        <td>
                                            <button class="btn btn-sm btn-outline-primary me-1" onclick="app.showUpdateStudentInfoModal(${s.id})">Bilgileri Güncelle</button>
                                            <button class="btn btn-sm btn-outline-secondary" onclick="app.showChangePasswordModal(${s.id}, '${s.name} ${s.surname}')">Şifre Değiştir</button>
                                        </td>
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
