window.onload = function(){
    display_watchlist();
}


function display_watchlist(){
        
    const container=document.getElementById("watchlist_container");
    const list=JSON.parse(localStorage.getItem("my_watchlist"))|| [];

    // if the list array = watchlist is empty
    if (list.length===0){
        container.innerHTML=
        `<h2>Your Watchlist is Empty 🎬</h2>
        <p>Start adding movies to keep track of what you want to watch.</p>`
        return
    }
    // if the list array = watchlist has movies in it 
    container.innerHTML="";

    // for each movie in the list create a div of class(movie_card) that is like the container for each movie
    list.forEach(movie => {
        const card=document.createElement("div");
        card.className="movie_card";
        console.log(movie)

        // the card contains:
        //1. div (poster_container)
        //2. img 
        //3. div (card_overlay) for the remove btn
        //4. a remove btn that calls the remove_from_watchlist function with the movie.id when clicked 
        //5. a font awesome (i) for a trash symbol 
        card.innerHTML=`
        <div class="poster_container">
            <img src="${movie.poster}" alt="${movie.title}">           
            <div class="card_overlay">
                <button class="icon_btn" onclick="remove_from_watchlist('${movie.id}')">
                <i class="fas fa-trash fa-2x "></i></button>
            </div>
        </div>
        <p style="font-size:20px;margin-top:15px;text-align:center;color:#ccc;">${movie.title} </p>`;
        container.appendChild(card);
    });
}

function remove_from_watchlist(id){
    let movies =JSON.parse(localStorage.getItem("my_watchlist")) || [];
    // filter the movies array to create a new array that contains only the movies whose ids do not match the provided id
    // which means it removes the target movie from the list 
    movies=movies.filter(m => m.id!==id);
    localStorage.setItem("my_watchlist",JSON.stringify(movies));
    display_watchlist()
}




// makes sure that this function only runs after the main html has been loaded without waitin for css and js
document.addEventListener('DOMContentLoaded', () => {
    const toggle_btn = document.querySelector('.toggle_menu');
    const nav_links = document.querySelector('.nav_links');

    // when the btn is clicked 
    toggle_btn.addEventListener('click', () => {
        // toggle the (active) css class added to the navLinks
        // if the class is present remove it  | and if it absent add it 
        nav_links.classList.toggle('active');
    });

    // iterate through the links in the nav bar
    // for each link has an event listener click 
    // when any link is clicked the class(active) will be removed => the hamburger nav will hide
    document.querySelectorAll('.nav_links a').forEach(link => {
        link.addEventListener('click', () => {
            nav_links.classList.remove('active');
        });
    });

    // if the user clicks anywhere on the window 
    window.addEventListener('click', (e) => {
        // checks if the clicked element (e.target) is not inside the nav_links
        // AND checks if the clicked element (e.target) is not the toggle btn 
        if (!nav_links.contains(e.target) && !toggle_btn.contains(e.target)) {
            // remove the class(active) => the hamburger nav will hide
            nav_links.classList.remove('active');
        }
    });
});
