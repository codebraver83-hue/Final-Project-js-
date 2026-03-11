// VARIABLES
const IMDB_API='https://imdb.iamidiotareyoutoo.com/search';



// when the window finishes loading, a function is executed
window.onload =function() {
    // call the fetch_movies giving it 2 parameters the query and the gridID 
    // it tells the function what to search for and where to put the results
    fetch_movies("h","most_popular_grid")
    fetch_movies("s","top_movies_grid")
    fetch_movies("a","top_rated_grid")
    fetch_movies("r","lowest_rated_grid")
};




///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////




function fetch_movies(query,gridId){
    // grabs the specific part of the html to add the movies into
    const grid=document.getElementById(gridId);

    fetch(`${IMDB_API}?q=${query}`)
    .then(response=> response.json())
    .then(data =>{
        // take the array of movie decriptions or if it is empty return an empty array
        const movies=data.description || [];

        // clear the content of the specific grid to prevent duplicates
        grid.innerHTML="";

        //iterate through every movie in the movies array do the following steps for each movie
        movies.forEach(movie => {

            // extract each movies's ID,TITLE, RANK, POSTER
            const imdbId=movie["#IMDB_ID"];
            const title=movie["#TITLE"];
            const rank=movie["#RANK"]
            const poster=movie["#IMG_POSTER"];

            // create a div that is a card=movie
            const card=document.createElement("div");
            // add the class (moviecard) to the card
            card.className="movie_card";
            // set the innerhtml of the card into: 
            // a div(poster_container) that has: the poster img + another div(card_overlay)
            // the other div(card_overlay) has the icon + when it is clicked it calls the event.stopPropagation()
            // then adds the movie to the watchlist by calling the add to watchlist function using the movies id title and poster
            // the event.stopPropagation() is used to prevent event bubbing= here we have 2 event listeners on click: 
            // 1. the parent movie when clicked opens the details
            // 2. the + icon adds the movie to the watchlist,    
            // so inorder not to trigger both eventlisteners we tell the browser to only run the code for this icon and stop the eventlistener from reaching the parent
            card.innerHTML=`
            <div class="poster_container">
                <img src="${poster}" alt="${title}">           
                <div class= "card_overlay">
                    <i class="fas fa-plus fa-2x icon_btn" 
                    onclick="event.stopPropagation() ;
                    addto_watchlist('${imdbId}','${title}','${poster}')">
                    </i>
                </div>
            </div>`;
            
            //when a card is clicked the function open details is called and given the id and rank of the movie
            card.onclick=() => open_details(imdbId,rank);
            //add the card into the specific grid
            grid.appendChild(card);  
        });
    })
}






/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////





function execute_search(){
    // get the input/ name of movie entered by the user
    const search_val=document.getElementById("user_search").value;
    // get the selected value/ genre chosen by the user
    const genre_val=document.getElementById("genre_select").value;
    // get the div where all results of the search will be displayed 
    const results_section=document.getElementById("search_results_section");

    // combine the search value and the genre into a variable called (query) and use trim to remove any whitespaces from the string
    const query=`${search_val} ${genre_val}`.trim();

    // if the length of query>1 => the input is something useful
    if (query.length>1){
        // if the query is something useful make the results area visible
        results_section.style.display="block";
        //call the fetch function with the query(user input) and the grigId= search_grid to add the movies into
        fetch_movies(query,"search_grid");
    }
    
    // if the length of query= 1 or less => the input is empty
    else{
        // hide the results section 
        results_section.style.display="none";
        alert("Enter your movie name")
    }
}




///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////








// when the movie is clicked execute the following function( shows the details of the movie )
async function open_details(imdbId,rank){
    try{
        const model=document.getElementById("movie_model");

        // set the display of the model to flex(when it was before none=hidden)
        model.style.display="flex";

        // add class (model_open) to the body to style later on and prevent background scrolling
        document.body.classList.add("model_open")

        const response =await fetch(`${IMDB_API}?tt=${imdbId}`);
        if(!response.ok){
            throw new Error(`HTTP error:${response.status}`);
        } 

        const data =await response.json();
        console.log("Full data:", data)

        // get the short property from the fetched data
        const movie=data.short;
        console.log("movie object",movie)


        // set each movie's image and name
        document.getElementById("model_img").src=movie.image;
        document.getElementById("model_title").innerHTML=movie.name;

        // set the movie's description if found or a string "No description provided"
        document.getElementById("model_plot").innerHTML=`<strong> Description: </strong> ${movie.description  || "No description provided" }`;

        // set the movie's release date by accessing the datepublished property of the movie
        // set the movie's rank by accessing the rank passed as a parameter from the before function (fetch_movies)
        document.getElementById("model_meta").innerHTML=` Released: ${movie.datePublished || "N/A"} | Rank: #${rank}`;

        // if the movie.actor exists then use the .map() array method inorder to get each actor's name 
        // .join() is used to join the actors by adding a comma between them
        // or put "N/A"
        const actors=movie.actor ? movie.actor.map(a=> a.name).join(", ") : "N/A" ;

        // let the (model_cast) element display the string "Actors" in a bold font and then display the actors previosly joined 
        document.getElementById("model_cast").innerHTML= `<strong> Actors: </strong> ${actors}`;

        
        const watch_btn= document.getElementById("model_watchlist_btn");

        // when the watchlist button is clicked call the addto_watchlist function and pass the parameters id & name
        // searches for all apostrophes ' in the title and replaces them with \' 

        watch_btn.onclick=()=>addto_watchlist(
            imdbId,
            movie.name.replace(/'/g, "  \\'  "),
            movie.image );
        fetch_streaming_data(imdbId);
    } 
    
    catch (error){
        console.error("Fetch failed", error);
        document.getElementById("model_title").innerHTML="Movie details unavailable";
        document.getElementById("model_plot").innerHTML="This movie's details could not be loaded.";
    }
}









///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////










///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////





function addto_watchlist(id,title,poster){
    let list=JSON.parse(localStorage.getItem("my_watchlist"))|| [];

    // check if the movie with an ID is not found in the list of movies in watch list
    if(!list.some(m=> m.id===id)){
        // push to the list the id,title, and poster of the movie
        list.push({id,title,poster});
        localStorage.setItem("my_watchlist" , JSON.stringify(list));
        alert(`${title} added to you watchlist!`);
        update_watchlist_counter();
    }
    else{
        alert(`${title} is already in your watchlist.`)
    }
}





function update_watchlist_counter(){
    const list = JSON.parse(localStorage.getItem("my_watchlist")) || [];
    document.getElementById("watchlist_count").innerHTML = list.length;
}
update_watchlist_counter();




///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////






function scroll_grid(id,direction){
    // get the id of the specific grid of movie posters it is passed when calling the function on line 71 (html)
    // scroll the specified row of movies horizontally by 500 pixels* direction ( already passed by the function on line 71 (html))
    const grid=document.getElementById(id).scrollBy({
        left:direction*500,
        behavior: "smooth" 
    })
};







///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////




// execute the function when the user clicks anywhere on the window
window.onclick =function(event) {
    const model=document.getElementById("movie_model");
    // check if the user clicked on the background of the model
    if (event.target==model){
        close_model()
    }
}


function close_model(){
    //when the model is close hide it
    document.getElementById("movie_model").style.display="none"
    // remove the (model_open) class from the body to enable scrolling again
    document.body.classList.remove("model_open")
}




///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////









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
