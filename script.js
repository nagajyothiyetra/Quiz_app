const TIME_PER_QUESTION = 15;
let questions = [], index = 0, score = 0, timeLeft = TIME_PER_QUESTION, timerId = null, answered = false;

const $ = (id) => document.getElementById(id);
const show = (id) => ["start", "quiz", "result"].forEach((s) => ($(s).hidden = s !== id));
const getBest = () => Number(localStorage.getItem("quizBest") || 0);

// Fisher-Yates shuffle
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

async function startQuiz() {
  try {
    // fetch needs a local server (e.g. `npx serve`); falls back to an error message otherwise
    const res = await fetch("questions.json");
    questions = shuffle(await res.json());
  } catch {
    alert("Could not load questions.json. Run this project with a local server, e.g. `npx serve` or the VS Code Live Server extension.");
    return;
  }
  index = 0; score = 0;
  show("quiz");
  showQuestion();
}

function showQuestion() {
  answered = false;
  const q = questions[index];
  $("progress").textContent = `Question ${index + 1} / ${questions.length}`;
  $("question").textContent = q.q;
  $("feedback").textContent = "";
  $("next-btn").hidden = true;
  $("options").innerHTML = "";
  q.options.forEach((opt, i) => {
    const b = document.createElement("button");
    b.textContent = opt;
    b.addEventListener("click", () => choose(i));
    $("options").appendChild(b);
  });
  startTimer();
}

function startTimer() {
  clearInterval(timerId);
  timeLeft = TIME_PER_QUESTION;
  updateTimer();
  timerId = setInterval(() => {
    timeLeft--;
    updateTimer();
    if (timeLeft <= 0) { clearInterval(timerId); choose(-1); }
  }, 1000);
}

function updateTimer() {
  $("timer").textContent = `⏱ ${timeLeft}s`;
  $("timer").classList.toggle("low", timeLeft <= 5);
  $("bar-fill").style.width = `${(timeLeft / TIME_PER_QUESTION) * 100}%`;
}

function choose(i) {
  if (answered) return;
  answered = true;
  clearInterval(timerId);
  const correct = questions[index].answer;
  [...$("options").children].forEach((b, n) => {
    b.disabled = true;
    if (n === correct) b.classList.add("correct");
    else if (n === i) b.classList.add("wrong");
  });
  if (i === correct) { score++; $("feedback").textContent = "Correct!"; }
  else $("feedback").textContent = i === -1 ? "Time's up!" : "Wrong answer.";
  $("next-btn").hidden = false;
  $("next-btn").textContent = index === questions.length - 1 ? "See result" : "Next";
}

function next() {
  index++;
  if (index < questions.length) showQuestion();
  else finish();
}

function finish() {
  if (score > getBest()) localStorage.setItem("quizBest", score);
  $("score").textContent = `You scored ${score} / ${questions.length}. Best: ${getBest()}`;
  $("best").textContent = getBest();
  show("result");
}

$("start-btn").addEventListener("click", startQuiz);
$("restart-btn").addEventListener("click", startQuiz);
$("next-btn").addEventListener("click", next);
$("best").textContent = getBest();
