class EstudanteManager {
    constructor() {
        this.estudante = null;
        this.filtroNotasAtual = 'todas';
        this.inicializar();
    }
    
    inicializar() {
        this.verificarAutenticacao();
        this.carregarDadosEstudante();
        this.setupEventListeners();
    }
    
    verificarAutenticacao() {
        const usuarioLogado = sessionStorage.getItem('usuarioLogado');
        const tipoUsuario = sessionStorage.getItem('tipoUsuario');
        
        if (!usuarioLogado || tipoUsuario !== 'estudante') {
            window.location.href = '../index.html';
            return;
        }
        
        this.estudante = JSON.parse(usuarioLogado);
    }
    
    carregarDadosEstudante() {
        // Preencher nome - Tentar carregar dados atualizados da API primeiro
        try {
            // Tentar API
            fetch('http://localhost:3001/api/estudantes')
                .then(resp => resp.ok ? resp.json() : null)
                .then(lista => {
                    if (lista && Array.isArray(lista)) {
                        const atualizado = lista.find(a => a.id === this.estudante.id);
                        if (atualizado) {
                            this.estudante = atualizado;
                            localStorage.setItem('estudantes_editados', JSON.stringify(lista));
                        }
                    }
                    // Se falhar da API, usar localStorage
                    const alunosEditados = localStorage.getItem('estudantes_editados');
                    if (alunosEditados && !atualizado) {
                        const lista2 = JSON.parse(alunosEditados);
                        const atualizado2 = lista2.find(a => a.id === this.estudante.id);
                        if (atualizado2) {
                            this.estudante = atualizado2;
                        }
                    }
                    this.preencherPerfil();
                })
                .catch(err => {
                    console.warn('API indisponível, usando localStorage');
                    // Fallback: localStorage
                    const alunosEditados = localStorage.getItem('estudantes_editados');
                    if (alunosEditados) {
                        const lista = JSON.parse(alunosEditados);
                        const atualizado = lista.find(a => a.id === this.estudante.id);
                        if (atualizado) {
                            this.estudante = atualizado;
                        }
                    }
                    this.preencherPerfil();
                });
        } catch (e) {
            console.warn('Erro ao carregar dados:', e);
            this.preencherPerfil();
        }
    }

    preencherPerfil() {
        document.getElementById('user-name').textContent = this.estudante.nome;
        notificationManager.sucesso('Bem-vindo!', `Olá ${this.estudante.nome}`, 2000);
        
        // Preencher perfil
        document.getElementById('profile-nome').textContent = this.estudante.nome;
        document.getElementById('profile-id').textContent = `ID: ${this.estudante.id}`;
        document.getElementById('profile-curso').textContent = this.estudante.curso;
        document.getElementById('profile-turma').textContent = this.estudante.turma;
        document.getElementById('profile-classe').textContent = this.estudante.classe;
        document.getElementById('profile-ano').textContent = `${this.estudante.ano}º ano`;
        document.getElementById('profile-email').textContent = this.estudante.email;
        
        // Preencher disciplinas
        this.preencherDisciplinas();
        
        // Preencher horário
        this.preencherHorario();
        
        // Preencher notas
        this.preencherNotas();
    }
    
    preencherDisciplinas() {
        const container = document.getElementById('disciplinas-grid');
        container.innerHTML = '';
        
        this.estudante.disciplinas.forEach(disciplina => {
            const card = document.createElement('div');
            card.className = 'disciplina-card';
            card.innerHTML = `
                <div class="disciplina-header">
                    <div class="disciplina-nome">${disciplina.nome}</div>
                    <div class="disciplina-icon">
                        <i class="fas fa-book"></i>
                    </div>
                </div>
                <div class="disciplina-info">
                    <div class="disciplina-info-item">
                        <i class="fas fa-user-tie"></i>
                        <span>${disciplina.professor}</span>
                    </div>
                    <div class="disciplina-info-item">
                        <i class="fas fa-clock"></i>
                        <span>${disciplina.horario}</span>
                    </div>
                    <div class="disciplina-info-item">
                        <i class="fas fa-door-open"></i>
                        <span>${disciplina.sala}</span>
                    </div>
                </div>
            `;
            container.appendChild(card);
        });
    }
    
    preencherHorario() {
        const container = document.getElementById('horario-container');
        
        // Organizar disciplinas por dia
        const diasSemana = {};
        const ordem = {
            'segunda': 0,
            'terça': 1,
            'quarta': 2,
            'quinta': 3,
            'sexta': 4,
            'sábado': 5
        };
        
        this.estudante.disciplinas.forEach(disciplina => {
            const dia = disciplina.horario.split(' ')[0];
            if (!diasSemana[dia]) {
                diasSemana[dia] = [];
            }
            diasSemana[dia].push(disciplina);
        });
        
        // Ordenar dias
        const diasOrdenados = Object.keys(diasSemana).sort((a, b) => 
            (ordem[a] || 999) - (ordem[b] || 999)
        );
        
        // Criar tabela
        let html = `
            <div class="notas-table-wrapper">
                <table class="horario-table">
                    <thead>
                        <tr>
                            <th>Dia</th>
                            <th>Horário</th>
                            <th>Disciplina</th>
                            <th>Sala</th>
                        </tr>
                    </thead>
                    <tbody>
        `;
        
        diasOrdenados.forEach(dia => {
            diasSemana[dia].forEach(disciplina => {
                const [horario] = disciplina.horario.split(' ').slice(1);
                html += `
                    <tr>
                        <td><span class="aula-dia">${dia.charAt(0).toUpperCase() + dia.slice(1)}</span></td>
                        <td><span class="aula-horario">${horario}</span></td>
                        <td>${disciplina.nome}</td>
                        <td><span class="aula-sala">${disciplina.sala}</span></td>
                    </tr>
                `;
            });
        });
        
        html += `
                    </tbody>
                </table>
            </div>
        `;
        
        container.innerHTML = html;
    }
    
    preencherNotas() {
        const container = document.getElementById('notas-container');
        const selectDisciplina = document.getElementById('filtro-disciplina');
        
        // Popular dropdown de disciplinas
        selectDisciplina.innerHTML = '<option value="">Todas as Disciplinas</option>';
        this.estudante.notas.forEach(nota => {
            const option = document.createElement('option');
            option.value = nota.disciplina;
            option.textContent = nota.disciplina;
            selectDisciplina.appendChild(option);
        });
        
        // Event listener para filtro
        selectDisciplina.addEventListener('change', () => {
            this.atualizarNotasPorTrimestre();
        });
        
        this.atualizarNotasPorTrimestre();
    }
    
    atualizarNotasPorTrimestre() {
        const container = document.getElementById('notas-container');
        const filtro = document.getElementById('filtro-disciplina').value;
        
        let notasFiltradas = this.estudante.notas;
        if (filtro) {
            notasFiltradas = notasFiltradas.filter(nota => nota.disciplina === filtro);
        }
        
        if (notasFiltradas.length === 0) {
            container.innerHTML = '<p style="padding: 20px; text-align: center; color: #64748b;">Nenhuma disciplina encontrada.</p>';
            return;
        }
        
        let html = '';
        
        notasFiltradas.forEach(nota => {
            const mediaGeral = nota.mediaGeral.toFixed(2);
            const statusGeral = mediaGeral >= 9.5 ? 'aprovado' : 'reprovado';
            
            html += `
                <div class="disciplina-notas-card">
                    <div class="disciplina-notas-header">
                        <h3>${nota.disciplina}</h3>
                        <div class="media-geral">
                            <span class="media-label">Média Geral:</span>
                            <span class="media-value status-${statusGeral}">${mediaGeral}</span>
                        </div>
                    </div>
                    
                    <div class="trimestres-grid">
            `;
            
            // Adicionar cada trimestre (uma prova do professor + avaliações contínuas)
            nota.trimestres.forEach(trimestre => {
                const provaProf = typeof trimestre.provaProfessor !== 'undefined' ? trimestre.provaProfessor : 0;
                const mediaProf = provaProf || 0;
                const mediaAval = trimestre.avaliacoesContinuas && trimestre.avaliacoesContinuas.length ? (trimestre.avaliacoesContinuas.reduce((a,b) => a + b, 0) / trimestre.avaliacoesContinuas.length) : 0;
                // média do trimestre: média simples entre prova trimestral, prova do professor e média das avaliações
                const mediaTrimestreCalc = ((trimestre.notaProva || 0) + mediaProf + mediaAval) / 3;
                const statusTrim = mediaTrimestreCalc >= 9.5 ? 'aprovado' : 'reprovado';

                const avaliacoesList = (trimestre.avaliacoesContinuas || []).map((av, i) => 
                    `<span class="avaliacao-item">Av ${i + 1}: ${av.toFixed(2)}</span>`
                ).join('');

                html += `
                    <div class="trimestre-card">
                        <div class="trimestre-header">
                            <h4>${trimestre.numero}º Trimestre</h4>
                        </div>
                        
                        <div class="trimestre-content">
                            <div class="nota-row">
                                <span class="nota-label">Prova Trimestral:</span>
                                <span class="nota-val nota-prova">${(trimestre.notaProva||0).toFixed(2)}</span>
                            </div>
                            
                            <div class="nota-row">
                                <span class="nota-label">Prova do Professor:</span>
                                <span class="prova-professor-item">${mediaProf.toFixed(2)}</span>
                            </div>
                            
                            <div class="nota-row">
                                <span class="nota-label">Avaliações Contínuas:</span>
                                <div class="avaliacoes-list">
                                    ${avaliacoesList}
                                </div>
                            </div>
                            
                            <div class="nota-row">
                                <span class="nota-label">Média Avaliação:</span>
                                <span class="nota-val nota-media">${mediaAval.toFixed(2)}</span>
                            </div>
                            
                            <div class="nota-row separator">
                                <span class="nota-label">Média do Trimestre:</span>
                                <span class="nota-val nota-trimestre status-${statusTrim}">${mediaTrimestreCalc.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                `;
            });
            
            html += `
                    </div>
                </div>
            `;
        });
        
        container.innerHTML = html;
    }
    
    setupEventListeners() {
        // Menu navegação
        const menuItems = document.querySelectorAll('.menu-item');
        menuItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                this.navegarSecao(item.dataset.section);
            });
        });
        
        // Logout
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.logout());
        }
    }
    
    navegarSecao(secao) {
        // Remover active de todas as seções
        document.querySelectorAll('.section').forEach(sec => {
            sec.classList.remove('active');
        });
        
        // Remover active de todos os menu items
        document.querySelectorAll('.menu-item').forEach(item => {
            item.classList.remove('active');
        });
        
        // Adicionar active à seção e menu item selecionados
        const secaoElement = document.getElementById(secao);
        if (secaoElement) {
            secaoElement.classList.add('active');
        }
        
        const menuItem = document.querySelector(`[data-section="${secao}"]`);
        if (menuItem) {
            menuItem.classList.add('active');
        }
    }
    
    logout() {
        sessionStorage.removeItem('usuarioLogado');
        sessionStorage.removeItem('tipoUsuario');
        notificationManager.info('Saída', 'Você foi desconectado com sucesso', 2000);
        setTimeout(() => {
            window.location.href = '../index.html';
        }, 800);
    }
}

// Inicializar quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    new EstudanteManager();
});
