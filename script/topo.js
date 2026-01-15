

window.onscroll = function volt(){
    var voltar = document.getElementById('topo')

    if (scrollY > innerHeight){
        voltar.style.display = 'block'
    }
    else{
        voltar.style.display = 'none'
    }
}

document.getElementById('topo').addEventListener('click', function vol(){
    window.scrollTo({top: 0, behavior: 'smooth'})
})

