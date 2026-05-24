async function uploadImagemNoticia(file) {
    if (!file) return '';

    const readFileAsBase64 = (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;

            reader.readAsDataURL(file);
        });
    };

    try {
        const base64 = await readFileAsBase64(file);

        // ⚠️ IMPORTANTE: trocar depois por URL de produção
        const API_URL = window.location.hostname === "localhost"
            ? "http://localhost:3001/api/upload"
            : "https://SEU_BACKEND_PRODUCAO/api/upload";

        const resp = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                fileName: file.name,
                base64Data: base64
            })
        });

        if (!resp.ok) {
            throw new Error('Erro no upload');
        }

        const data = await resp.json();
        return data.path || base64;

    } catch (err) {
        console.warn('Upload falhou, usando fallback base64', err);
        return '';
    }
}