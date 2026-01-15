const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Servir pasta de imagens de notícias
const IMG_DIR = path.join(__dirname, '../img/noticias');
if (!fs.existsSync(IMG_DIR)) {
    fs.mkdirSync(IMG_DIR, { recursive: true });
}
app.use('/img/noticias', express.static(IMG_DIR));

const NOTICIAS_FILE = path.join(__dirname, '../dados/noticias.json');
const ESTUDANTES_FILE = path.join(__dirname, '../dados/estudantes.json');

// Funções utilitárias
function readFile(filePath) {
    try {
        if (!fs.existsSync(filePath)) {
            fs.writeFileSync(filePath, '[]', 'utf8');
        }
        return JSON.parse(fs.readFileSync(filePath, 'utf8') || '[]');
    } catch (err) {
        console.error(`Erro ao ler ${filePath}:`, err);
        return [];
    }
}

function writeFile(filePath, data) {
    try {
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
        return true;
    } catch (err) {
        console.error(`Erro ao escrever ${filePath}:`, err);
        return false;
    }
}

// === ENDPOINTS DE NOTÍCIAS ===
app.get('/api/noticias', (req, res) => {
    const noticias = readFile(NOTICIAS_FILE);
    res.json(noticias);
});

app.post('/api/noticias', (req, res) => {
    try {
        const noticias = readFile(NOTICIAS_FILE);
        const { id, type, subtype, title, date, img, p1, author } = req.body;

        // Validação
        if (!title || !title.trim()) {
            return res.status(400).json({ error: 'Título obrigatório' });
        }

        // Verificar duplicação por title + date + type
        const existe = noticias.some(n =>
            (n.title || '').trim().toLowerCase() === (title || '').trim().toLowerCase() &&
            n.date === date &&
            n.type === type
        );

        if (existe) {
            return res.status(409).json({ error: 'Publicação duplicada' });
        }

        // Criar nova notícia
        const novaNoticia = {
            id: id || String(Date.now()),
            type: type || 'noticia',
            subtype: subtype || 'simples',
            title: title.trim(),
            date: date || new Date().toLocaleDateString('pt-BR'),
            img: img || '',
            p1: p1 || '',
            author: author || ''
        };

        noticias.unshift(novaNoticia);
        const sucesso = writeFile(NOTICIAS_FILE, noticias);

        if (sucesso) {
            res.status(201).json(novaNoticia);
        } else {
            res.status(500).json({ error: 'Erro ao salvar notícia' });
        }
    } catch (err) {
        console.error('Erro ao criar notícia:', err);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

app.put('/api/noticias/:id', (req, res) => {
    try {
        const id = String(req.params.id);
        let noticias = readFile(NOTICIAS_FILE);
        const noticia = noticias.find(n => String(n.id) === id);

        if (!noticia) {
            return res.status(404).json({ error: 'Notícia não encontrada' });
        }

        const { type, subtype, title, date, img, p1, author } = req.body;

        // Atualizar campos
        noticia.type = type || noticia.type;
        noticia.subtype = subtype || noticia.subtype;
        noticia.title = title ? title.trim() : noticia.title;
        noticia.date = date || noticia.date;
        noticia.img = img !== undefined ? img : noticia.img;
        noticia.p1 = p1 !== undefined ? p1 : noticia.p1;
        noticia.author = author || noticia.author;

        const sucesso = writeFile(NOTICIAS_FILE, noticias);

        if (sucesso) {
            res.json(noticia);
        } else {
            res.status(500).json({ error: 'Erro ao atualizar notícia' });
        }
    } catch (err) {
        console.error('Erro ao atualizar notícia:', err);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

app.delete('/api/noticias/:id', (req, res) => {
    try {
        const id = String(req.params.id);
        let noticias = readFile(NOTICIAS_FILE);
        noticias = noticias.filter(n => String(n.id) !== id);
        const sucesso = writeFile(NOTICIAS_FILE, noticias);

        if (sucesso) {
            res.json({ ok: true });
        } else {
            res.status(500).json({ error: 'Erro ao deletar' });
        }
    } catch (err) {
        console.error('Erro ao deletar notícia:', err);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

// === ENDPOINTS DE ESTUDANTES ===
app.get('/api/estudantes', (req, res) => {
    const estudantes = readFile(ESTUDANTES_FILE);
    res.json(estudantes);
});

app.post('/api/estudantes', (req, res) => {
    try {
        const estudantes = req.body;
        const sucesso = writeFile(ESTUDANTES_FILE, estudantes);

        if (sucesso) {
            res.json({ ok: true });
        } else {
            res.status(500).json({ error: 'Erro ao salvar estudantes' });
        }
    } catch (err) {
        console.error('Erro ao salvar estudantes:', err);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

app.put('/api/estudantes', (req, res) => {
    try {
        const estudantes = req.body;
        const sucesso = writeFile(ESTUDANTES_FILE, estudantes);

        if (sucesso) {
            res.json({ ok: true });
        } else {
            res.status(500).json({ error: 'Erro ao atualizar estudantes' });
        }
    } catch (err) {
        console.error('Erro ao atualizar estudantes:', err);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

// === ENDPOINT DE UPLOAD DE IMAGEM ===
app.post('/api/upload', (req, res) => {
    try {
        const { fileName, base64Data } = req.body;

        if (!fileName || !base64Data) {
            return res.status(400).json({ error: 'fileName e base64Data são obrigatórios' });
        }

        // Sanitizar nome do arquivo
        const safeName = `${Date.now()}_${fileName.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
        const filePath = path.join(IMG_DIR, safeName);

        // Decodificar base64 e salvar
        const buffer = Buffer.from(base64Data.replace(/^data:image\/\w+;base64,/, ''), 'base64');
        fs.writeFileSync(filePath, buffer);

        // Retornar caminho relativo
        const relativePath = `/img/noticias/${safeName}`;
        res.json({ path: relativePath });
    } catch (err) {
        console.error('Erro ao fazer upload de imagem:', err);
        res.status(500).json({ error: 'Erro ao salvar imagem' });
    }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`🚀 Servidor IPikk rodando em http://localhost:${PORT}`);
    console.log(`📰 Notícias: GET/POST/PUT/DELETE http://localhost:${PORT}/api/noticias`);
    console.log(`📚 Estudantes: GET/POST http://localhost:${PORT}/api/estudantes`);
    console.log(`📸 Upload: POST http://localhost:${PORT}/api/upload`);
});
