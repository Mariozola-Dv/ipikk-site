class LoginManager {
    constructor() {
        this.tipoLoginAtual = 'estudante';
        this.usuarioLogado = null;
        this.inicializar();
    }
    
    inicializar() {
        this.setupEventListeners();
        this.verificarLoginExistente();
    }
    
    setupEventListeners() {
        // Abrir modal
        const openLoginBtn = document.getElementById('open-login');
        if (openLoginBtn) {
            openLoginBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.abrirModal();
            });
        }
        
        // Fechar modal
        const closeBtn = document.querySelector('.modal-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.fecharModal());
        }
        
        // Fechar ao clicar fora
        const modalOverlay = document.getElementById('login-modal');
        if (modalOverlay) {
            modalOverlay.addEventListener('click', (e) => {
                if (e.target === modalOverlay) {
                    this.fecharModal();
                }
            });
        }
        
        // Alternancia de tipo
        const typeBtns = document.querySelectorAll('.type-btn');
        typeBtns.forEach(btn => {
            btn.addEventListener('click', () => this.mudarTipoLogin(btn.dataset.type));
        });
        
        // Toggle de senha
        const togglePasswordBtn = document.querySelector('.toggle-password');
        if (togglePasswordBtn) {
            togglePasswordBtn.addEventListener('click', () => this.togglePasswordVisibility());
        }
        
        // Submissão do formulário
        const loginForm = document.getElementById('login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.fazerLogin(e));
        }
    }
    
    abrirModal() {
        const modal = document.getElementById('login-modal');
        if (modal) {
            modal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
            document.getElementById('email').focus();
        }
    }
    
    fecharModal() {
        const modal = document.getElementById('login-modal');
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
            this.limparFormulario();
        }
    }
    
    mudarTipoLogin(tipo) {
        this.tipoLoginAtual = tipo;
        
        // Atualizar botões
        const typeBtns = document.querySelectorAll('.type-btn');
        typeBtns.forEach(btn => {
            if (btn.dataset.type === tipo) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
        
        // Atualizar placeholder do email
        const emailInput = document.getElementById('email');
        if (tipo === 'estudante') {
            emailInput.placeholder = 'seu.email@ipikk.ao ou ID (EST001)';
        } else {
            emailInput.placeholder = 'seu.email@ipikk.ao ou ID (COORD001)';
        }
        
        this.limparMensagensErro();
    }
    
    togglePasswordVisibility() {
        const senhaInput = document.getElementById('senha');
        const icon = document.querySelector('.toggle-password i');
        
        if (senhaInput.type === 'password') {
            senhaInput.type = 'text';
            icon.classList.remove('fa-eye');
            icon.classList.add('fa-eye-slash');
        } else {
            senhaInput.type = 'password';
            icon.classList.remove('fa-eye-slash');
            icon.classList.add('fa-eye');
        }
    }
    
    async fazerLogin(e) {
        e.preventDefault();
        
        const email = document.getElementById('email').value.trim();
        const senha = document.getElementById('senha').value;
        
        if (!this.validarFormulario(email, senha)) {
            return;
        }
        
        // Mostrar loading
        this.mostrarLoading(true);
        
        // Simular delay de requisição
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        try {
            const usuario = await this.autenticar(email, senha, this.tipoLoginAtual);
            
            if (usuario) {
                // Salvar em localStorage
                sessionStorage.setItem('usuarioLogado', JSON.stringify(usuario));
                sessionStorage.setItem('tipoUsuario', this.tipoLoginAtual);
                
                // Redirecionar
                if (this.tipoLoginAtual === 'estudante') {
                    window.location.href = 'paginas/estudante.html';
                } else {
                    window.location.href = 'paginas/coordenador.html';
                }
            }
        } catch (erro) {
            this.mostrarErroGeral(erro.message);
            this.mostrarLoading(false);
        }
    }
    
    async autenticar(email, senha, tipo) {
        // Simulação de requisição ao servidor
        const arquivo = tipo === 'estudante' ? 'dados/estudantes.json' : 'dados/coordenadores.json';
        
        try {
            const response = await fetch(arquivo);
            const usuarios = await response.json();
            
            const usuario = usuarios.find(u => 
                (u.email === email || u.id === email) && u.senha === senha
            );
            
            if (!usuario) {
                throw new Error('Email/ID ou senha incorretos');
            }
            
            return usuario;
        } catch (erro) {
            if (erro.message === 'Email/ID ou senha incorretos') {
                throw erro;
            }
            throw new Error('Erro ao autenticar. Por favor, tente novamente.');
        }
    }
    
    validarFormulario(email, senha) {
        this.limparMensagensErro();
        let valido = true;
        
        // Validar email
        if (!email) {
            this.mostrarErro('email', 'Email ou ID é obrigatório');
            valido = false;
        }
        
        // Validar senha
        if (!senha) {
            this.mostrarErro('senha', 'Senha é obrigatória');
            valido = false;
        } else if (senha.length < 6) {
            this.mostrarErro('senha', 'Senha deve ter no mínimo 6 caracteres');
            valido = false;
        }
        
        return valido;
    }
    
    mostrarErro(campo, mensagem) {
        const errorElement = document.getElementById(`${campo}-error`);
        if (errorElement) {
            errorElement.textContent = mensagem;
            errorElement.classList.add('show');
        }
    }
    
    mostrarErroGeral(mensagem) {
        const errorElement = document.getElementById('login-error-message');
        if (errorElement) {
            errorElement.textContent = mensagem;
            errorElement.classList.add('show');
        }
    }
    
    limparMensagensErro() {
        document.querySelectorAll('.error-message').forEach(el => {
            el.classList.remove('show');
            el.textContent = '';
        });
        
        const errorElement = document.getElementById('login-error-message');
        if (errorElement) {
            errorElement.classList.remove('show');
            errorElement.textContent = '';
        }
    }
    
    mostrarLoading(show) {
        const loadingElement = document.getElementById('login-loading');
        const formElement = document.querySelector('.login-form');
        
        if (loadingElement) {
            loadingElement.style.display = show ? 'flex' : 'none';
        }
        
        if (formElement) {
            formElement.style.display = show ? 'none' : 'flex';
        }
    }
    
    limparFormulario() {
        const form = document.getElementById('login-form');
        if (form) {
            form.reset();
        }
        this.limparMensagensErro();
        this.mostrarLoading(false);
    }
    
    verificarLoginExistente() {
        const usuario = sessionStorage.getItem('usuarioLogado');
        if (usuario) {
            const tipo = sessionStorage.getItem('tipoUsuario');
            if (tipo === 'estudante') {
                window.location.href = 'paginas/estudante.html';
            } else if (tipo === 'coordenador') {
                window.location.href = 'paginas/coordenador.html';
            }
        }
    }
}

// Inicializar quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    new LoginManager();
});
