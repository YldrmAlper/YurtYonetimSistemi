class StudentPermissionsSection {
    render(container, currentUser) {
        const today = new Date().toISOString().split('T')[0];

        container.innerHTML = `
            <h2 class="mb-4">İzin Al</h2>
            <div class="content-card">
                <form id="permissionForm">
                    <div class="row mb-3">
                        <div class="col-md-6">
                            <label class="form-label">Başlangıç Tarihi</label>
                            <input type="date" class="form-control" id="permStart" min="${today}" required>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label">Bitiş Tarihi</label>
                            <input type="date" class="form-control" id="permEnd" min="${today}" required>
                        </div>
                    </div>
                    <div class="mb-4">
                        <label class="form-label">İzin Nedeni</label>
                        <textarea class="form-control" id="permReason" rows="3" required placeholder="Lütfen geçerli bir neden belirtiniz..."></textarea>
                    </div>
                    <div class="d-flex justify-content-end">
                        <button type="submit" class="btn btn-primary px-4">Talep Gönder</button>
                    </div>
                </form>
                <div id="permAlert" class="alert mt-3 d-none"></div>
            </div>
        `;

        document.getElementById('permissionForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const startVal = document.getElementById('permStart').value;
            const endVal = document.getElementById('permEnd').value;
            const reason = document.getElementById('permReason').value;
            const alertBox = document.getElementById('permAlert');

            // Validation
            if (new Date(startVal) > new Date(endVal)) {
                alertBox.className = 'alert alert-danger mt-3';
                alertBox.textContent = 'Hata: Başlangıç tarihi bitiş tarihinden sonra olamaz!';
                alertBox.classList.remove('d-none');
                return;
            }

            try {
                await apiService.requestPermission(currentUser.id, { startDate: startVal, endDate: endVal, reason });
                alertBox.className = 'alert alert-success mt-3';
                alertBox.textContent = 'İzin talebiniz başarıyla gönderildi!';
                alertBox.classList.remove('d-none');
                document.getElementById('permissionForm').reset();
            } catch (err) {
                alertBox.className = 'alert alert-danger mt-3';
                alertBox.textContent = 'İşlem başarısız.';
                alertBox.classList.remove('d-none');
            }
        });
    }
}
