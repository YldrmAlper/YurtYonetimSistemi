class StudentDashboard {
    constructor() {
        this.container = document.getElementById('app');
    }

    render(activeTab = 'home') {
        const sidebar = new Sidebar(app.currentUser, 'student');
        const sidebarHtml = sidebar.render(activeTab);

        this.container.innerHTML = `
            <div class="dashboard-container fade-in">
                ${sidebarHtml}

                <!-- Main Content -->
                <main class="main-content">
                    <button class="btn btn-primary d-md-none mb-3" onclick="document.getElementById('sidebar').classList.toggle('active')">Menu</button>
                    <div id="student-content">
                         <!-- Content Loads Here -->
                        <div class="text-center mt-5">
                            <div class="spinner-border text-primary" role="status"></div>
                        </div>
                    </div>
                </main>
            </div>
        `;

        // Trigger loading the specific tab content
        app.loadTab(activeTab);
    }
}
