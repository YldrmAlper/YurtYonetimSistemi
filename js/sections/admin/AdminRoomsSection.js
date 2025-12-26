class AdminRoomsSection {
    async render(container) {
        try {
            const rooms = await apiService.getRooms();
            container.innerHTML = `
                <div class="d-flex justify-content-between align-items-center mb-4 gap-2 flex-wrap">
                    <h2>Odalar</h2>
                    <div class="d-flex gap-2">
                            <button class="btn btn-outline-primary" onclick="app.loadTab('rooms')">
                            <i class="bi bi-arrow-clockwise"></i> Yenile
                        </button>
                        <button class="btn btn-danger" onclick="app.showDeleteRoomModal()">
                            <i class="bi bi-trash"></i> Oda Sil
                        </button>
                        <button class="btn btn-primary" onclick="app.showAddRoomModal()">+ Oda Ekle</button>
                    </div>
                </div>
                <div class="row g-4">
                    ${rooms.map(room => `
                        <div class="col-md-6 col-lg-4">
                            <div class="content-card h-100 position-relative">
                                <div class="d-flex justify-content-between align-items-start mb-3 pt-2">
                                    <h4 class="fw-bold">Oda ${room.roomNo}</h4>
                                    <span class="badge bg-secondary">${room.occupancy}/${room.capacity} Dolu</span>
                                </div>
                                <hr>
                                <h6 class="text-secondary mb-2">Öğrenciler:</h6>
                                <ul class="list-unstyled">
                                    ${room.students.length > 0 ? room.students.map(s => `
                                        <li class="mb-2 p-2 bg-light rounded border border-light">
                                            <div class="d-flex justify-content-between align-items-center">
                                                <div>
                                                    <i class="bi bi-person"></i> ${s.name} ${s.surname}
                                                    <small class="text-muted d-block ms-3" style="font-size:0.8em">${s.tc}</small>
                                                </div>
                                                <span class="${s.isInDorm ? 'badge-status-true' : 'badge-status-false'}" style="font-size: 0.7em">
                                                    ${s.isInDorm ? 'Yurtta' : 'Dışarıda'}
                                                </span>
                                            </div>
                                        </li>
                                    `).join('') : '<li class="text-muted fst-italic">Boş</li>'}
                                </ul>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
        } catch (error) {
            console.error(error);
            container.innerHTML = '<div class="alert alert-danger">Veriler yüklenirken bir hata oluştu.</div>';
        }
    }
}
