class StudentHomeSection {
    render(container, data) {
        const { profile } = data;
        container.innerHTML = `
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2>Profilim</h2>
                <button class="btn btn-outline-primary" onclick="app.showStudentChangeSelfPasswordModal()">
                    <i class="bi bi-key"></i> Şifre Değiştir
                </button>
            </div>
            <div class="content-card">
                <div class="row g-4">
                    <div class="col-md-6">
                        <label class="text-secondary small">Ad Soyad</label>
                        <div class="fw-bold fs-5">${profile.name} ${profile.surname}</div>
                    </div>
                    <div class="col-md-6">
                        <label class="text-secondary small">TC Kimlik No</label>
                        <div class="fw-bold fs-5">${profile.tc}</div>
                    </div>
                    <div class="col-md-6">
                        <label class="text-secondary small">Bölüm</label>
                        <div class="fw-bold fs-5">${profile.department}</div>
                    </div>
                        <div class="col-md-6">
                        <label class="text-secondary small">Oda No</label>
                        <div class="fw-bold fs-5">${profile.roomNo}</div>
                    </div>
                </div>
            </div>
        `;
    }
}
