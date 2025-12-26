class UpdateStudentInfoModal extends Modal {
    constructor() {
        super();
    }

    async render(studentId) {
        let student = null;
        let departments = [];
        let rooms = [];
        try {
            const allStudents = await apiService.getAllStudents();
            student = allStudents.find(s => s.id === parseInt(studentId));
            departments = await apiService.getDepartments();
            rooms = await apiService.getRooms();
        } catch (e) {
            console.error(e);
            return;
        }

        if (!student) return;

        // Match department name to ID for select box default value
        // Warning: API returns department name string in getAllStudents. 
        // We need ID. Or we need to find ID by name. 
        // Since database provides name in getAllStudents view join, let's reverse lookup or handle it.
        // Assuming getAllStudents logic returns department NAME currently.
        // Let's modify getAllStudents to return ID too?? Or just search by name here.
        const currentDept = departments.find(d => d.name === student.department);
        const currentDeptId = currentDept ? currentDept.id : '';

        const html = `
            <div class="modal fade" id="mainModal" tabindex="-1">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Öğrenci Bilgilerini Güncelle</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <form id="updateStudentInfoForm">
                                <div class="mb-3"><label>Ad</label><input type="text" class="form-control" id="uName" value="${student.name}" required></div>
                                <div class="mb-3"><label>Soyad</label><input type="text" class="form-control" id="uSurname" value="${student.surname}" required></div>
                                <div class="mb-3"><label>TC No</label><input type="text" class="form-control" id="uTc" value="${student.tc}" maxlength="11" required></div>
                                <div class="mb-3">
                                    <label>Bölüm</label>
                                    <select class="form-select" id="uDept" required>
                                        <option value="" disabled>Seçiniz</option>
                                        ${departments.map(d => `<option value="${d.id}" ${d.id === currentDeptId ? 'selected' : ''}>${d.name}</option>`).join('')}
                                    </select>
                                </div>
                                <div class="mb-3">
                                    <label>Oda No</label>
                                    <select class="form-select" id="uRoom" required>
                                        <option value="" disabled>Seçiniz</option>
                                        ${rooms.map(r => `<option value="${r.roomNo}" ${parseInt(r.roomNo) === student.roomNo ? 'selected' : ''}>Oda ${r.roomNo} (Kapasite: ${r.capacity})</option>`).join('')}
                                    </select>
                                </div>
                                <div class="mb-3 form-check">
                                    <input type="checkbox" class="form-check-input" id="uIsInDorm" ${student.isInDorm ? 'checked' : ''}>
                                    <label class="form-check-label" for="uIsInDorm">Yurtta mı?</label>
                                </div>
                                <button type="submit" class="btn btn-primary w-100">Değişiklikleri Kaydet</button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        `;
        const { modal } = this.renderAndShow(html);

        document.getElementById('updateStudentInfoForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const updatedData = {
                name: document.getElementById('uName').value,
                surname: document.getElementById('uSurname').value,
                tc: document.getElementById('uTc').value,
                department_id: document.getElementById('uDept').value,
                roomNo: document.getElementById('uRoom').value,
                isInDorm: document.getElementById('uIsInDorm').checked
            };

            try {
                await apiService.updateStudent(studentId, updatedData);
                modal.hide();
                alert("Öğrenci bilgileri güncellendi.");
                app.loadTab('students');
            } catch (err) {
                alert(err.message);
            }
        });
    }
}
