const WORDS = {
  Animals: [
    "elephant", "giraffe", "penguin", "dolphin", "kangaroo", "octopus", "cheetah", "squirrel",
    "tiger", "zebra", "gorilla", "crocodile", "flamingo", "hedgehog", "raccoon", "buffalo",
    "leopard", "otter", "walrus", "chameleon",
  ],
  Fruits: [
    "banana", "pineapple", "mango", "strawberry", "watermelon", "papaya", "blueberry", "coconut",
    "apple", "orange", "grape", "cherry", "peach", "guava", "lychee", "avocado",
    "raspberry", "pomegranate", "durian", "apricot",
  ],
  Countries: [
    "canada", "brazil", "japan", "egypt", "norway", "philippines", "morocco", "iceland",
    "france", "mexico", "india", "kenya", "peru", "sweden", "vietnam", "malaysia",
    "portugal", "argentina", "thailand", "greece",
  ],
  Sports: [
    "basketball", "tennis", "volleyball", "swimming", "archery", "cricket", "badminton", "surfing",
    "football", "baseball", "boxing", "cycling", "golf", "hockey", "rugby", "fencing",
    "skiing", "karate", "bowling", "gymnastics",
  ],
  Foods: [
    "pizza", "burger", "noodles", "pancake", "sandwich", "dumpling", "spaghetti", "omelette",
    "sushi", "biscuit", "chocolate", "popcorn", "lasagna", "porridge", "waffle",
  ],
  Jobs: [
    "doctor", "teacher", "engineer", "pilot", "farmer", "dentist", "plumber", "architect",
    "firefighter", "journalist", "carpenter", "chef", "nurse", "lawyer", "electrician",
  ],
};

const parts = document.querySelectorAll(".part");
const categoryEl = document.getElementById("category");
const livesEl = document.getElementById("lives");
const wordEl = document.getElementById("word");
const messageEl = document.getElementById("message");
const keyboardEl = document.getElementById("keyboard");
const restartBtn = document.getElementById("restart");

const streakEl = document.getElementById("streak");
const bestEl = document.getElementById("best");

const MAX_WRONG = parts.length;
const NEXT_DELAY = 1500; // pause after a win before the next word

let word = "";
let guessed = new Set();
let wrong = 0;
let over = false;
let nextTimer = null;
let streak = Number(localStorage.getItem("hangman-streak")) || 0;
let best = Number(localStorage.getItem("hangman-best")) || 0;

function setStreak(value) {
  streak = value;
  best = Math.max(best, streak);
  localStorage.setItem("hangman-streak", streak);
  localStorage.setItem("hangman-best", best);
  streakEl.textContent = streak;
  bestEl.textContent = best;
}

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function newGame() {
  clearTimeout(nextTimer);
  const category = pick(Object.keys(WORDS));
  const previous = word;
  do {
    word = pick(WORDS[category]);
  } while (word === previous);

  guessed = new Set();
  wrong = 0;
  over = false;
  restartBtn.classList.add("invisible");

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
      slot.className = "w-5 h-9 sm:w-7 sm:h-10 border-b-4 border-slate-400 text-xl sm:text-2xl font-bold uppercase";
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
    setStreak(streak + 1);
    endGame("You win! 🎉", "text-emerald-600");
    nextTimer = setTimeout(newGame, NEXT_DELAY);
  } else if (wrong === MAX_WRONG) {
    setStreak(0);
    endGame("Game over!", "text-rose-600");
    restartBtn.classList.remove("invisible");
  }

  render();
}

function endGame(text, color) {
  over = true;
  messageEl.textContent = text;
  messageEl.className = `mt-2 sm:mt-4 h-7 text-lg font-semibold ${color}`;
  keyboardEl.querySelectorAll("button").forEach((btn) => (btn.disabled = true));
}

// Build the on-screen keyboard once
for (const letter of "abcdefghijklmnopqrstuvwxyz") {
  const btn = document.createElement("button");
  btn.textContent = letter.toUpperCase();
  btn.dataset.letter = letter;
  btn.className =
    "rounded-md bg-slate-200 h-11 touch-manipulation font-semibold enabled:hover:bg-slate-300 enabled:cursor-pointer disabled:opacity-60";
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

setStreak(streak);
newGame();
