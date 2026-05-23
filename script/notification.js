class NotificationManager {
    constructor() {
        this.container = null;

        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", () => this.inicializar());
        } else {
            this.inicializar();
        }
    }

    inicializar() {
        let container = document.getElementById('notification-container');

        if (!container) {
            container = document.createElement('div');
            container.id = 'notification-container';
            container.className = 'notification-container';
            document.body.appendChild(container);
        }

        this.container = container;
    }

    show(tipo, titulo, mensagem, duracao = 3000) {
        if (!this.container) return;

        const notificacao = document.createElement('div');
        notificacao.className = `notification ${tipo}`;

        const iconMap = {
            success: 'fa-check-circle',
            error: 'fa-exclamation-circle',
            warning: 'fa-exclamation-triangle',
            info: 'fa-info-circle'
        };

        notificacao.innerHTML = `
            <div class="notification-icon">
                <i class="fas ${iconMap[tipo] || iconMap.info}"></i>
            </div>
            <div class="notification-content">
                <div class="notification-title">${titulo}</div>
                <div class="notification-message">${mensagem}</div>
            </div>
            <button class="notification-close">&times;</button>
            <div class="notification-progress"></div>
        `;

        this.container.appendChild(notificacao);

        notificacao.querySelector('.notification-close').addEventListener('click', () => {
            this.remover(notificacao);
        });

        if (duracao > 0) {
            setTimeout(() => this.remover(notificacao), duracao);
        }

        return notificacao;
    }

    sucesso(t, m, d) { return this.show('success', t, m, d); }
    erro(t, m, d) { return this.show('error', t, m, d); }
    aviso(t, m, d) { return this.show('warning', t, m, d); }
    info(t, m, d) { return this.show('info', t, m, d); }

    remover(notificacao) {
        if (!notificacao) return;

        notificacao.classList.add('removing');

        setTimeout(() => {
            notificacao.remove();
        }, 300);
    }
}

// Evita duplicação global
if (!window.notificationManager) {
    window.notificationManager = new NotificationManager();
}