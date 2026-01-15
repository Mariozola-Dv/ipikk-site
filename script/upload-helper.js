// Helper para upload de imagens de notícias

async function uploadImagemNoticia(file) {
    if (!file) return '';

    try {
        const reader = new FileReader();
        return new Promise((resolve, reject) => {
            reader.onload = async (ev) => {
                const base64 = ev.target.result;
                try {
                    const resp = await fetch('http://localhost:3001/api/upload', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            fileName: file.name,
                            base64Data: base64
                        })
                    });

                    if (resp.ok) {
                        const data = await resp.json();
                        resolve(data.path); // Retorna caminho relativo
                    } else {
                        reject(new Error('Erro ao fazer upload'));
                    }
                } catch (err) {
                    console.warn('API de upload indisponível, usando base64 local', err);
                    resolve(base64); // Fallback: usar base64
                }
            };
            reader.onerror = () => reject(new Error('Erro ao ler arquivo'));
            reader.readAsDataURL(file);
        });
    } catch (err) {
        console.error('Erro ao fazer upload de imagem:', err);
        return '';
    }
}
