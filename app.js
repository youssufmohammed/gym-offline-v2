const STORAGE_KEY = "fitpulse_v2_state";
const defaultState = {
  theme: "dark",
  goal: { current: 70, target: 76, height: 175, weeks: 12, activity: 1.55, sex: "male" },
  todayCalories: 0,
  meals: [
    { id: 1, name: "شوفان بالحليب والموز", calories: 520, category: "bulk" },
    { id: 2, name: "صدور دجاج مشوية + أرز", calories: 610, category: "balanced" },
    { id: 3, name: "تونة + سلطة", calories: 340, category: "cut" }
  ],
  workouts: []
};

let state = loadState();
function loadState() {
  try { return { ...defaultState, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") }; }
  catch { return structuredClone(defaultState); }
}
function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }

function applyTheme() { document.body.classList.toggle("light", state.theme === "light"); }

function renderGoal() {
  const g = state.goal;
  document.getElementById("currentWeight").value = g.current;
  document.getElementById("targetWeight").value = g.target;
  document.getElementById("heightCm").value = g.height;
  document.getElementById("weeks").value = g.weeks;
  document.getElementById("activity").value = g.activity;
  document.getElementById("sex").value = g.sex;

  const diff = +(g.target - g.current).toFixed(1);
  const perWeek = +(diff / Math.max(1, g.weeks)).toFixed(2);
  const mode = diff > 0 ? "زيادة وزن" : diff < 0 ? "نقصان وزن" : "تثبيت وزن";
  const bmr = (10 * g.current) + (6.25 * g.height) - (5 * 24) + (g.sex === "male" ? 5 : -161);
  const tdee = Math.round(bmr * Number(g.activity));
  const dailyAdjustment = Math.round((perWeek * 7700) / 7);
  const targetCalories = Math.max(1200, tdee + dailyAdjustment);

  document.getElementById("goalSummary").innerHTML = `
    <div><strong>الهدف:</strong> ${mode} (${diff > 0 ? "+" : ""}${diff} كجم خلال ${g.weeks} أسابيع — معدل ${perWeek} كجم/أسبوع)</div>
    <div><strong>السعرات المستهدفة يوميًا:</strong> ${targetCalories} سعرة (الثبات التقريبي: ${tdee} سعرة)</div>
  `;
}

function renderMeals() {
  document.getElementById("todayCalories").textContent = state.todayCalories;
  const ul = document.getElementById("mealsList");
  ul.innerHTML = "";
  const catLabel = { bulk: "زيادة", balanced: "متوازن", cut: "نزول" };
  state.meals.forEach((m) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <div><strong>${m.name}</strong> <span class="muted">(${m.calories} سعرة • ${catLabel[m.category] || m.category})</span></div>
      <button class="btn small primary" type="button">+ إضافة</button>
    `;
    li.querySelector("button").onclick = () => {
      state.todayCalories += Number(m.calories);
      saveState(); renderMeals();
    };
    ul.appendChild(li);
  });
}

function renderWorkouts() {
  const tbody = document.getElementById("workoutsBody");
  tbody.innerHTML = "";
  state.workouts.forEach((w, idx) => {
    const vol = w.weight * w.reps * w.sets;
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${w.name}</td><td>${w.weight}</td><td>${w.reps}</td><td>${w.sets}</td><td>${vol} كجم</td>
      <td><button class="btn small ghost" type="button">حذف</button></td>
    `;
    tr.querySelector("button").onclick = () => {
      state.workouts.splice(idx, 1); saveState(); renderWorkouts();
    };
    tbody.appendChild(tr);
  });
}

document.getElementById("themeToggle").onclick = () => {
  state.theme = state.theme === "dark" ? "light" : "dark";
  saveState(); applyTheme();
};
document.getElementById("goalForm").onsubmit = (e) => {
  e.preventDefault();
  state.goal = {
    current: +document.getElementById("currentWeight").value,
    target: +document.getElementById("targetWeight").value,
    height: +document.getElementById("heightCm").value,
    weeks: +document.getElementById("weeks").value,
    activity: +document.getElementById("activity").value,
    sex: document.getElementById("sex").value
  };
  saveState(); renderGoal();
};
document.getElementById("addMealBtn").onclick = () => {
  const name = document.getElementById("mealName").value.trim();
  const calories = +document.getElementById("mealCal").value;
  const category = document.getElementById("mealCat").value;
  if (!name || !calories) return;
  state.meals.unshift({ id: Date.now(), name, calories, category });
  document.getElementById("mealName").value = "";
  document.getElementById("mealCal").value = "";
  saveState(); renderMeals();
};
document.getElementById("resetDayBtn").onclick = () => { state.todayCalories = 0; saveState(); renderMeals(); };
document.getElementById("workoutForm").onsubmit = (e) => {
  e.preventDefault();
  state.workouts.unshift({
    name: document.getElementById("exerciseName").value.trim(),
    weight: +document.getElementById("setWeight").value,
    reps: +document.getElementById("setReps").value,
    sets: +document.getElementById("setCount").value
  });
  e.target.reset();
  document.getElementById("setCount").value = 3;
  saveState(); renderWorkouts();
};

applyTheme(); renderGoal(); renderMeals(); renderWorkouts();
