class AddRoomModal extends Modal {
    constructor() {
        super();
    }

    render() {
        const html = `
            <div class="modal fade" id="mainModal" tabindex="-1">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Yeni Oda Ekle</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <form id="addRoomForm">
                                <div class="mb-3"><label>Oda No</label><input type="text" class="form-control" id="mRoomNo" required></div>
                                <div class="mb-3"><label>Kapasite</label><input type="number" class="form-control" id="mCapacity" required></div>
                                <button type="submit" class="btn btn-primary w-100">Ekle</button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        `;
        const { modal } = this.renderAndShow(html);

        document.getElementById('addRoomForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const newData = {
                roomNo: document.getElementById('mRoomNo').value,
                capacity: document.getElementById('mCapacity').value
            };
            try {
                await apiService.addRoom(newData);
                modal.hide();
                app.loadTab('rooms');
            } catch (err) {
                alert(err.message);
            }
        });
    }
}
