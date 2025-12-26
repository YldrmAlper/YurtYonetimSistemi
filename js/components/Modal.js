class Modal {
    constructor() {
        this.containerInfo = 'modals-container';
    }

    renderAndShow(htmlContent) {
        const container = document.getElementById(this.containerInfo);
        container.innerHTML = htmlContent;
        const modalEl = container.querySelector('.modal');
        const modal = new bootstrap.Modal(modalEl);
        modal.show();
        return { modal, modalEl };
    }

    hide() {
        const container = document.getElementById(this.containerInfo);
        const modalEl = container.querySelector('.modal');
        if (modalEl) {
            const modalInstance = bootstrap.Modal.getInstance(modalEl);
            if (modalInstance) modalInstance.hide();
        }
    }
}
