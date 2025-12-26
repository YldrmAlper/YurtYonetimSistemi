class DeleteStudentModal extends Modal {
    constructor() {
        super();
    }

    async render() {
        let students = [];
        try {
            students = await apiService.getAllStudents();
        } catch (e) {
            console.error(e);
        }

        const html = `
            <div class="modal fade" id="mainModal" tabindex="-1">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Öğrenci Sil</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <input type="text" id="searchStudentTc" class="form-control mb-3" placeholder="TC Kimlik No yazarak ara...">
                            
                            <div class="list-group" id="deleteStudentList" style="max-height: 400px; overflow-y: auto;">
                                <!-- List items injected here -->
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        const { modal } = this.renderAndShow(html);

        const renderList = (filterTerm = "") => {
            const listContainer = document.getElementById('deleteStudentList');
            const filtered = students.filter(s => s.tc.includes(filterTerm));

            if (filtered.length === 0) {
                listContainer.innerHTML = '<div class="text-center p-3 text-muted">Sonuç bulunamadı.</div>';
                return;
            }

            listContainer.innerHTML = filtered.map(s => `
                <div class="list-group-item d-flex justify-content-between align-items-center">
                    <div>
                        <div class="fw-bold">${s.name} ${s.surname}</div>
                        <small class="text-muted">TC: ${s.tc} | Oda: ${s.roomNo}</small>
                    </div>
                    <button class="btn btn-danger btn-sm" data-id="${s.id}" data-tc="${s.tc}">Sil</button>
                </div>
            `).join('');

            // Add listeners to buttons
            listContainer.querySelectorAll('button').forEach(btn => {
                btn.addEventListener('click', () => {
                    this.performDeleteStudent(btn.dataset.id, btn.dataset.tc, modal);
                });
            });
        };

        renderList();

        document.getElementById('searchStudentTc').addEventListener('keyup', (e) => {
            renderList(e.target.value);
        });
    }

    async performDeleteStudent(id, tc, modalInstance) {
        if (confirm(`${tc} TC'li öğrenciyi silmek istediğinize emin misiniz?`)) {
            try {
                await apiService.deleteStudent(id);
                modalInstance.hide();
                app.loadTab('students');
            } catch (e) {
                alert(e.message);
            }
        }
    }
}
