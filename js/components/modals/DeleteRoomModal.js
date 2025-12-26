class DeleteRoomModal extends Modal {
    constructor() {
        super();
    }

    async render() {
        let rooms = [];
        try {
            rooms = await apiService.getRooms();
        } catch (e) { console.error(e); }

        const html = `
            <div class="modal fade" id="mainModal" tabindex="-1">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Oda Sil</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <input type="text" id="searchRoomNo" class="form-control mb-3" placeholder="Oda No yazarak ara...">
                            
                            <div class="list-group" id="deleteRoomList" style="max-height: 400px; overflow-y: auto;">
                                <!-- List items -->
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        const { modal } = this.renderAndShow(html);

        const renderList = (filterTerm = "") => {
            const listContainer = document.getElementById('deleteRoomList');
            const filtered = rooms.filter(r => r.roomNo.includes(filterTerm));

            if (filtered.length === 0) {
                listContainer.innerHTML = '<div class="text-center p-3 text-muted">Sonuç bulunamadı.</div>';
                return;
            }

            listContainer.innerHTML = filtered.map(r => `
                <div class="list-group-item d-flex justify-content-between align-items-center">
                    <div>
                        <div class="fw-bold">Oda ${r.roomNo}</div>
                        <small class="text-muted">Kapasite: ${r.capacity}</small>
                    </div>
                    <button class="btn btn-danger btn-sm" data-room="${r.roomNo}">Sil</button>
                </div>
            `).join('');

            listContainer.querySelectorAll('button').forEach(btn => {
                btn.addEventListener('click', () => {
                    this.performDeleteRoom(btn.dataset.room, modal);
                });
            });
        };

        renderList();

        document.getElementById('searchRoomNo').addEventListener('keyup', (e) => {
            renderList(e.target.value);
        });
    }

    async performDeleteRoom(roomNo, modalInstance) {
        if (confirm(`${roomNo} numaralı odayı silmek istediğinize emin misiniz?`)) {
            try {
                await apiService.deleteRoom(roomNo);
                modalInstance.hide();
                app.loadTab('rooms');
            } catch (e) {
                alert(e.message);
            }
        }
    }
}
