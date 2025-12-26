class StudentRoomSection {
    render(container, data) {
        const { profile, roommates } = data;
        container.innerHTML = `
            <h2 class="mb-4">Odam - No: ${profile.roomNo}</h2>
            <div class="content-card">
                <h5 class="mb-3">Oda Arkadaşların</h5>
                ${roommates.length === 0 ? '<p class="text-muted">Bu odada şuan tek kalıyorsun.</p>' : `
                    <ul class="list-group list-group-flush">
                        ${roommates.map(m => `
                            <li class="list-group-item d-flex justify-content-between align-items-center">
                                <div>${m.name} ${m.surname}</div>
                                <span class="${m.isInDorm ? 'badge-status-true' : 'badge-status-false'}">
                                    ${m.isInDorm ? 'Yurtta' : 'Dışarıda'}
                                </span>
                            </li>
                        `).join('')}
                    </ul>
                `}
            </div>
        `;
    }
}
