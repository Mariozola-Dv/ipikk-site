document.addEventListener("DOMContentLoaded", () => {

    const voltar = document.getElementById('topo');

    if (!voltar) {
        console.warn("Botão #topo não encontrado");
        return;
    }

    function handleScroll() {
        if (window.scrollY > window.innerHeight) {
            voltar.style.display = 'block';
        } else {
            voltar.style.display = 'none';
        }
    }

    window.addEventListener('scroll', handleScroll);

    voltar.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    // estado inicial
    handleScroll();

});