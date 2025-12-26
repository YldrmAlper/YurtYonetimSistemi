class AddStudentModal extends Modal {
    constructor() {
        super();
    }

    async render() {
        let departments = [];
        let rooms = [];
        try {
            departments = await apiService.getDepartments();
            rooms = await apiService.getRooms();
        } catch (e) { console.error(e); }

        const html = `
            <div class="modal fade" id="mainModal" tabindex="-1">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Yeni Öğrenci Ekle</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <form id="addStudentForm">
                                <div class="mb-3"><label>Ad</label><input type="text" class="form-control" id="mName" required></div>
                                <div class="mb-3"><label>Soyad</label><input type="text" class="form-control" id="mSurname" required></div>
                                <div class="mb-3"><label>TC No</label><input type="text" class="form-control" id="mTc" maxlength="11" required></div>
                                <div class="mb-3">
                                    <label>Bölüm</label>
                                    <select class="form-select" id="mDept" required>
                                        <option value="" disabled selected>Seçiniz</option>
                                        ${departments.map(d => `<option value="${d.id}">${d.name}</option>`).join('')}
                                    </select>
                                </div>
                                <div class="mb-3">
                                    <label>Oda No</label>
                                    <select class="form-select" id="mRoom" required>
                                        <option value="" disabled selected>Seçiniz</option>
                                        ${rooms.map(r => `<option value="${r.roomNo}">Oda ${r.roomNo} (Kapasite: ${r.capacity})</option>`).join('')}
                                    </select>
                                </div>
                                <button type="submit" class="btn btn-primary w-100">Kaydet</button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        `;
        const { modal } = this.renderAndShow(html);

        document.getElementById('addStudentForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const newData = {
                name: document.getElementById('mName').value,
                surname: document.getElementById('mSurname').value,
                tc: document.getElementById('mTc').value,
                department_id: document.getElementById('mDept').value,
                roomNo: document.getElementById('mRoom').value,
            };
            try {
                await apiService.addStudent(newData);
                modal.hide();
                app.loadTab('students'); // Refresh list
            } catch (e) {
                alert(e.message);
            }
        });
    }
}
