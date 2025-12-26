/**
 * Men's Dormitory Management System - Main Application Logic
 * Refactored for Modularity
 */

class App {
    constructor() {
        this.appContainer = document.getElementById('app');
        this.currentUser = null;
        this.currentViewType = 'login'; // login, admin, student
        this.modalManager = null; // Could hold instances, or we just instantiate on fly

        // View Instances
        this.loginView = new LoginView();
        this.adminDashboard = new AdminDashboard();
        this.studentDashboard = new StudentDashboard();

        // Section Instances - Admin
        this.adminHomeSection = new AdminHomeSection();
        this.adminStudentsSection = new AdminStudentsSection();
        this.adminRoomsSection = new AdminRoomsSection();
        this.adminPermissionsSection = new AdminPermissionsSection();
        this.adminPaymentsSection = new AdminPaymentsSection();

        // Section Instances - Student
        this.studentHomeSection = new StudentHomeSection();
        this.studentRoomSection = new StudentRoomSection();
        this.studentPaymentsSection = new StudentPaymentsSection();
        this.studentPermissionsSection = new StudentPermissionsSection();

        this.init();
    }

    async init() {
        this.navigateTo('login');
    }

    navigateTo(view, params = {}) {
        this.currentViewType = view;
        switch (view) {
            case 'login':
                this.loginView.render();
                break;
            case 'admin-dashboard':
                this.adminDashboard.render(params.tab || 'home');
                break;
            case 'student-dashboard':
                this.studentDashboard.render(params.tab || 'home');
                break;
            default:
                this.loginView.render();
        }
    }

    handleLoginSuccess(user) {
        this.currentUser = user;
        if (this.currentUser.role === 'admin') {
            this.navigateTo('admin-dashboard');
        } else {
            this.navigateTo('student-dashboard');
        }
    }

    logout() {
        this.currentUser = null;
        this.navigateTo('login');
    }

    // --- TAB LOADING ---

    async loadTab(tab) {
        // Update Sidebar UI (simple class toggling manually or via re-render, 
        // but re-rendering whole sidebar might be jerky. 
        // Sidebar component re-renders entire dashboard. 
        // Optimally, we just update content area, but Sidebar active state needs update.)

        // For simplicity and "dynamic" feel avoiding full reload:
        // Update Sidebar Active State
        document.querySelectorAll('.sidebar .nav-link').forEach(link => link.classList.remove('active'));
        // We can find the link by text or href logic, or relies on exact order derived in Sidebar.js?
        // Sidebar.js generates links with onclick="app.loadTab('home')" etc.
        // Let's just re-render dashboard shell if we want to be safe, OR just update content.
        // "birebir aynı çalışsın" -> The original app updated innerHTML of content container AND updated sidebar classes.

        // Let's implement active class toggling:
        const links = document.querySelectorAll('.sidebar .nav-link');
        // Mapping tab to index is brittle but strictly same as before:
        if (this.currentViewType === 'admin-dashboard') {
            if (tab === 'home') links[0]?.classList.add('active');
            if (tab === 'students') links[1]?.classList.add('active');
            if (tab === 'rooms') links[2]?.classList.add('active');
            if (tab === 'permissions') links[3]?.classList.add('active');
            if (tab === 'payments') links[4]?.classList.add('active');

            const container = document.getElementById('admin-content');
            if (!container) return;
            container.innerHTML = '<div class="text-center mt-5"><div class="spinner-border text-primary" role="status"></div></div>';

            // Delegate to Sections
            if (tab === 'home') await this.adminHomeSection.render(container);
            if (tab === 'students') await this.adminStudentsSection.render(container);
            if (tab === 'rooms') await this.adminRoomsSection.render(container);
            if (tab === 'permissions') await this.adminPermissionsSection.render(container);
            if (tab === 'payments') await this.adminPaymentsSection.render(container);
        }
        else if (this.currentViewType === 'student-dashboard') {
            if (tab === 'home') links[0]?.classList.add('active');
            if (tab === 'room') links[1]?.classList.add('active');
            if (tab === 'payments') links[2]?.classList.add('active');
            if (tab === 'permissions') links[3]?.classList.add('active');

            const container = document.getElementById('student-content');
            if (!container) return;
            container.innerHTML = '<div class="text-center mt-5"><div class="spinner-border text-primary" role="status"></div></div>';

            try {
                // Fetch data common for student dashboard or specific per section?
                // Original app fetched `getStudentProfile` for ALL tabs.
                const data = await apiService.getStudentProfile(this.currentUser.id);

                if (tab === 'home') this.studentHomeSection.render(container, data);
                if (tab === 'room') this.studentRoomSection.render(container, data);
                if (tab === 'payments') this.studentPaymentsSection.render(container, data);
                if (tab === 'permissions') this.studentPermissionsSection.render(container, this.currentUser);
            } catch (e) {
                console.error(e);
                container.innerHTML = '<div class="alert alert-danger">Veri yüklenirken hata.</div>';
            }
        }
    }

    // --- MODAL TRIGGERS ---

    showAddStudentModal() {
        new AddStudentModal().render();
    }

    showChangePasswordModal(id, name) {
        new ChangePasswordModal().render(id, name);
    }

    showDeleteStudentModal() {
        new DeleteStudentModal().render();
    }

    showUpdateStudentInfoModal(id) {
        new UpdateStudentInfoModal().render(id);
    }

    showUpdateDebtModal(id, name, oldDebt) {
        new UpdateDebtModal().render(id, name, oldDebt);
    }

    showDeleteRoomModal() {
        new DeleteRoomModal().render();
    }

    showAddRoomModal() {
        new AddRoomModal().render();
    }

    showStudentChangeSelfPasswordModal() {
        new StudentChangeSelfPasswordModal().render(this.currentUser);
    }

    showPermissionDetailModal(id) {
        new PermissionDetailModal().render(id);
    }

    // Kept for backward compatibility if any HTML strings still call it directly
    // though I updated PermissionDetailModal to handle its own logic.
    // But wait, the list of permissions in AdminPermissionsSection generates HTML with:
    // onclick="app.showPermissionDetailModal(${p.id})"
    // That is covered above.
    // The Update/Reject buttons inside the modal:
    // In original app, they called `app.updatePermissionStatus`.
    // In my new `PermissionDetailModal.js`, I attached event listeners to the DOM elements directly in JS.
    // So `app.updatePermissionStatus` is NOT needed globally anymore for the buttons inside the modal.
}

// Initialize App
const app = new App();
