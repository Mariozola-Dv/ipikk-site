class NotificationManager {
    constructor() {
        this.container = null;
        this.inicializar();
    }
    
    inicializar() {
        // Criar container se não existir
        if (!document.getElementById('notification-container')) {
            const container = document.createElement('div');
            container.id = 'notification-container';
            container.className = 'notification-container';
            document.body.appendChild(container);
        }
        this.container = document.getElementById('notification-container');
    }
    
    show(tipo, titulo, mensagem, duracao = 3000) {
        const notificacao = document.createElement('div');
        notificacao.className = `notification ${tipo}`;
        
        // Ícones por tipo
        const iconMap = {
            success: 'fa-check-circle',
            error: 'fa-exclamation-circle',
            warning: 'fa-exclamation-triangle',
            info: 'fa-info-circle'
        };
        
        notificacao.innerHTML = `
            <div class="notification-icon">
                <i class="fas ${iconMap[tipo]}"></i>
            </div>
            <div class="notification-content">
                <div class="notification-title">${titulo}</div>
                <div class="notification-message">${mensagem}</div>
            </div>
            <button class="notification-close">
                <i class="fas fa-times"></i>
            </button>
            <div class="notification-progress"></div>
        `;
        
        this.container.appendChild(notificacao);
        
        // Botão de fechar
        notificacao.querySelector('.notification-close').addEventListener('click', () => {
            this.remover(notificacao);
        });
        
        // Auto-remover após duracao
        if (duracao > 0) {
            setTimeout(() => {
                this.remover(notificacao);
            }, duracao);
        }
        
        return notificacao;
    }
    
    sucesso(titulo, mensagem, duracao = 3000) {
        return this.show('success', titulo, mensagem, duracao);
    }
    
    erro(titulo, mensagem, duracao = 3000) {
        return this.show('error', titulo, mensagem, duracao);
    }
    
    aviso(titulo, mensagem, duracao = 3000) {
        return this.show('warning', titulo, mensagem, duracao);
    }
    
    info(titulo, mensagem, duracao = 3000) {
        return this.show('info', titulo, mensagem, duracao);
    }
    
    remover(notificacao) {
        notificacao.classList.add('removing');
        setTimeout(() => {
            notificacao.remove();
        }, 300);
    }
}

// Instância global
const notificationManager = new NotificationManager();
