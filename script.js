const container =
document.getElementById("pokedexContainer");

const search =
document.getElementById("search");

const typeFilter =
document.getElementById("typeFilter");

const loading =
document.getElementById("loading");

const modal =
document.getElementById("modal");

const modalBody =
document.getElementById("modalBody");

const closeModal =
document.getElementById("closeModal");

const prevBtn =
document.getElementById("prevBtn");

const nextBtn =
document.getElementById("nextBtn");

const pageInfo =
document.getElementById("pageInfo");

const dynamicBg =
document.querySelector(
".dynamic-bg"
);

const bgMusic =
document.getElementById("bgMusic");

const musicToggle =
document.getElementById("musicToggle");

let musicStarted = false;

const shinyToggle =
document.getElementById("shinyToggle");

let shinyMode = false;

const loadingMessages = [

    "Abrindo Pokédex...",
    "Procurando Pokémons selvagens...",
    "Capturando informações...",
    "Explorando regiões lendárias...",
    "Encontrando criaturas raras...",
    "Conectando com a PokéAPI...",
    "Descobrindo novos Pokémons...",
    "Analisando tipos elementais...",
    "Viajando pelo universo Pokémon...",
    "Preparando experiência cinematográfica..."
];

const legendaryPokemon = [

    "mewtwo",
    "lugia",
    "ho-oh",
    "rayquaza",
    "giratina",
    "dialga",
    "palkia",
    "zacian",
    "zamazenta",
    "kyogre",
    "groudon",
    "reshiram",
    "zekrom",
    "xerneas",
    "yveltal"
];

const mythicalPokemon = [

    "mew",
    "celebi",
    "jirachi",
    "darkrai",
    "shaymin",
    "arceus",
    "victini",
    "keldeo"
];

const ultraBeasts = [

    "nihilego",
    "buzzwole",
    "pheromosa",
    "xurkitree",
    "celesteela",
    "guzzlord"
];

const paradoxPokemon = [

    "great-tusk",
    "iron-hands",
    "flutter-mane",
    "iron-valiant",
    "roaring-moon"
];

/* DADOS */

let allPokemons = [];

let filteredPokemons = [];

let pokemonCache = new Map();

let currentPage = 1;

const itemsPerPage = 15;

/* FETCH INICIAL */

async function fetchPokemons(){

    try{

        loading.style.display = "flex";

        loading.innerHTML =
        "Carregando Pokédex...";

        /* PEGA SOMENTE A LISTA */

        const response =
        await fetch(
        "https://pokeapi.co/api/v2/pokemon?limit=1302"
        );

        const data =
        await response.json();

        allPokemons = data.results.map(
        (pokemon,index)=>({

            name:pokemon.name,

            url:pokemon.url,

            id:index + 1
        }));

        filteredPokemons =
        [...allPokemons];


        createBasicTypeOptions();

        await showPokemons();

        loading.style.display = "none";

    }catch(error){

        console.log(error);

        loading.innerHTML =
        "Erro ao carregar Pokémons";
    }
}

/* CACHE */

async function fetchPokemonDetails(url){

    if(pokemonCache.has(url)){

        return pokemonCache.get(url);
    }

    const response =
    await fetch(url);

    const data =
    await response.json();

    pokemonCache.set(url,data);

    return data;
}

/* TIPOS */

function createBasicTypeOptions(){

    const pokemonTypes = [

        "normal",
        "fire",
        "water",
        "electric",
        "grass",
        "ice",
        "fighting",
        "poison",
        "ground",
        "flying",
        "psychic",
        "bug",
        "rock",
        "ghost",
        "dragon",
        "dark",
        "steel",
        "fairy"
    ];

    pokemonTypes.forEach(type=>{

        const option =
        document.createElement("option");

        option.value = type;

        option.textContent =
        type.charAt(0).toUpperCase() +
        type.slice(1);

        typeFilter.appendChild(option);

    });
}

/* MOSTRAR */

async function showPokemons(){

    container.innerHTML = "";

    loading.style.display = "flex";

    loading.innerHTML =
    loadingMessages[
        Math.floor(
            Math.random() *
            loadingMessages.length
        )
    ];

    const start =
    (currentPage - 1) * itemsPerPage;

    const end =
    start + itemsPerPage;

    const paginated =
    filteredPokemons.slice(start,end);

    const pokemonData =
    await Promise.all(

        paginated.map(pokemon=>

            fetchPokemonDetails(
                pokemon.url
            )
        )
    );

    pokemonData.forEach((pokemon,index)=>{

        createPokemonCard(
            pokemon,
            index
        );

    });

    loading.style.display = "none";

    updatePagination();

    setup3DCards();
}

/* CARD */

function createPokemonCard(
pokemon,
index
){

    const card =
    document.createElement("div");

    card.classList.add("card");

    /* RARIDADES */

let rarity = "";

if(legendaryPokemon.includes(pokemon.name)){

    rarity = "legendary";

}else if(mythicalPokemon.includes(pokemon.name)){

    rarity = "mythical";

}else if(ultraBeasts.includes(pokemon.name)){

    rarity = "ultra";

}else if(paradoxPokemon.includes(pokemon.name)){

    rarity = "paradox";
}

if(rarity){

    card.classList.add(rarity);
}

    card.style.animationDelay =
    `${index * 0.05}s`;

    const image =

shinyMode

?

pokemon.sprites.other[
"official-artwork"
].front_shiny ||

pokemon.sprites.front_shiny ||

pokemon.sprites.other[
"official-artwork"
].front_default

:

pokemon.sprites.other[
"official-artwork"
].front_default ||

pokemon.sprites.front_default;

    const types =
    pokemon.types.map(type=>

        `
        <span class="type">
            ${type.type.name}
        </span>
        `

    ).join("");

    

    card.innerHTML = `

        <img
        src="${image}"
        loading="lazy"
        alt="${pokemon.name}"
        >

        <div class="card-content">

            <h2>
                ${pokemon.name}
            </h2>

            <div class="types">
                ${types}
            </div>

            <p>
                ID: ${pokemon.id}
            </p>

        </div>
    `;

    /* BADGE + PARTICLES */

if(rarity){

    const badge =
    document.createElement("div");

    badge.classList.add("rarity-badge");

    badge.innerText =
    rarity.toUpperCase();

    card.appendChild(badge);

    /* PARTICLES */

    const particles =
    document.createElement("div");

    particles.classList.add(
        "legend-particles"
    );

    card.appendChild(particles);
}

    card.addEventListener(
    "click",
    ()=>{

        openModal(pokemon);

    });

    const primaryType =
pokemon.types[0].type.name;

card.addEventListener(
"mouseenter",
()=>{

    updateDynamicBackground(
        primaryType
    );

});

    container.appendChild(card);
}

/* EVOLUÇÕES */

async function getEvolutionChain(pokemon){

    try{

        const speciesResponse =
        await fetch(
            pokemon.species.url
        );

        const speciesData =
        await speciesResponse.json();

        const evolutionResponse =
        await fetch(
            speciesData
            .evolution_chain.url
        );

        const evolutionData =
        await evolutionResponse.json();

        const chain = [];

        let current =
        evolutionData.chain;

        while(current){

            chain.push(
                current.species.name
            );

            current =
            current.evolves_to[0];
        }

        return chain;

    }catch(error){

        console.log(error);

        return [];
    }
}

/* MODAL */

async function openModal(pokemon){

    const primaryType =
pokemon.types[0].type.name;

updateDynamicBackground(
    primaryType
);

    modal.style.display = "flex";

    modalBody.innerHTML =
    `
    <div style="
    text-align:center;
    padding:40px;
    ">
        Carregando...
    </div>
    `;

    const abilities =
    pokemon.abilities.map(

        ability=>

        ability.ability.name

    ).join(", ");

    const image =

shinyMode

?

pokemon.sprites.other[
"official-artwork"
].front_shiny ||

pokemon.sprites.front_shiny ||

pokemon.sprites.other[
"official-artwork"
].front_default

:

pokemon.sprites.other[
"official-artwork"
].front_default ||

pokemon.sprites.front_default;

    const cry =
    pokemon.cries?.latest ||
    pokemon.cries?.legacy ||
    "";

    const evolutions =
    await getEvolutionChain(pokemon);

    /* BUSCAR DADOS DAS EVOLUÇÕES */

    const evolutionData =
    await Promise.all(

        evolutions.map(async(evo)=>{

            try{

                const response =
                await fetch(
                `https://pokeapi.co/api/v2/pokemon/${evo}`
                );

                return await response.json();

            }catch{

                return null;
            }
        })
    );

    modalBody.innerHTML = `

        <h1 style="
        text-transform:capitalize;
        margin-bottom:20px;
        ">
            ${pokemon.name}
        </h1>

        <img
        src="${image}"
        loading="lazy"
        style="
        width:100%;
        max-height:300px;
        object-fit:contain;
        margin-bottom:20px;
        "
        >

        ${
            cry ?

            `
            <div class="pokemon-cry">

                <button
                id="playCryBtn"
                class="cry-btn">

                    🔊 Cry

                </button>

                <audio id="pokemonCry">

                    <source
                    src="${cry}"
                    type="audio/ogg">

                </audio>

            </div>
            `

            :

            `
            <p style="
            color:gray;
            margin-bottom:20px;
            ">
                Cry não disponível
            </p>
            `
        }

        <p>
        <strong>ID:</strong>
        ${pokemon.id}
        </p>

        <p>
        <strong>Altura:</strong>
        ${pokemon.height}
        </p>

        <p>
        <strong>Peso:</strong>
        ${pokemon.weight}
        </p>

        <p>
        <strong>Experiência:</strong>
        ${pokemon.base_experience}
        </p>

        <p>
        <strong>Habilidades:</strong>
        ${abilities}
        </p>

        <div class="stats-container">

    <h3 class="stats-title">
        Estatísticas Base
    </h3>

    ${
        pokemon.stats.map(stat=>{

            const statNameMap = {

                hp:"HP",
                attack:"Ataque",
                defense:"Defesa",
                "special-attack":"Sp. Ataque",
                "special-defense":"Sp. Defesa",
                speed:"Velocidade"
            };

            const statName =
            statNameMap[
                stat.stat.name
            ] || stat.stat.name;

            const value =
            stat.base_stat;

            const percent =
            Math.min(
                (value / 255) * 100,
                100
            );

            return `

            <div class="stat-item">

                <div class="stat-header">

                    <span>
                        ${statName}
                    </span>

                    <span>
                        ${value}
                    </span>

                </div>

                <div class="stat-bar">

                    <div
                    class="stat-fill"
                    style="
                    width:${percent}%;
                    "
                    ></div>

                </div>

            </div>

            `;
        }).join("")
    }

</div>

        <div class="evolution-container">

            <h3 class="evolution-title">
                Evoluções
            </h3>

            <div class="evolution-chain">

                ${
                    evolutionData
                    .filter(Boolean)
                    .map(evo=>`

                        <div class="evolution-card">

                            <img
                            loading="lazy"
                            src="
                            ${
                                shinyMode

?

evo.sprites.other[
"official-artwork"
].front_shiny ||

evo.sprites.front_shiny ||

evo.sprites.other[
"official-artwork"
].front_default

:

evo.sprites.other[
"official-artwork"
].front_default ||

evo.sprites.front_default
                            }
                            "
                            alt="${evo.name}"
                            >

                            <h4>
                                ${evo.name}
                            </h4>

                        </div>

                    `).join("")
                }

            </div>

        </div>
    `;

    /* AUDIO */

    const cryAudio =
    document.getElementById(
    "pokemonCry"
    );

    const cryBtn =
    document.getElementById(
    "playCryBtn"
    );

    if(cryAudio && cryBtn){

        cryAudio.volume = 0.5;

        cryBtn.addEventListener(
        "click",
        ()=>{

            cryAudio.currentTime = 0;

            cryAudio.play();

        });
    }
}

/* FECHAR MODAL */

closeModal.addEventListener(
"click",
()=>{

    modal.style.display =
    "none";

});

window.addEventListener(
"click",
(e)=>{

    if(e.target === modal){

        modal.style.display =
        "none";
    }
});

/* FILTROS */

search.addEventListener(
"input",
filterPokemons
);

typeFilter.addEventListener(
"change",
filterPokemons
);

async function filterPokemons(){

    const text =
    search.value
    .toLowerCase()
    .trim();

    const type =
    typeFilter.value;

    loading.style.display =
    "flex";

    filteredPokemons =
    allPokemons.filter(pokemon=>{

        const matchName =
        pokemon.name.includes(text);

        const matchId =
        pokemon.id
        .toString()
        .includes(text);

        return (
            matchName ||
            matchId
        );
    });

    if(type !== ""){

        const filtered = [];

        for(const pokemon of filteredPokemons){

            const details =
            await fetchPokemonDetails(
                pokemon.url
            );

            const hasType =
            details.types.some(

                t=>

                t.type.name === type
            );

            if(hasType){

                filtered.push(pokemon);
            }
        }

        filteredPokemons =
        filtered;
    }

    currentPage = 1;

    await showPokemons();

    loading.style.display =
    "none";
}

/* PAGINAÇÃO */

function updatePagination(){

    const totalPages =
    Math.ceil(

        filteredPokemons.length /

        itemsPerPage
    );

    pageInfo.textContent =

    `Página ${currentPage} de ${totalPages}`;
}

nextBtn.addEventListener(
"click",
async()=>{

    const totalPages =
    Math.ceil(

        filteredPokemons.length /

        itemsPerPage
    );

    if(currentPage < totalPages){

        currentPage++;

        await showPokemons();

        window.scrollTo({

            top:
            document
            .getElementById(
            "pokedex"
            )
            .offsetTop - 100,

            behavior:"smooth"
        });
    }
});

prevBtn.addEventListener(
"click",
async()=>{

    if(currentPage > 1){

        currentPage--;

        await showPokemons();

        window.scrollTo({

            top:
            document
            .getElementById(
            "pokedex"
            )
            .offsetTop - 100,

            behavior:"smooth"
        });
    }
});

/* COUNTERS */

const counters =
document.querySelectorAll(
".stat-box h2"
);

const animateCounter =
(counter)=>{

    const targetText =
    counter.innerText;

    const target =
    parseInt(

        targetText
        .replace("+","")
    );

    let current = 0;

    const increment =
    target / 80;

    const updateCounter = ()=>{

        current += increment;

        if(current < target){

            counter.innerText =

            Math.floor(current) +

            (
                targetText.includes("+")
                ? "+"
                : ""
            );

            requestAnimationFrame(
                updateCounter
            );

        }else{

            counter.innerText =
            targetText;
        }
    };

    updateCounter();
};

/* OBSERVER */

const observer =
new IntersectionObserver(
(entries)=>{

    entries.forEach(entry=>{

        if(entry.isIntersecting){

            animateCounter(

                entry.target
                .querySelector("h2")
            );

            observer.unobserve(
                entry.target
            );
        }
    });

},{
    threshold:0.6
});

document
.querySelectorAll(".stat-box")
.forEach(box=>{

    observer.observe(box);

});

/* TAKE FULL */

const takeFull =
document.querySelector(
".autoTakeFull"
);

if(takeFull){

    const takeFullObserver =
    new IntersectionObserver(
    (entries)=>{

        entries.forEach(entry=>{

            if(entry.isIntersecting){

                takeFull
                .classList
                .add("active");

                takeFullObserver
                .unobserve(
                    takeFull
                );
            }
        });

    },{
        threshold:0.6
    });

    takeFullObserver.observe(
        takeFull
    );
}

/* LOGO REVEAL */

const revealLogo =
document.querySelector(
".pokemon-reveal"
);

if(revealLogo){

    const revealObserver =
    new IntersectionObserver(
    (entries)=>{

        entries.forEach(entry=>{

            if(entry.isIntersecting){

                setTimeout(()=>{

                    revealLogo
                    .classList
                    .add("active");

                },1200);

                revealObserver
                .unobserve(
                    revealLogo
                );
            }
        });

    },{
        threshold:0.5
    });

    revealObserver.observe(
        revealLogo
    );
}

/* PARTICLES */

function createParticle(){

    if(!particles) return;

    /* LIMITE DE PARTÍCULAS */

    if(particles.children.length > 25) return;

    const particle =
    document.createElement("div");

    particle.classList.add(
    "particle"
    );

    const size =
    Math.random() * 4 + 2;

    particle.style.width =
    `${size}px`;

    particle.style.height =
    `${size}px`;

    particle.style.left =
    Math.random() * 100 + "vw";

    particle.style.animationDuration =
    Math.random() * 6 + 8 + "s";

    particle.style.opacity =
    Math.random() * 0.3 + 0.1;

    particles.appendChild(
        particle
    );

    setTimeout(()=>{

        particle.remove();

    },14000);
}

/* MENOS PARTÍCULAS */

setInterval(()=>{

    createParticle();

},900);

/* INICIAR */

fetchPokemons();

/* SHINY MODE */

shinyToggle.addEventListener(
"click",
async()=>{

    shinyMode = !shinyMode;

    shinyToggle.classList.toggle(
        "active"
    );

    shinyToggle.innerHTML =

    shinyMode

    ?

    "Modo Shiny: ON"

    :

    "Modo Shiny: OFF";

    await showPokemons();
});


/* POPULAR SELECTS */




const startBattle =
document.getElementById("startBattle");

const battleArena =
document.getElementById("battleArena");

const battleWinner =
document.getElementById("battleWinner");

/* VERIFICA SE EXISTE */

if(startBattle){

startBattle.addEventListener(
"click",
async()=>{

const p1 =
selectedPokemon1;

const p2 =
selectedPokemon2;

    if(!p1 || !p2) return;

    const data1 =
    await fetch(
    `https://pokeapi.co/api/v2/pokemon/${p1}`
    ).then(r=>r.json());

    const data2 =
    await fetch(
    `https://pokeapi.co/api/v2/pokemon/${p2}`
    ).then(r=>r.json());

    const total1 =
    calculateBattlePower(data1);

    const total2 =
    calculateBattlePower(data2);

    const winner =
    total1 > total2
    ? data1
    : data2;

    renderBattle(
        data1,
        data2,
        total1,
        total2,
        winner
    );
});

}


/* =========================
   3D CARD EFFECT
========================= */

function setup3DCards(){

    const cards =
    document.querySelectorAll(".card");

    cards.forEach(card=>{

        card.addEventListener(
        "mousemove",
        (e)=>{

            const rect =
            card.getBoundingClientRect();

            const x =
            e.clientX - rect.left;

            const y =
            e.clientY - rect.top;

            const centerX =
            rect.width / 2;

            const centerY =
            rect.height / 2;

            const rotateX =
            ((y - centerY) / centerY) * -10;

            const rotateY =
            ((x - centerX) / centerX) * 10;

            card.style.transform = `

                perspective(1200px)
                rotateX(${rotateX}deg)
                rotateY(${rotateY}deg)
                scale3d(1.04,1.04,1.04)

            `;

            /* HOLOGRAPHIC SHINE */

            const shineX =
            (x / rect.width) * 100;

            const shineY =
            (y / rect.height) * 100;

            card.style.background = `

                radial-gradient(
                    circle at
                    ${shineX}% ${shineY}%,

                    rgba(255,255,255,0.25),

                    rgba(255,255,255,0.05) 25%,

                    rgba(0,0,0,0.4) 70%
                )

            `;
        });

        card.addEventListener(
        "mouseleave",
        ()=>{

            card.style.transform = `

                perspective(1200px)
                rotateX(0deg)
                rotateY(0deg)
                scale3d(1,1,1)

            `;

            card.style.background = "";
        });

    });
}

/* =========================
   MOBILE SWIPE PAGES
========================= */

let touchStartX = 0;
let touchEndX = 0;

document.addEventListener(
"touchstart",
e=>{

    touchStartX =
    e.changedTouches[0].screenX;
});

document.addEventListener(
"touchend",
async e=>{

    touchEndX =
    e.changedTouches[0].screenX;

    handleSwipe();
});

async function handleSwipe(){

    const diff =
    touchStartX - touchEndX;

    const totalPages =
    Math.ceil(
        filteredPokemons.length /
        itemsPerPage
    );

    /* NEXT PAGE */

    if(diff > 70){

        if(currentPage < totalPages){

            currentPage++;

            await showPokemons();

            window.scrollTo({

                top:
                document
                .getElementById("pokedex")
                .offsetTop - 80,

                behavior:"smooth"
            });
        }
    }

    /* PREV PAGE */

    if(diff < -70){

        if(currentPage > 1){

            currentPage--;

            await showPokemons();

            window.scrollTo({

                top:
                document
                .getElementById("pokedex")
                .offsetTop - 80,

                behavior:"smooth"
            });
        }
    }
}

/* =========================
   CINEMATIC INTRO
========================= */

/* =========================
   CINEMATIC INTRO FIX
========================= */

const intro =
document.getElementById(
"introScreen"
);

const introAudio =
document.getElementById(
"introAudio"
);

/* BLOQUEAR SCROLL */

document.body.style.overflow =
"hidden";

/* SOM */

if(introAudio){

    introAudio.volume = 0.5;

    introAudio.play().catch(()=>{});
}

/* REMOVER INTRO */

setTimeout(()=>{

    if(intro){

        intro.style.opacity = "0";

        intro.style.visibility =
        "hidden";

        intro.style.pointerEvents =
        "none";
    }

    document.body.style.overflow =
    "auto";

},4500);

const pokemonThemes = {

    fire:`
    radial-gradient(
        circle at top,
        rgba(255,120,40,0.35),
        transparent 35%
    ),

    linear-gradient(
        180deg,
        #1a0905,
        #2b0f08,
        #140505
    )
    `,

    water:`
    radial-gradient(
        circle at top,
        rgba(56,189,248,0.35),
        transparent 35%
    ),

    linear-gradient(
        180deg,
        #020617,
        #082f49,
        #07111f
    )
    `,

    grass:`
    radial-gradient(
        circle at top,
        rgba(74,222,128,0.30),
        transparent 35%
    ),

    linear-gradient(
        180deg,
        #03130b,
        #052e16,
        #071a12
    )
    `,

    electric:`
    radial-gradient(
        circle at top,
        rgba(255,221,0,0.35),
        transparent 35%
    ),

    linear-gradient(
        180deg,
        #161205,
        #3b2f05,
        #1a1203
    )
    `,

    psychic:`
    radial-gradient(
        circle at top,
        rgba(244,114,182,0.35),
        transparent 35%
    ),

    linear-gradient(
        180deg,
        #170510,
        #3b0764,
        #14051a
    )
    `,

    ghost:`
    radial-gradient(
        circle at top,
        rgba(168,85,247,0.35),
        transparent 35%
    ),

    linear-gradient(
        180deg,
        #090510,
        #1e1b4b,
        #050816
    )
    `,

    dragon:`
    radial-gradient(
        circle at top,
        rgba(59,130,246,0.35),
        transparent 35%
    ),

    linear-gradient(
        180deg,
        #050816,
        #172554,
        #020617
    )
    `,

    fairy:`
    radial-gradient(
        circle at top,
        rgba(255,182,193,0.35),
        transparent 35%
    ),

    linear-gradient(
        180deg,
        #140510,
        #3f0d2e,
        #1a0514
    )
    `
};

function updateDynamicBackground(type){

    if(!dynamicBg) return;

    dynamicBg.style.background =

    pokemonThemes[type] ||

    `
    radial-gradient(
        circle at top,
        rgba(139,92,246,0.20),
        transparent 35%
    ),

    linear-gradient(
        180deg,
        #050816,
        #0b1020,
        #070b14
    )
    `;
}