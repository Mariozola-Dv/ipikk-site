// Script da Página do Coordenador

class CoordenadorManager {
    constructor() {
        this.coordenador = null;
        this.estudantes = [];
        this.eventos = this.carregarEventos();
        this.alunoSelecionadoId = null;
        this.cursosChart = null;
        this.statusChart = null;
        this.noticiaEditandoId = null; 
        this.inicializar();
    }
    
    async inicializar() {
        this.verificarAutenticacao();
        await this.carregarEstudantes();
        this.carregarDados();
        this.setupEventListeners();
        this.renderizarDashboard();
        this.preencherSelectAlunos();
        try {
            this.initNoticiasManager();
        } catch (err) {
            console.error('Erro ao iniciar gerenciador de notícias:', err);
        }
    }
    
    verificarAutenticacao() {
        const usuarioLogado = sessionStorage.getItem('usuarioLogado');
        const tipoUsuario = sessionStorage.getItem('tipoUsuario');
        
        if (!usuarioLogado || tipoUsuario !== 'coordenador') {
            window.location.href = '../index.html';
            return;
        }
        
        this.coordenador = JSON.parse(usuarioLogado);
    }
    
    async carregarEstudantes() {
        try {
            // Tentar carregar da API primeiro
            const resp = await fetch('http://localhost:3001/api/estudantes');
            if (resp.ok) {
                const dados = await resp.json();
                if (Array.isArray(dados) && dados.length > 0) {
                    this.estudantes = dados;
                    localStorage.setItem('estudantes_editados', JSON.stringify(dados));
                    return;
                }
            }
        } catch (err) {
            console.warn('API de estudantes indisponível, tentando localStorage/arquivo');
        }

        try {
            // Fallback: localStorage com dados editados
            const alunosEditados = localStorage.getItem('estudantes_editados');
            if (alunosEditados) {
                this.estudantes = JSON.parse(alunosEditados);
                return;
            }

            // Fallback final: arquivo estático JSON
            const response = await fetch('../dados/estudantes.json');
            this.estudantes = await response.json();
        } catch (erro) {
            console.error('Erro ao carregar estudantes:', erro);
            this.estudantes = [];
        }
    }
    
    // Calcula se uma disciplina está aprovada (média >= 10)
    calcularDisciplinaAprovada(notaDisciplina) {
        const mediaGeral = notaDisciplina.mediaGeral || 0;
        return mediaGeral >= 10.0;
    }
    
    // Calcula média geral do aluno (média de todas as disciplinas)
    calcularMediaGeral(aluno) {
        if (!Array.isArray(aluno.notas) || aluno.notas.length === 0) return 0;
        const somaMedias = aluno.notas.reduce((soma, nota) => soma + (nota.mediaGeral || 0), 0);
        return somaMedias / aluno.notas.length;
    }
    
    // Calcula se um aluno está aprovado: reprovado se >3 disciplinas com média <10 OU média geral <10
    calcularAlunoAprovado(aluno) {
        if (!Array.isArray(aluno.notas)) return true;
        
        const mediaGeral = this.calcularMediaGeral(aluno);
        const disciplinasReprovadas = aluno.notas.filter(nota => !this.calcularDisciplinaAprovada(nota)).length;
        
        // Reprovado se: mais de 3 disciplinas reprovadas OU média geral < 10
        return disciplinasReprovadas <= 3 && mediaGeral >= 10.0;
    }
    
    carregarDados() {
        document.getElementById('user-name').textContent = this.coordenador.nome;
    }
    
    renderizarDashboard() {
        this.atualizarStats();
        this.criarGraficos();
        this.preencherAlunos();
        this.preencherCalendario();
        this.preencherEstatisticas();
    }
    
    atualizarStats() {
        let totalAlunos = this.estudantes.length;
        let aprovados = 0;
        let reprovados = 0;

        this.estudantes.forEach(aluno => {
            const estaAprovado = this.calcularAlunoAprovado(aluno);
            if (estaAprovado) aprovados++; else reprovados++;
        });

        document.getElementById('total-alunos').textContent = totalAlunos;
        document.getElementById('aprovados').textContent = aprovados;
        const reprovadosEl = document.getElementById('reprovados');
        if (reprovadosEl) reprovadosEl.textContent = reprovados;
    }
    
    criarGraficos() {
        // Gráfico de alunos por curso (Pizza)
        const cursos = this.agruparPorCurso();
        
        const cursosCtx = document.getElementById('cursosChart');
        if (this.cursosChart) {
            this.cursosChart.destroy();
        }
        
        const coresAlternadas = [
            '#3b82f6',
            '#1e3a8a',
            '#10b981',
            '#f59e0b',
            '#ef4444',
            '#8b5cf6',
            '#06b6d4',
            '#ec4899'
        ];
        
        this.cursosChart = new Chart(cursosCtx, {
            type: 'doughnut',
            data: {
                labels: Object.keys(cursos),
                datasets: [{
                    data: Object.values(cursos),
                    backgroundColor: Object.keys(cursos).map((_, i) => coresAlternadas[i % coresAlternadas.length]),
                    borderColor: '#ffffff',
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 15,
                            font: {
                                size: 13,
                                weight: '600'
                            }
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const label = context.label || '';
                                const value = context.parsed || 0;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0) || 1;
                                const percentage = ((value / total) * 100).toFixed(1);
                                return label + ': ' + value + ' (' + percentage + '%)';
                            }
                        }
                    }
                }
            }
        });
        
        // Gráfico de status (Pizza) 
        let aprovados = 0, reprovados = 0;

        this.estudantes.forEach(aluno => {
            const estaAprovado = this.calcularAlunoAprovado(aluno);
            if (estaAprovado) aprovados++; else reprovados++;
        });
        
        const statusCtx = document.getElementById('statusChart');
        if (this.statusChart) {
            this.statusChart.destroy();
        }
        
        this.statusChart = new Chart(statusCtx, {
            type: 'doughnut',
            data: {
                labels: ['Aprovados', 'Reprovados'],
                datasets: [{
                    data: [aprovados, reprovados],
                    backgroundColor: [
                        '#10b981',
                        '#ef4444'
                    ],
                    borderColor: '#ffffff',
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 15,
                            font: {
                                size: 13,
                                weight: '600'
                            }
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const labels = ['Aprovados', 'Reprovados'];
                                const label = labels[context.dataIndex] || '';
                                const value = context.parsed || 0;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = ((value / total) * 100).toFixed(1);
                                return label + ': ' + value + ' (' + percentage + '%)';
                            }
                        }
                    }
                }
            }
        });
    }
    
    agruparPorCurso() {
        const cursos = {};
        this.estudantes.forEach(aluno => {
            cursos[aluno.curso] = (cursos[aluno.curso] || 0) + 1;
        });
        return cursos;
    }
    
    preencherAlunos() {
        const container = document.getElementById('alunos-table');

        if (!this.estudantes || this.estudantes.length === 0) {
            container.innerHTML = '<p style="padding: 20px; text-align: center;">Nenhum aluno encontrado.</p>';
            return;
        }

        let html = `
            <div class="alunos-table-wrapper">
                <table class="alunos">
                    <thead>
                        <tr>
                            <th>Nome</th>
                            <th>ID</th>
                            <th>Email</th>
                            <th>Curso</th>
                            <th>Turma</th>
                            <th style="text-align:center">Média Geral</th>
                            <th style="text-align:center">Status</th>
                        </tr>
                    </thead>
                    <tbody>
        `;

        this.estudantes.forEach(aluno => {
            // Calcular média geral das disciplinas (usando campo mediaGeral)
            const mediaGeral = this.calcularMediaGeral(aluno);

            const estaAprovado = this.calcularAlunoAprovado(aluno);
            const statusClass = estaAprovado ? 'aprovado' : 'reprovado';
            const status = estaAprovado ? 'Aprovado' : 'Reprovado';

            html += `
                <tr>
                    <td><span class="aluno-nome">${aluno.nome}</span></td>
                    <td><span class="aluno-id">${aluno.id}</span></td>
                    <td>${aluno.email || ''}</td>
                    <td>${aluno.curso || ''}</td>
                    <td>${aluno.turma || ''}</td>
                    <td style="text-align:center; font-weight:600; color: var(--secondary-blue);">${mediaGeral.toFixed(2)}</td>
                    <td style="text-align:center;"><span class="status-badge ${statusClass}">${status}</span></td>
                </tr>
            `;
        });

        html += `
                    </tbody>
                </table>
            </div>
        `;

        container.innerHTML = html;
    }
    
    preencherSelectAlunos() {
        const select = document.getElementById('aluno-select');
        select.innerHTML = '<option value="">-- Escolha um aluno --</option>';
        
        this.estudantes.forEach(aluno => {
            const option = document.createElement('option');
            option.value = aluno.id;
            option.textContent = `${aluno.nome} (${aluno.id})`;
            select.appendChild(option);
        });
    }
    
    preencherCalendario() {
        const container = document.getElementById('calendario-container');
        
        if (this.eventos.length === 0) {
            container.innerHTML = '<p style="padding: 20px; text-align: center; color: #64748b;">Nenhum evento agendado.</p>';
            return;
        }
        
        let html = '<div class="calendario-eventos">';
        
        this.eventos.forEach(evento => {
            const data = new Date(evento.data);
            const dia = data.getDate();
            const mes = data.toLocaleDateString('pt-BR', { month: 'short' });
            
            html += `
                <div class="evento-item">
                    <div class="evento-date">
                        <div class="evento-dia">${dia}</div>
                        <div class="evento-mes">${mes}</div>
                    </div>
                    <div class="evento-content">
                        <h4>${evento.nome}</h4>
                        <p>${evento.descricao || ''}</p>
                        <span class="evento-tipo">${evento.tipo}</span>
                    </div>
                </div>
            `;
        });
        
        html += '</div>';
        container.innerHTML = html;
    }
    
    preencherEstatisticas() {
        // Alunos por curso
        const cursos = this.agruparPorCurso();
        let htmlCursos = '<div class="stats-grid-items">';
        
        Object.entries(cursos).forEach(([curso, total]) => {
            const percentual = Math.round((total / this.estudantes.length) * 100);
            htmlCursos += `
                <div class="stat-item">
                    <span class="stat-item-name">${curso}</span>
                    <span class="stat-item-value">${total}</span>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${percentual}%"></div>
                </div>
            `;
        });
        
        htmlCursos += '</div>';
        document.getElementById('stats-cursos').innerHTML = htmlCursos;
        
        // Desempenho
        let aprovados = 0, reprovados = 0;
        this.estudantes.forEach(aluno => {
            const estaAprovado = this.calcularAlunoAprovado(aluno);
            if (estaAprovado) aprovados++; else reprovados++;
        });

        const totalDesempenho = aprovados + reprovados || 1;
        let htmlDesempenho = '<div class="stats-grid-items">';

        htmlDesempenho += `
            <div class="stat-item">
                <span class="stat-item-name">✓ Aprovados</span>
                <span class="stat-item-value">${aprovados}</span>
            </div>
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${(aprovados/totalDesempenho)*100}%; background: #10b981;"></div>
            </div>
            <div class="stat-item">
                <span class="stat-item-name">✗ Reprovados</span>
                <span class="stat-item-value">${reprovados}</span>
            </div>
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${(reprovados/totalDesempenho)*100}%; background: #ef4444;"></div>
            </div>
        `;

        htmlDesempenho += '</div>';
        document.getElementById('stats-desempenho').innerHTML = htmlDesempenho;
        
        // Reprovados (agora mostramos lista/contagem de alunos reprovados)
        let alunosReprovados = this.estudantes.filter(aluno => 
            !this.calcularAlunoAprovado(aluno)
        );

        let htmlRecuperacao = `
            <div class="stats-grid-items">
                <div class="stat-item">
                    <span class="stat-item-name">Total Reprovados</span>
                    <span class="stat-item-value">${alunosReprovados.length}</span>
                </div>
            </div>
        `;
        // Adiciona também uma lista curta com nomes (se houver)
        if (alunosReprovados.length > 0) {
            htmlRecuperacao += '<div style="margin-top:12px;">';
            htmlRecuperacao += '<strong>Alguns reprovados:</strong><ul style="margin-top:8px;padding-left:18px;">';
            alunosReprovados.slice(0,6).forEach(a => {
                htmlRecuperacao += `<li style="color: var(--secondary-blue);">${a.nome} (${a.id})</li>`;
            });
            htmlRecuperacao += '</ul></div>';
        }

        document.getElementById('stats-recuperacao').innerHTML = htmlRecuperacao;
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
        
        // Filtro de alunos
        document.getElementById('filtro-curso')?.addEventListener('change', () => this.filtrarAlunos());
        document.getElementById('busca-aluno')?.addEventListener('input', () => this.filtrarAlunos());
        
        // Seleção de aluno para editar notas
        document.getElementById('aluno-select')?.addEventListener('change', (e) => {
            this.carregarNotasParaEdicao(e.target.value);
        });
        
        // Novo evento
        document.getElementById('btn-novo-evento')?.addEventListener('click', () => {
            document.getElementById('evento-modal').style.display = 'flex';
        });
        
        // Envio do formulário de evento
        document.getElementById('evento-form')?.addEventListener('submit', (e) => {
            this.adicionarEvento(e);
        });

        // formulário do gerenciador de notícias - SOMENTE UMA VEZ
        const formNoticia = document.getElementById('form-noticia-manager');
        if (formNoticia && !formNoticia.hasAttribute('data-listener-added')) {
            formNoticia.setAttribute('data-listener-added', 'true');
            formNoticia.addEventListener('submit', (e) => this.adicionarNoticiaFromManager(e));
        }

        // Inicializar editor do gerenciador e alternador de tipo (simples/complexa)
        this._initMgrEditor();
        const subtypeEl = document.getElementById('mgr-subtype');
        if (subtypeEl) {
            subtypeEl.addEventListener('change', (e) => this._toggleMgrEditor(e.target.value));
            // set initial state
            this._toggleMgrEditor(subtypeEl.value);
        }

        // Atalho: abrir seção de notícias
        document.getElementById('btn-gerenciar-noticias')?.addEventListener('click', () => {
            this.navegarSecao('noticias-manager');
        });
    }

    _initMgrEditor() {
        const container = document.getElementById('mgr-editor-container');
        const editor = document.getElementById('mgr-editor');
        if (!container || !editor) return;

        const imageInput = document.getElementById('mgr-editor-image-input');

        container.querySelectorAll('[data-cmd]').forEach(btn => {
            btn.addEventListener('click', () => {
                const cmd = btn.getAttribute('data-cmd');
                const needsPrompt = btn.getAttribute('data-prompt') === 'true';

                if (cmd === 'insertImage') {
                    // trigger hidden file input
                    if (imageInput) imageInput.click();
                    return;
                }

                if (needsPrompt && cmd === 'createLink') {
                    const url = prompt('Informe a URL do link:');
                    if (url) document.execCommand('createLink', false, url);
                    return;
                }

                document.execCommand(cmd, false, null);
                editor.focus();
            });
        });

        // Colar como texto simples para evitar markup indesejado (preserva imagens if html contains img)
        editor.addEventListener('paste', (e) => {
            // Allow images from clipboard (modern browsers may provide HTML with <img>)
            const clipboard = (e.clipboardData || window.clipboardData);
            if (!clipboard) return;

            const items = clipboard.items || [];
            for (let i = 0; i < items.length; i++) {
                const item = items[i];
                if (item.kind === 'file') {
                    const file = item.getAsFile();
                    if (file && file.type.indexOf('image') !== -1) {
                        e.preventDefault();
                        const reader = new FileReader();
                        reader.onload = (ev) => {
                            document.execCommand('insertHTML', false, `<img src="${ev.target.result}" alt="imagem" />`);
                        };
                        reader.readAsDataURL(file);
                        return;
                    }
                }
            }

            // fallback: paste plain text
            e.preventDefault();
            const text = clipboard.getData('text/plain');
            document.execCommand('insertText', false, text);
        });

        // Drag & drop images into editor
        editor.addEventListener('dragover', (ev) => {
            ev.preventDefault();
        });
        editor.addEventListener('drop', (ev) => {
            ev.preventDefault();
            const files = (ev.dataTransfer && ev.dataTransfer.files) || [];
            if (!files || files.length === 0) return;
            for (let i = 0; i < files.length; i++) {
                const f = files[i];
                if (f.type && f.type.indexOf('image') !== -1) {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                        document.execCommand('insertHTML', false, `<img src="${event.target.result}" alt="imagem" />`);
                    };
                    reader.readAsDataURL(f);
                }
            }
        });

        // Handle image input selection
        if (imageInput) {
            imageInput.addEventListener('change', (ev) => {
                const file = ev.target.files && ev.target.files[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = (event) => {
                    document.execCommand('insertHTML', false, `<img src="${event.target.result}" alt="imagem" />`);
                };
                reader.readAsDataURL(file);
                // reset input
                imageInput.value = '';
            });
        }
    }

    _toggleMgrEditor(subtype) {
        const container = document.getElementById('mgr-editor-container');
        const textarea = document.getElementById('mgr-descricao');
        const editor = document.getElementById('mgr-editor');
        if (!textarea) return;
        // Sempre utilizar o editor WYSIWYG para ambos os formatos; sincronizar textarea como fallback
        if (container) container.style.display = 'block';
        if (editor && textarea && !editor.innerHTML.trim()) {
            editor.innerHTML = textarea.value.replace(/\n/g, '<br>');
        }
        // opcional: para formato simples, poderíamos ocultar botões avançados — manter todos por enquanto
        // sincronizar textarea com conteúdo do editor para compatibilidade
        textarea.style.display = 'none';
    }
    
    navegarSecao(secao) {
        document.querySelectorAll('.section').forEach(sec => {
            sec.classList.remove('active');
        });
        
        document.querySelectorAll('.menu-item').forEach(item => {
            item.classList.remove('active');
        });
        
        const secaoElement = document.getElementById(secao);
        if (secaoElement) {
            secaoElement.classList.add('active');
        }
        
        const menuItem = document.querySelector(`[data-section="${secao}"]`);
        if (menuItem) {
            menuItem.classList.add('active');
        }
    }
    
    filtrarAlunos() {
        const curso = document.getElementById('filtro-curso').value;
        const busca = document.getElementById('busca-aluno').value.toLowerCase();
        
        let alunosFiltrados = this.estudantes.filter(aluno => {
            const cursoBateu = !curso || aluno.curso === curso;
            const buscaBateu = !busca || 
                aluno.nome.toLowerCase().includes(busca) ||
                aluno.id.toLowerCase().includes(busca) ||
                aluno.email.toLowerCase().includes(busca);
            
            return cursoBateu && buscaBateu;
        });
        
        // Renderizar apenas os filtrados
        const container = document.getElementById('alunos-table');
        
        if (alunosFiltrados.length === 0) {
            container.innerHTML = '<p style="padding: 20px; text-align: center;">Nenhum aluno encontrado com os filtros selecionados.</p>';
            return;
        }
        
        let html = `
            <div class="notas-table-wrapper">
                <table class="alunos">
                    <thead>
                        <tr>
                            <th>Nome</th>
                            <th>ID</th>
                            <th>Email</th>
                            <th>Curso</th>
                            <th>Turma</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
        `;
        
        alunosFiltrados.forEach(aluno => {
            const estaAprovado = this.calcularAlunoAprovado(aluno);
            const status = estaAprovado ? 'Aprovado' : 'Reprovado';
            const statusClass = estaAprovado ? 'aprovado' : 'reprovado';
            
            html += `
                <tr>
                    <td><span class="aluno-nome">${aluno.nome}</span></td>
                    <td><span class="aluno-id">${aluno.id}</span></td>
                    <td>${aluno.email}</td>
                    <td>${aluno.curso}</td>
                    <td>${aluno.turma}</td>
                    <td><span class="status-badge ${statusClass}">${status}</span></td>
                </tr>
            `;
        });
        
        html += `
                    </tbody>
                </table>
            </div>
        `;
        
        container.innerHTML = html;
    }
    
    carregarNotasParaEdicao(alunoId) {
        const container = document.getElementById('notas-editor-container');
        
        if (!alunoId) {
            container.innerHTML = '';
            return;
        }
        
        const aluno = this.estudantes.find(a => a.id === alunoId);
        if (!aluno) return;
        
        this.alunoSelecionadoId = alunoId;
        
        let html = `
            <div class="notas-editor-container">
                <div style="margin-bottom: 20px;">
                    <h3 style="color: var(--secondary-blue); font-size: 18px; font-weight: 700;">
                        <i class="fas fa-file-excel"></i> Notas de ${aluno.nome} (${aluno.id})
                    </h3>
                </div>
        `;
        
        aluno.notas.forEach((notaDisciplina, disciplinaIdx) => {
            html += `
                <div class="disciplina-editor">
                    <div class="disciplina-editor-header">${notaDisciplina.disciplina}</div>
                    <div class="trimestres-editor-grid">
            `;
            
            notaDisciplina.trimestres.forEach((trimestre, trimIdx) => {
                html += `
                    <div class="trimestre-editor" data-disciplina="${disciplinaIdx}" data-trimestre="${trimIdx}">
                        <div class="trimestre-editor-header">
                            <h5>${trimestre.numero}º Trimestre</h5>
                        </div>
                        
                        <div class="editor-input-row">
                            <label class="editor-input-label">Prova Trimestral</label>
                            <input type="number" min="0" max="20" step="0.5" 
                                   value="${trimestre.notaProva}" 
                                   class="editor-input nota-prova"
                                   data-aluno="${alunoId}" 
                                   data-disciplina="${disciplinaIdx}" 
                                   data-trimestre="${trimIdx}"
                                   data-tipo="notaProva">
                        </div>
                        
                        <div class="editor-input-row">
                            <label class="editor-input-label">Avaliações Contínuas</label>
                            <div class="avaliacoes-inputs">
            `;
                
                // garantir campo de avaliações contínuas exista
                trimestre.avaliacoesContinuas = trimestre.avaliacoesContinuas || [];

                trimestre.avaliacoesContinuas.forEach((avaliacao, avIdx) => {
                    html += `
                        <div class="avaliacao-input-wrapper">
                            <label>Av ${avIdx + 1}</label>
                            <input type="number" min="0" max="20" step="0.5" 
                                   value="${avaliacao}" 
                                   class="editor-input avaliacao"
                                   data-aluno="${alunoId}" 
                                   data-disciplina="${disciplinaIdx}" 
                                   data-trimestre="${trimIdx}"
                                   data-tipo="avaliacao"
                                   data-avaliacao="${avIdx}">
                        </div>
                    `;
                });
                html += `
                            </div>
                        </div>
                        <div style="padding: 12px 0 0 0;">
                            <button type="button" class="btn-add-av" data-disciplina="${disciplinaIdx}" data-trimestre="${trimIdx}">Adicionar Avaliação</button>
                        </div>
                        
                        <div class="editor-input-row">
                            <label class="editor-input-label">Prova do Professor</label>
                            <input type="number" min="0" max="20" step="0.5"
                                   value="${typeof trimestre.provaProfessor !== 'undefined' ? trimestre.provaProfessor : 0}"
                                   class="editor-input prova-professor"
                                   data-aluno="${alunoId}"
                                   data-disciplina="${disciplinaIdx}"
                                   data-trimestre="${trimIdx}"
                                   data-tipo="provaProfessor">
                        </div>

                        <div class="editor-input-row">
                            <label class="editor-input-label">Média Professores</label>
                            <div class="media-display">${( (trimestre.provaProfessor||0) ).toFixed(2)}</div>
                        </div>

                        <div class="editor-input-row">
                            <label class="editor-input-label">Média Avaliação</label>
                            <div class="media-display">${trimestre.mediaAvaliacao.toFixed(2)}</div>
                        </div>

                        <div class="editor-input-row">
                            <label class="editor-input-label">Média do Trimestre</label>
                            <div class="media-display">${trimestre.mediaTrimestre.toFixed(2)}</div>
                        </div>
                    </div>
                `;
            });
            
            html += `
                    </div>
                </div>
            `;
        });
        
        html += `
                <button class="btn-salvar-aluno" onclick="coordenadorManager.salvarNotasPorTrimestre('${alunoId}')">
                    <i class="fas fa-save"></i> Salvar Alterações
                </button>
            </div>
        `;
        
        container.innerHTML = html;
        
        // Adicionar event listeners aos inputs
        const inputs = container.querySelectorAll('.editor-input');
        inputs.forEach(input => {
            input.addEventListener('change', () => this.atualizarMediasTrimestre(alunoId));
        });
        
        // Botões para adicionar avaliações
        const addBtns = container.querySelectorAll('.btn-add-av');
        addBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const disc = btn.dataset.disciplina;
                const tri = btn.dataset.trimestre;
                const wrapper = container.querySelector(`.trimestre-editor[data-disciplina]`) || null;
                // localizar o container de avaliações correspondente
                const target = container.querySelector(`div.trimestre-editor[data-disciplina="${disc}"][data-trimestre="${tri}"] .avaliacoes-inputs`);
                if (!target) {
                    // procurar via query iterativa
                    const trs = container.querySelectorAll('.trimestre-editor');
                    trs.forEach(t => {
                        if (t.dataset.disciplina == disc && t.dataset.trimestre == tri) {
                            const avs = t.querySelector('.avaliacoes-inputs');
                            if (avs) {
                                const idx = avs.querySelectorAll('input').length;
                                const html = `\n                                    <div class="avaliacao-input-wrapper">\n                                        <label>Av ${idx+1}</label>\n                                        <input type="number" min="0" max="20" step="0.5" value="0" class="editor-input avaliacao" data-aluno="${alunoId}" data-disciplina="${disc}" data-trimestre="${tri}" data-tipo="avaliacao" data-avaliacao="${idx}">\n                                    </div>`;
                                avs.insertAdjacentHTML('beforeend', html);
                                const newInput = avs.querySelectorAll('input')[avs.querySelectorAll('input').length-1];
                                newInput.addEventListener('change', () => this.atualizarMediasTrimestre(alunoId));
                            }
                        }
                    });
                } else {
                    const idx = target.querySelectorAll('input').length;
                    const html = `\n                        <div class="avaliacao-input-wrapper">\n                            <label>Av ${idx+1}</label>\n                            <input type="number" min="0" max="20" step="0.5" value="0" class="editor-input avaliacao" data-aluno="${alunoId}" data-disciplina="${disc}" data-trimestre="${tri}" data-tipo="avaliacao" data-avaliacao="${idx}">\n                        </div>`;
                    target.insertAdjacentHTML('beforeend', html);
                    const newInput = target.querySelectorAll('input')[target.querySelectorAll('input').length-1];
                    newInput.addEventListener('change', () => this.atualizarMediasTrimestre(alunoId));
                }
            });
        });
    }
    
    atualizarMediasTrimestre(alunoId) {
        const aluno = this.estudantes.find(a => a.id === alunoId);
        if (!aluno) return;
        
        const container = document.getElementById('notas-editor-container');
        const inputs = container.querySelectorAll('.editor-input');
        
        aluno.notas.forEach((notaDisciplina, disciplinaIdx) => {
            notaDisciplina.trimestres.forEach((trimestre, trimIdx) => {
                // Obter nota da prova
                const inputProva = container.querySelector(
                    `input[data-disciplina="${disciplinaIdx}"][data-trimestre="${trimIdx}"][data-tipo="notaProva"]`
                );
                const notaProva = parseFloat(inputProva?.value) || 0;
                
                // Obter prova do professor (única)
                const inputProf = container.querySelector(
                    `input[data-disciplina="${disciplinaIdx}"][data-trimestre="${trimIdx}"][data-tipo="provaProfessor"]`
                );
                const mediaProf = parseFloat(inputProf?.value) || 0;
                
                // Obter avaliações contínuas
                const inputsAval = container.querySelectorAll(
                    `input[data-disciplina="${disciplinaIdx}"][data-trimestre="${trimIdx}"][data-tipo="avaliacao"]`
                );
                
                let somaAval = 0;
                inputsAval.forEach(input => {
                    somaAval += parseFloat(input.value) || 0;
                });
                const mediaAval = inputsAval.length > 0 ? somaAval / inputsAval.length : 0;
                
                // Calcular média do trimestre (média entre prova trimestral, média professores e média avaliações)
                const mediaTrimestre = ((notaProva || 0) + mediaProf + mediaAval) / 3;
                
                // Atualizar exibição
                const rowAvaliacao = inputProva?.closest('.trimestre-editor');
                if (rowAvaliacao) {
                    const displays = rowAvaliacao.querySelectorAll('.media-display');
                    if (displays[0]) displays[0].textContent = mediaProf.toFixed(2);
                    if (displays[1]) displays[1].textContent = mediaAval.toFixed(2);
                    if (displays[2]) displays[2].textContent = mediaTrimestre.toFixed(2);
                }
            });
        });
    }
    
    salvarNotasPorTrimestre(alunoId) {
        const aluno = this.estudantes.find(a => a.id === alunoId);
        if (!aluno) return;
        
        const container = document.getElementById('notas-editor-container');
        let notasAlteradas = false;
        
        aluno.notas.forEach((notaDisciplina, disciplinaIdx) => {
            notaDisciplina.trimestres.forEach((trimestre, trimIdx) => {
                // Atualizar prova trimestral
                const inputProva = container.querySelector(
                    `input[data-disciplina="${disciplinaIdx}"][data-trimestre="${trimIdx}"][data-tipo="notaProva"]`
                );
                if (inputProva) {
                    const novaNotaProva = parseFloat(inputProva.value) || 0;
                    if (trimestre.notaProva !== novaNotaProva) {
                        trimestre.notaProva = novaNotaProva;
                        notasAlteradas = true;
                    }
                }
                
                // Atualizar avaliações contínuas
                const inputsAval = container.querySelectorAll(
                    `input[data-disciplina="${disciplinaIdx}"][data-trimestre="${trimIdx}"][data-tipo="avaliacao"]`
                );
                const novaAvals = Array.from(inputsAval).map(i => parseFloat(i.value) || 0);
                if (JSON.stringify(trimestre.avaliacoesContinuas) !== JSON.stringify(novaAvals)) {
                    trimestre.avaliacoesContinuas = novaAvals;
                    notasAlteradas = true;
                }

                // Atualizar prova do professor (única)
                const inputProf = container.querySelector(
                    `input[data-disciplina="${disciplinaIdx}"][data-trimestre="${trimIdx}"][data-tipo="provaProfessor"]`
                );
                if (inputProf) {
                    const novaPP = parseFloat(inputProf.value) || 0;
                    if (trimestre.provaProfessor !== novaPP) {
                        trimestre.provaProfessor = novaPP;
                        notasAlteradas = true;
                    }
                }
                
                // Recalcular médias do trimestre
                const somaAval = trimestre.avaliacoesContinuas.reduce((a, b) => a + b, 0);
                trimestre.mediaAvaliacao = (trimestre.avaliacoesContinuas.length > 0) ? (somaAval / trimestre.avaliacoesContinuas.length) : 0;
                trimestre.mediaAvaliacao = Number(trimestre.mediaAvaliacao.toFixed(2));
                const mediaProf = parseFloat(trimestre.provaProfessor) || 0;
                // Média trimestre: (nota prova trimestral + prova prof + média avaliações) / 3
                trimestre.mediaTrimestre = ((trimestre.notaProva || 0) + mediaProf + trimestre.mediaAvaliacao) / 3;
                trimestre.mediaTrimestre = Number(trimestre.mediaTrimestre.toFixed(2));
            });
            
            // Recalcular média geral da disciplina (média dos 3 trimestres)
            if (notaDisciplina.trimestres.length > 0) {
                const somaMediasTrim = notaDisciplina.trimestres.reduce((a, b) => a + b.mediaTrimestre, 0);
                notaDisciplina.mediaGeral = Number((somaMediasTrim / notaDisciplina.trimestres.length).toFixed(2));
            }
        });
        
        if (!notasAlteradas) {
            notificationManager.aviso('Sem Alterações', 'Nenhuma nota foi modificada', 2000);
            return;
        }
        
        // Salvar no localStorage
        const alunosJSON = JSON.stringify(this.estudantes, null, 2);
        localStorage.setItem('estudantes_editados', alunosJSON);

        // Gerar download automático do JSON atualizado para que o administrador substitua o arquivo
        try {
            const blob = new Blob([alunosJSON], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'estudantes_updated.json';
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
        } catch (err) {
            console.warn('Não foi possível iniciar download automático:', err);
        }

        notificationManager.sucesso(
            'Notas Salvas',
            `Notas de ${aluno.nome} foram atualizadas com sucesso!`,
            3000
        );

        // Tentar salvar no servidor via API (PUT ou POST)
        try {
            const resp =  fetch('http://localhost:3001/api/estudantes', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: alunosJSON
            });

            if (resp.ok) {
                notificationManager.info('Sincronizado', 'Notas sincronizadas com o servidor (dados/estudantes.json)', 1500);
            } else {
                console.warn('Resposta não ok do servidor');
            }
        } catch (err) {
            console.warn('Não foi possível sincronizar com o servidor:', err);
        }
        
        this.carregarNotasParaEdicao(alunoId);
        this.preencherAlunos();
        this.atualizarStats();
        this.criarGraficos();
    }
    
    adicionarEvento(e) {
        e.preventDefault();
        
        const evento = {
            id: Date.now(),
            nome: document.getElementById('evento-nome').value,
            data: document.getElementById('evento-data').value,
            descricao: document.getElementById('evento-descricao').value,
            tipo: document.getElementById('evento-tipo').value
        };
        
        this.eventos.push(evento);
        this.salvarEventos();
        
        document.getElementById('evento-modal').style.display = 'none';
        document.getElementById('evento-form').reset();
        
        this.preencherCalendario();
        notificationManager.sucesso(
            'Evento Criado',
            `Evento "${evento.nome}" foi adicionado ao calendário`,
            3000
        );
    }
    
    carregarEventos() {
        const eventos = localStorage.getItem('eventos_calendario');
        return eventos ? JSON.parse(eventos) : [
            {
                id: 1,
                nome: 'Início do Semestre',
                data: '2025-02-10',
                descricao: 'Início das aulas do semestre letivo',
                tipo: 'aula'
            },
            {
                id: 2,
                nome: 'Avaliação Contínua',
                data: '2025-03-15',
                descricao: 'Primeira série de avaliações',
                tipo: 'avaliacao'
            },
            {
                id: 3,
                nome: 'Recesso',
                data: '2025-06-20',
                descricao: 'Recesso estudantil',
                tipo: 'feriado'
            },
            {
                id: 4,
                nome: 'Fim do Semestre',
                data: '2025-08-30',
                descricao: 'Término das aulas',
                tipo: 'evento'
            }
        ];
    }
    
    salvarEventos() {
        localStorage.setItem('eventos_calendario', JSON.stringify(this.eventos));
    }

    // --- Gerenciador de Notícias ---
    initNoticiasManager() {
        try {
            this.renderizarNoticiasManager();
        } catch (err) {
            console.error('Erro ao iniciar gerenciador de notícias:', err);
        }
    }

    async renderizarNoticiasManager() {
        try {
            const container = document.getElementById('mgr-list');
            if (!container) return;
            
            const noticias = await this.carregarNoticiasSite();
            if (!Array.isArray(noticias) || noticias.length === 0) {
                container.innerHTML = '<p style="color:#999;padding:20px;text-align:center;"><i class="fas fa-inbox"></i> Nenhuma notícia publicada.</p>';
                return;
            }

            let html = '';
            noticias.forEach(n => {
                html += `
                <div class="mgr-noticia-item">
                    <div class="mgr-img-wrapper">
                        ${n.img ? `<img src="${n.img}" alt="${this._escapeHtml(n.title)}"/>` : '<div class="mgr-img-placeholder"><i class="fas fa-image"></i></div>'}
                    </div>
                    <div class="mgr-content">
                        <h4 class="mgr-title">${this._escapeHtml(n.title || '')}</h4>
                        <div class="mgr-meta">
                            <span class="mgr-date"><i class="fas fa-calendar-alt"></i> ${this._escapeHtml(n.date || '')}</span>
                            <span class="mgr-type ${this._escapeHtml(n.subtype || 'simples')}">${this._escapeHtml(n.subtype || 'simples')}</span>
                        </div>
                    </div>
                    <div class="mgr-actions">
                        <button class="mgr-btn-edit" data-id="${this._escapeHtml(String(n.id))}" title="Editar publicação">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="mgr-btn-remove" data-id="${this._escapeHtml(String(n.id))}" title="Remover publicação">
                            <i class="fas fa-trash-alt"></i>
                        </button>
                    </div>
                </div>
                `;
            });
            container.innerHTML = html;
            
            // Adicionar listeners de edição
            container.querySelectorAll('.mgr-btn-edit').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const id = btn.dataset.id;
                    this.editarNoticia(id);
                });
            });

            // Adicionar listeners de remoção
            container.querySelectorAll('.mgr-btn-remove').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const id = btn.dataset.id;
                    this.removerNoticia(id);
                });
            });
        } catch (err) {
            console.error('Erro ao renderizar lista de notícias:', err);
        }
    }

    async carregarNoticiasSite() {
        try {
            // Tentar carregar da API
            const resp = await fetch('http://localhost:3001/api/noticias');
            if (resp.ok) {
                const noticias = await resp.json();
                // Sincronizar com localStorage para fallback
                localStorage.setItem('noticias_site', JSON.stringify(noticias));
                return noticias;
            }
        } catch (err) {
            console.warn('API indisponível, usando localStorage');
        }
        
        // Fallback: localStorage
        try {
            const raw = localStorage.getItem('noticias_site');
            return raw ? JSON.parse(raw) : [];
        } catch (err) {
            console.warn('Erro ao carregar notícias:', err);
            localStorage.removeItem('noticias_site');
            return [];
        }
    }

    salvarNoticiasSite(noticias) {
        try {
            localStorage.setItem('noticias_site', JSON.stringify(noticias));
        } catch (err) {
            console.error('Erro ao salvar notícias:', err);
        }
    }

    async adicionarNoticiaFromManager(e) {
        e.preventDefault();

        const form = document.getElementById('form-noticia-manager');
        if (form && form.getAttribute('data-processing') === 'true') return; // proteção contra envios simultâneos

        const tipo = document.getElementById('mgr-tipo')?.value || 'noticia';
        const subtype = document.getElementById('mgr-subtype')?.value || 'simples';
        const titulo = (document.getElementById('mgr-titulo')?.value || '').trim();
        const autor = (document.getElementById('mgr-autor')?.value || '').trim();
        const fileInput = document.getElementById('mgr-imagem');

        // Capturar conteúdo do editor contenteditable
        const editor = document.getElementById('mgr-editor');
        let descricao = '';
        if (editor) {
            descricao = editor.innerHTML.trim();
        } else {
            descricao = (document.getElementById('mgr-descricao')?.value || '').trim();
        }

        if (!titulo) {
            notificationManager.aviso('Título obrigatório', 'Preencha o título da publicação', 2000);
            return;
        }

        if (!descricao) {
            notificationManager.aviso('Conteúdo obrigatório', 'Escreva algo no editor antes de publicar', 2000);
            return;
        }

        if (form) {
            form.setAttribute('data-processing', 'true');
            const submitBtn = form.querySelector('button[type="submit"]');
            if (submitBtn) submitBtn.disabled = true;
        }

        // Fazer upload da imagem primeiro (se houver)
        let caminhoImagem = '';
        if (fileInput?.files?.[0]) {
            notificationManager.info('Enviando', 'Fazendo upload da imagem...', 1500);
            try {
                caminhoImagem = await uploadImagemNoticia(fileInput.files[0]);
            } catch (err) {
                console.warn('Erro ao fazer upload:', err);
                caminhoImagem = '';
            }
        }

        const salvarNoticia = async () => {
            const dataAtual = new Date().toLocaleDateString('pt-BR');
            const novaNoticia = {
                id: String(Date.now()),
                type: tipo,
                subtype: subtype,
                title: titulo,
                date: dataAtual,
                img: caminhoImagem,
                p1: descricao,
                author: autor
            };

            try {
                // Tentar salvar na API
                const resp = await fetch('http://localhost:3001/api/noticias', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(novaNoticia)
                });

                if (resp.status === 201) {
                    await this.carregarNoticiasSite();
                    await this.renderizarNoticiasManager();
                    if (form) {
                        form.removeAttribute('data-processing');
                        form.querySelector('button[type="submit"]')?.removeAttribute('disabled');
                        form.reset();
                    }
                    if (editor) editor.innerHTML = '';
                    notificationManager.sucesso('Publicação adicionada', 'Notícia publicada com sucesso!', 2000);
                } else if (resp.status === 409) {
                    notificationManager.aviso('Duplicado', 'Essa publicação já existe', 2000);
                    if (form) {
                        form.removeAttribute('data-processing');
                        form.querySelector('button[type="submit"]')?.removeAttribute('disabled');
                    }
                } else {
                    throw new Error('Erro ao publicar');
                }
            } catch (err) {
                console.warn('API indisponível, salvando localmente:', err);
                // Fallback: salvar localmente
                const noticias = await this.carregarNoticiasSite();
                const existe = noticias.some(n =>
                    (n.title || '').trim().toLowerCase() === titulo.toLowerCase() &&
                    n.date === dataAtual &&
                    n.type === tipo
                );

                if (existe) {
                    notificationManager.aviso('Duplicado', 'Essa publicação já existe', 2000);
                } else {
                    noticias.unshift(novaNoticia);
                    localStorage.setItem('noticias_site', JSON.stringify(noticias));
                    await this.renderizarNoticiasManager();
                    notificationManager.sucesso('Publicação adicionada', 'Notícia salva localmente (sincronizar com servidor depois)', 2000);
                }
                if (form) {
                    form.removeAttribute('data-processing');
                    form.querySelector('button[type="submit"]')?.removeAttribute('disabled');
                    form.reset();
                }
                if (editor) editor.innerHTML = '';
            }
        };

        await salvarNoticia();
    }

    async removerNoticia(id) {
        try {
            const resp = await fetch(`http://localhost:3001/api/noticias/${id}`, {
                method: 'DELETE'
            });

            if (resp.ok) {
                await this.carregarNoticiasSite();
                await this.renderizarNoticiasManager();
                notificationManager.info('Removido', 'Publicação deletada com sucesso', 1500);
            } else {
                throw new Error('Erro ao deletar');
            }
        } catch (err) {
            console.warn('API indisponível, removendo localmente:', err);
            const noticias = (await this.carregarNoticiasSite()).filter(n => String(n.id) !== String(id));
            localStorage.setItem('noticias_site', JSON.stringify(noticias));
            await this.renderizarNoticiasManager();
            notificationManager.info('Removido', 'Publicação deletada localmente', 1500);
        }
    }

    _escapeHtml(str) {
        if (!str || str === undefined || str === null) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

        editarNoticia(id) {
            const noticias = localStorage.getItem('noticias_site') ? JSON.parse(localStorage.getItem('noticias_site')) : [];
            const noticia = noticias.find(n => String(n.id) === String(id));

            if (!noticia) {
                notificationManager.aviso('Erro', 'Notícia não encontrada', 2000);
                return;
            }

            // Preencher formulário com dados da notícia
            document.getElementById('mgr-titulo').value = noticia.title || '';
            document.getElementById('mgr-autor').value = noticia.author || '';
            const editor = document.getElementById('mgr-editor');
            if (editor) {
                editor.innerHTML = noticia.p1 || '';
            }

            // Scroll até o formulário
            document.getElementById('form-noticia-manager').scrollIntoView({ behavior: 'smooth' });

            // Marcar que estamos editando
            this.noticiaEditandoId = String(id);
            const submitBtn = document.querySelector('#form-noticia-manager button[type="submit"]');
            if (submitBtn) {
                submitBtn.textContent = 'Atualizar Publicação';
                submitBtn.classList.add('editing');
            }

            // Adicionar botão de cancelar edição
            const form = document.getElementById('form-noticia-manager');
            let cancelBtn = document.getElementById('mgr-cancel-btn');
            if (!cancelBtn) {
                cancelBtn = document.createElement('button');
                cancelBtn.id = 'mgr-cancel-btn';
                cancelBtn.type = 'button';
                cancelBtn.textContent = 'Cancelar Edição';
                cancelBtn.style.cssText = 'margin-left:10px; padding:10px 20px; background:#999; color:white; border:none; border-radius:5px; cursor:pointer;';
                form.appendChild(cancelBtn);
                cancelBtn.addEventListener('click', () => this.cancelarEdicaoNoticia());
            }
        }

        cancelarEdicaoNoticia() {
            this.noticiaEditandoId = null;
            document.getElementById('form-noticia-manager').reset();
            const editor = document.getElementById('mgr-editor');
            if (editor) editor.innerHTML = '';
            const submitBtn = document.querySelector('#form-noticia-manager button[type="submit"]');
            if (submitBtn) {
                submitBtn.textContent = 'Publicar';
                submitBtn.classList.remove('editing');
            }
            const cancelBtn = document.getElementById('mgr-cancel-btn');
            if (cancelBtn) cancelBtn.style.display = 'none';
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

let coordenadorManager;

document.addEventListener('DOMContentLoaded', () => {
    coordenadorManager = new CoordenadorManager();
});
