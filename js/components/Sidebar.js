class Sidebar {
    constructor(user, role) {
        this.user = user;
        this.role = role;
    }

    render(activeTab) {
        const title = this.role === 'admin' ? 'Yönetici Paneli' : 'Öğrenci Paneli';
        const roleText = this.role === 'admin' ? `Sayın ${this.user.name} ${this.user.surname}` : `${this.user.name} ${this.user.surname}`;

        // Items based on role
        let navItems = '';
        if (this.role === 'admin') {
            navItems = `
                <a class="nav-link ${activeTab === 'home' ? 'active' : ''}" href="#" onclick="app.loadTab('home')">Anasayfa</a>
                <a class="nav-link ${activeTab === 'students' ? 'active' : ''}" href="#" onclick="app.loadTab('students')">Öğrenciler</a>
                <a class="nav-link ${activeTab === 'rooms' ? 'active' : ''}" href="#" onclick="app.loadTab('rooms')">Odalar</a>
                <a class="nav-link ${activeTab === 'permissions' ? 'active' : ''}" href="#" onclick="app.loadTab('permissions')">İzin Talepleri</a>
                <a class="nav-link ${activeTab === 'payments' ? 'active' : ''}" href="#" onclick="app.loadTab('payments')">Ödemeler</a>
            `;
        } else {
            navItems = `
                <a class="nav-link ${activeTab === 'home' ? 'active' : ''}" href="#" onclick="app.loadTab('home')">Anasayfa (Profilim)</a>
                <a class="nav-link ${activeTab === 'room' ? 'active' : ''}" href="#" onclick="app.loadTab('room')">Odam</a>
                <a class="nav-link ${activeTab === 'payments' ? 'active' : ''}" href="#" onclick="app.loadTab('payments')">Ödemelerim</a>
                <a class="nav-link ${activeTab === 'permissions' ? 'active' : ''}" href="#" onclick="app.loadTab('permissions')">İzin Al</a>
            `;
        }

        return `
            <nav class="sidebar p-3" id="sidebar">
                <div class="mb-5 px-2">
                    <h4 class="fw-bold text-primary">${title}</h4>
                    <small class="text-secondary">${roleText}</small>
                </div>
                
                <div class="nav flex-column nav-pills">
                    ${navItems}
                </div>

                <div class="mt-auto">
                    <button class="btn btn-outline-danger w-100" onclick="app.logout()">Çıkış Yap</button>
                </div>
            </nav>
        `;
    }
}
