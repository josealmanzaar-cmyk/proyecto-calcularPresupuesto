const fav= document.querySelectorAll('button[data-id]');
let favoritos= JSON.parse(localStorage.getItem('lugaresFav')) || [];

fav.forEach(boton => {
    const id= boton.dataset.id;
    if(favoritos.includes(id)){
        boton.textContent='❤️';
    }
    
    boton.addEventListener('click', () => {
        if(favoritos.includes(id)){
            favoritos= favoritos.filter(item => item !== id);
            boton.textContent='🤍';
        }
        else{
            favoritos.push(id);
            boton.textContent='❤️';
        }
        
        localStorage.setItem('lugaresFav', JSON.stringify(favoritos));
    });
});