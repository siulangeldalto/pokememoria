const board = document.getElementById("game-board");
const winModal = document.getElementById("win-modal");
const restartBtn = document.getElementById("restart-btn");
const difficultyButtons = document.querySelectorAll(".difficulty-btn");

let selectedCards = [];
let lockBoard = false;
let matchedPairs = 0;
let totalPairs = 0;
let currentDifficulty = 6; // por defecto (fácil)

const getPokemon = async (count) => {
  const pokemons = [];
  const usedIds = new Set();

  while (pokemons.length < count) {
    const id = Math.floor(Math.random() * 150) + 1; // 1 a 150
    if (!usedIds.has(id)) {
      usedIds.add(id);
      const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
      const data = await res.json();
      pokemons.push({
        name: data.name,
        image: data.sprites.front_default,
      });
    }
  }

  return pokemons;
};

const shuffleArray = (array) => {
  return [...array].sort(() => Math.random() - 0.5);
};

const createCard = (pokemon) => {
  const card = document.createElement("div");
  card.classList.add("card");
  card.dataset.name = pokemon.name;

  const inner = document.createElement("div");
  inner.classList.add("card-inner");

  const front = document.createElement("div");
  front.classList.add("front");

  const img = document.createElement("img");
  img.src = pokemon.image;
  img.alt = pokemon.name;
  img.style.width = "80px";

  const name = document.createElement("p");
  name.textContent = pokemon.name;
  name.style.fontSize = "0.5rem";
  name.style.textTransform = "capitalize";
  name.style.color = "#333";

  front.appendChild(img);
  front.appendChild(name);

  const back = document.createElement("div");
  back.classList.add("back");
  // Cambia el emoji por una imagen
const backImg = document.createElement("img");
backImg.src = "carta.jpg"; // Cambia la ruta según tu imagen
backImg.alt = "Carta reverso";
backImg.style.width = "80px";

back.appendChild(backImg);

  inner.appendChild(front);
  inner.appendChild(back);
  card.appendChild(inner);

  card.addEventListener("click", () => flipCard(card));
  return card;
};

const flipCard = (card) => {
  if (lockBoard || card.classList.contains("flipped")) return;

  card.classList.add("flipped");
  selectedCards.push(card);

  if (selectedCards.length === 2) {
    lockBoard = true;
    setTimeout(checkMatch, 1000);
  }
};

const checkMatch = () => {
  const [first, second] = selectedCards;
  if (first.dataset.name === second.dataset.name) {
    first.removeEventListener("click", flipCard);
    second.removeEventListener("click", flipCard);
    matchedPairs++;
    if (matchedPairs === totalPairs) {
      setTimeout(showWinModal, 500);
    }
  } else {
    first.classList.remove("flipped");
    second.classList.remove("flipped");
  }

  selectedCards = [];
  lockBoard = false;
};

const showWinModal = () => {
  winModal.classList.remove("hidden");
};

restartBtn.addEventListener("click", () => {
  winModal.classList.add("hidden");
  document.querySelector(".botones").style.display = "flex"; // Mostrar de nuevo el menú
  board.classList.add("hidden"); // Ocultamos el tablero para volver al menú
});


difficultyButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const level = btn.dataset.level;
    if (level === "easy") currentDifficulty = 6;
    else if (level === "normal") currentDifficulty = 8;
    else if (level === "hard") currentDifficulty = 12;

    // Oculta el menú de botones
    document.querySelector(".botones").style.display = "none";

    resetGame();
    board.classList.remove("hidden");
  });
});


const resetGame = async () => {
  const loading = document.querySelector(".caja");
  const board = document.getElementById("game-board");

  loading.classList.remove("hidden");
  board.classList.add("hidden");

  document.querySelector(".botones").style.display = "none";
  document.querySelector(".img").style.display = "none";
  document.querySelector(".cred").style.display = "none";

  // Limpiar tablero
  board.innerHTML = "";

  // Quitar clases anteriores de dificultad
  board.classList.remove("easy", "normal", "hard");

  // Agregar clase correspondiente a la dificultad
  if (currentDifficulty === 6) {
    board.classList.add("easy");
  } else if (currentDifficulty === 8) {
    board.classList.add("normal");
  } else if (currentDifficulty === 12) {
    board.classList.add("hard");
  }

  matchedPairs = 0;
  selectedCards = [];
  lockBoard = false;

  setTimeout(async () => {
    await startGame();
    loading.classList.add("hidden");
    board.classList.remove("hidden");
  }, 1500);
};





const startGame = async () => {
  const pokemons = await getPokemon(currentDifficulty);
  const cards = shuffleArray([...pokemons, ...pokemons]);
  totalPairs = pokemons.length;

  cards.forEach(pokemon => {
    const card = createCard(pokemon);
    board.appendChild(card);
  });
};
