const WORDS = {
  Animals: ["elephant", "giraffe", "penguin", "dolphin", "kangaroo", "octopus", "cheetah", "squirrel"],
  Fruits: ["banana", "pineapple", "mango", "strawberry", "watermelon", "papaya", "blueberry", "coconut"],
  Countries: ["canada", "brazil", "japan", "egypt", "norway", "philippines", "morocco", "iceland"],
  Sports: ["basketball", "tennis", "volleyball", "swimming", "archery", "cricket", "badminton", "surfing"],
};

const parts = document.querySelectorAll(".part");
const categoryEl = document.getElementById("category");
const livesEl = document.getElementById("lives");
const wordEl = document.getElementById("word");
const messageEl = document.getElementById("message");
const keyboardEl = document.getElementById("keyboard");
const restartBtn = document.getElementById("restart");

const MAX_WRONG = parts.length;

let word = "";
let guessed = new Set();
let wrong = 0;
let over = false;

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function newGame() {
  const category = pick(Object.keys(WORDS));
  const previous = word;
  do {
    word = pick(WORDS[category]);
  } while (word === previous);

  guessed = new Set();
  wrong = 0;
  over = false;

  categoryEl.textContent = category;
  messageEl.textContent = "";
  parts.forEach((part) => part.classList.remove("show"));
  keyboardEl.querySelectorAll("button").forEach((btn) => {
    btn.disabled = false;
    btn.classList.remove("!bg-emerald-600", "!text-white", "!bg-rose-600", "!text-white");
  });

  render();
}

function render() {
  livesEl.textContent = MAX_WRONG - wrong;
  wordEl.replaceChildren(
    ...[...word].map((letter) => {
      const slot = document.createElement("span");
      const found = guessed.has(letter);
      slot.textContent = found || over ? letter : "";
      slot.className = "w-7 h-10 border-b-4 border-slate-400 text-2xl font-bold uppercase";
      if (over && !found) slot.classList.add("text-rose-600");
      return slot;
    })
  );
}

function guess(letter) {
  if (over || guessed.has(letter)) return;
  guessed.add(letter);

  const btn = keyboardEl.querySelector(`[data-letter="${letter}"]`);
  btn.disabled = true;

  if (word.includes(letter)) {
    btn.classList.add("!bg-emerald-600", "!text-white");
  } else {
    btn.classList.add("!bg-rose-600", "!text-white");
    parts[wrong].classList.add("show");
    wrong++;
  }

  if ([...word].every((l) => guessed.has(l))) {
    endGame("You win! 🎉", "text-emerald-600");
  } else if (wrong === MAX_WRONG) {
    endGame("Game over!", "text-rose-600");
  }

  render();
}

function endGame(text, color) {
  over = true;
  messageEl.textContent = text;
  messageEl.className = `mt-4 h-7 text-lg font-semibold ${color}`;
  keyboardEl.querySelectorAll("button").forEach((btn) => (btn.disabled = true));
}

// Build the on-screen keyboard once
for (const letter of "abcdefghijklmnopqrstuvwxyz") {
  const btn = document.createElement("button");
  btn.textContent = letter.toUpperCase();
  btn.dataset.letter = letter;
  btn.className =
    "rounded-md bg-slate-200 py-2 font-semibold enabled:hover:bg-slate-300 enabled:cursor-pointer disabled:opacity-60";
  btn.addEventListener("click", () => guess(letter));
  keyboardEl.appendChild(btn);
}

document.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const key = e.key.toLowerCase();
  if (/^[a-z]$/.test(key)) guess(key);
  else if (key === "enter" && over && e.target !== restartBtn) newGame();
});

restartBtn.addEventListener("click", newGame);

newGame();
