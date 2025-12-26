/**
 * Men's Dormitory Management System - API Service
 * 
 * Connected to Python Flask Backend
 */

class ApiService {
    constructor() {
        this.baseUrl = 'http://localhost:5000/api';
    }

    async _request(endpoint, options = {}) {
        try {
            const response = await fetch(`${this.baseUrl}${endpoint}`, {
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers
                },
                ...options
            });
            return await response.json();
        } catch (error) {
            console.error("API Request Error:", error);
            throw new Error("Sunucu bağlantı hatası.");
        }
    }

    // --- AUTH ---

    async login(tc, password) {
        return await this._request('/login', {
            method: 'POST',
            body: JSON.stringify({ tc, password })
        });
    }

    // --- ADMIN DASHBOARD ---

    async getDashboardStats() {
        return await this._request('/stats');
    }

    // --- STUDENT MANAGEMENT ---

    async getAllStudents() {
        return await this._request('/students');
    }

    async addStudent(studentData) {
        const res = await this._request('/students', {
            method: 'POST',
            body: JSON.stringify(studentData)
        });
        if (!res.success) throw new Error(res.message);
        return res;
    }

    async updateStudentPassword(studentId, newPassword) {
        // Here studentId is expected to be ID. Backend handles TC lookup.
        const res = await this._request('/change-password', {
            method: 'POST',
            body: JSON.stringify({ student_id: studentId, new_password: newPassword })
        });
        if (!res.success) throw new Error(res.message);
        return res;
    }

    async deleteStudent(studentId) {
        const res = await this._request(`/students/${studentId}`, { method: 'DELETE' });
        if (!res.success) throw new Error(res.message);
        return res;
    }

    async updateStudent(id, updatedData) {
        const res = await this._request(`/students/${id}`, {
            method: 'PUT',
            body: JSON.stringify(updatedData)
        });
        if (!res.success) throw new Error(res.message);
        return res;
    }

    async changeSelfPassword(studentId, oldPassword, newPassword) {
        const res = await this._request('/self-change-password', {
            method: 'POST',
            body: JSON.stringify({ student_id: studentId, old_password: oldPassword, new_password: newPassword })
        });
        if (!res.success) throw new Error(res.message);
        return res;
    }

    // --- ROOM MANAGEMENT ---

    async getRooms() {
        return await this._request('/rooms');
    }

    async addRoom(roomData) {
        const res = await this._request('/rooms', {
            method: 'POST',
            body: JSON.stringify(roomData)
        });
        if (!res.success) throw new Error(res.message);
        return res;
    }

    async deleteRoom(roomNo) {
        const res = await this._request(`/rooms/${roomNo}`, { method: 'DELETE' });
        if (!res.success) throw new Error(res.message);
        return res;
    }

    // --- PERMISSIONS ---

    async getAllPermissions() {
        return await this._request('/permissions');
    }

    async requestPermission(studentId, { startDate, endDate, reason }) {
        const res = await this._request('/permissions', {
            method: 'POST',
            body: JSON.stringify({ student_id: studentId, startDate, endDate, reason })
        });
        if (!res.success) throw new Error(res.message);
        return res;
    }

    async updatePermissionStatus(id, status) {
        const res = await this._request(`/permissions/${id}/status`, {
            method: 'PUT',
            body: JSON.stringify({ status })
        });
        if (!res.success) throw new Error(res.message);
        return res;
    }

    // --- PAYMENTS ---

    async getStudentPayments() {
        return await this._request('/payments');
    }

    async updateStudentDebt(studentId, newDebtAmount) {
        const res = await this._request(`/payments/${studentId}`, {
            method: 'PUT',
            body: JSON.stringify({ amount: newDebtAmount })
        });
        if (!res.success) throw new Error(res.message);
        return res;
    }

    // --- STUDENT DASHBOARD SPECIFIC ---

    async getStudentProfile(studentId) {
        const res = await this._request(`/student-profile/${studentId}`);
        if (res.success === false) throw new Error(res.message);
        return res; // returns { profile: ..., roommates: ... }
    }

    // --- UTILS ---
    async getDepartments() {
        return await this._request('/departments');
    }
}

// Export a singleton instance
const apiService = new ApiService();
