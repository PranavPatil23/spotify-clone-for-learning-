

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' + secs : secs}`;
}


let currentSong = new Audio();
let songs;
let currFolder;

async function getSongs(folder) {
    currFolder = folder
    let a = await fetch(`http://127.0.0.1:3000/${folder}/`);
    let response = await a.text();
    let div = document.createElement("div");
    div.innerHTML = response;
    let as = div.getElementsByTagName("a")
    songs = [];

    for (let index = 0; index < as.length; index++) {
        const element = as[index];
        if (element.href.endsWith(".mp3")) {
            songs.push(element.href.split(`/${folder}/`)[1])
        }
    }


    //show all the songs in the Library
    let songUL = document.querySelector(".songlibrary").getElementsByTagName("ul")[0]
    songUL.innerHTML = "";
    for (const song of songs) {
        songUL.innerHTML = songUL.innerHTML + `<li>
            <div class="sidePlay">
                <img src="/img/musicicon.svg" alt="">
                    <div class="info">
                        <div>${song.replaceAll("%20", " ")}</div>
                        <div>Pranav</div>
                    </div>
            </div>
            <div>
                 <img src="/img/play.svg" alt="">
            </div> </li>`
    }

    //Attach an event listener to each song
    Array.from(document.querySelector(".songlibrary").getElementsByTagName("li")).forEach(e => {
        e.addEventListener("click", element => {
            // console.log(e.querySelector(".info").firstElementChild.innerHTML.replaceAll("amp;", ""))
            playMusic(e.querySelector(".info").firstElementChild.innerHTML.replaceAll("amp;", ""))
        })
    })
        return songs;
}

const playMusic = (track, pause = false) => {
    // let audio = new Audio("/songs/" + track);
    currentSong.src = `/${currFolder}/` + track;
    if (!pause) {
        currentSong.play();
        play.src = "/img/pause.svg"
    }
    document.querySelector(".songinfo").getElementsByTagName("h5")[0].innerHTML = decodeURI(track)
    document.querySelector(".songinfo").getElementsByTagName("p")[0].innerHTML = "Pranav"
    document.querySelector(".currentsongtime").innerHTML = "00:00"
}

async function displayAlbums() {
    let a = await fetch(`http://127.0.0.1:3000/songs/`);
    let response = await a.text();
    let div = document.createElement("div");
    div.innerHTML = response;
    let anchors = div.getElementsByTagName("a")
    let cardContainer = document.querySelector(".cardContainer")
    let array = Array.from(anchors)
    for (let index = 0; index < array.length; index++) {
        const e = array[index];
        
        if (e.href.includes("/songs")) {
            let folder = e.href.split("/").slice(-2)[0]
            //get the meta data of each folder
            let a = await fetch(`http://127.0.0.1:3000/songs/${folder}/info.json`);
            let response = await a.json();
            console.log(response)
            cardContainer.innerHTML = cardContainer.innerHTML + `<div data-folder =${folder} class="card">
                        <img src="/songs/${folder}/cover.png" alt="img">
                        <h2>${response.title}</h2>
                        <p>${response.description}</p>
                        <button><img src="/img/imgPlay.svg" alt="play"></button>
                    </div>`
        }
    }
    console.log(anchors)

        //Load the playlist whenever card is clicked
    Array.from(document.getElementsByClassName("card")).forEach(e => {
        e.addEventListener("click", async item => {
            songs = await getSongs(`songs/${item.currentTarget.dataset.folder}`)

        })
    })
}

async function main() {

    //Get the list of all songs
    await getSongs("songs/ncs");
    playMusic(songs[0], true)

    //Display all the albums on the page
    displayAlbums()

    // Attach an event listener to play,previous and next
    play.addEventListener("click", () => {
        if (currentSong.paused) {
            currentSong.play()
            play.src = "/img/pause.svg"
        } else {
            currentSong.pause()
            play.src = "/img/imgPlay.svg"
        }
    })

    // Listen for timeupdate event
    currentSong.addEventListener("timeupdate", () => {
        // console.log(currentSong.currentTime,currentSong.duration)
        document.querySelector(".currentsongtime").innerHTML = formatTime(currentSong.currentTime)
        document.querySelector(".songtime").innerHTML = formatTime(currentSong.duration)
        document.querySelector(".circle").style.left = (currentSong.currentTime / currentSong.duration) * 100 + "%";
    })

    //Add an event listener to seek bar
    document.querySelector(".seekbar").addEventListener("click", e => {
        let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
        document.querySelector(".circle").style.left = percent + "%";
        currentSong.currentTime = ((currentSong.duration) * percent) / 100

    })

    //Add an event listener for hamburger

    document.querySelector(".hamburger").addEventListener("click", (e) => {
        document.querySelector(".left").style.left = "0";
    })


    document.querySelector(".close").addEventListener("click", (e) => {
        document.querySelector(".left").style.left = "-100%";
    })

    previous.addEventListener("click", () => {
        // console.log("Previous");
        let index = songs.indexOf(currentSong.src.split("/").slice(-1)[0])
        console.log(songs, index);
        if ((index - 1) >= 0) {
            playMusic(songs[index - 1])
        }
    })

    //Add volume event
    next.addEventListener("click", () => {
        currentSong.pause()
        // console.log("next");
        let index = songs.indexOf(currentSong.src.split("/").slice(-1)[0])
        // console.log(songs, index);
        if ((index + 1) < songs.length) {
            playMusic(songs[index + 1])
        }
    })

    document.querySelector(".range").getElementsByTagName("input")[0].addEventListener("change", (e) => {
        // console.log(e)
        currentSong.volume = parseInt(e.target.value) / 100;
        if (currentSong.volume == 0) {
            document.getElementById("high").src = "/img/volume-off.svg"
        } else {
            document.getElementById("high").src = "/img/volume-high.svg"
        }
    })


}

main()
