class StudentPaymentsSection {
    render(container, data) {
        const { profile } = data;
        const debt = profile.debt;
        const lastDate = new Date();
        lastDate.setMonth(lastDate.getMonth() + 1);
        lastDate.setDate(0); // This month's last day

        container.innerHTML = `
            <h2 class="mb-4">Ödemelerim</h2>
            <div class="content-card text-center py-5">
                <h1 class="display-4 fw-bold ${debt > 0 ? 'text-danger' : 'text-success'}">${debt} TL</h1>
                <p class="text-muted">Güncel Borç Durumu</p>
                
                ${debt > 0 ? `
                    <div class="debt-warning fade-in">
                        <i class="bi bi-exclamation-triangle-fill me-2"></i>
                        Lütfen borcunuzu son ödeme tarihinden önce (${lastDate.toLocaleDateString('tr-TR')}) Ziraat Bankası internet bankacılığı üzerinden ödeyiniz.
                    </div>
                ` : `
                    <div class="alert alert-success mt-4">
                        Harika! Borcunuz bulunmamaktadır.
                    </div>
                `}
            </div>
        `;
    }
}
