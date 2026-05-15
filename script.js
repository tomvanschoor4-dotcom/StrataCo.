const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const storageKey = "workoutTrackerWorkouts";

const workoutForm = document.querySelector("#workoutForm");
const dayInput = document.querySelector("#dayInput");
const typeInput = document.querySelector("#typeInput");
const nameInput = document.querySelector("#nameInput");
const detailsInput = document.querySelector("#detailsInput");
const weekGrid = document.querySelector("#weekGrid");
const clearButton = document.querySelector("#clearButton");
const plannedCount = document.querySelector("#plannedCount");
const completedCount = document.querySelector("#completedCount");
const consistencyScore = document.querySelector("#consistencyScore");

let workouts = loadWorkouts();

function loadWorkouts() {
  const savedWorkouts = localStorage.getItem(storageKey);
  return savedWorkouts ? JSON.parse(savedWorkouts) : [];
}

function saveWorkouts() {
  localStorage.setItem(storageKey, JSON.stringify(workouts));
}

function createWorkout(event) {
  event.preventDefault();

  const workout = {
    id: crypto.randomUUID(),
    day: dayInput.value,
    type: typeInput.value,
    name: nameInput.value.trim(),
    details: detailsInput.value.trim(),
    completed: false,
    createdAt: new Date().toISOString()
  };

  workouts.push(workout);
  saveWorkouts();
  renderApp();
  workoutForm.reset();
}

function toggleWorkout(id) {
  workouts = workouts.map((workout) => {
    if (workout.id === id) {
      return { ...workout, completed: !workout.completed };
    }
    return workout;
  });

  saveWorkouts();
  renderApp();
}

function deleteWorkout(id) {
  workouts = workouts.filter((workout) => workout.id !== id);
  saveWorkouts();
  renderApp();
}

function clearWeek() {
  const shouldClear = confirm("Clear all workouts for this week?");

  if (!shouldClear) return;

  workouts = [];
  saveWorkouts();
  renderApp();
}

function renderStats() {
  const planned = workouts.length;
  const completed = workouts.filter((workout) => workout.completed).length;
  const score = planned === 0 ? 0 : Math.round((completed / planned) * 100);

  plannedCount.textContent = planned;
  completedCount.textContent = completed;
  consistencyScore.textContent = `${score}%`;
}

function renderWeek() {
  weekGrid.innerHTML = "";

  days.forEach((day) => {
    const dayCard = document.createElement("article");
    dayCard.className = "day-card";

    const dayTitle = document.createElement("h3");
    dayTitle.textContent = day;
    dayCard.appendChild(dayTitle);

    const dayWorkouts = workouts.filter((workout) => workout.day === day);

    if (dayWorkouts.length === 0) {
      const emptyState = document.createElement("p");
      emptyState.className = "empty-state";
      emptyState.textContent = "No workout planned yet.";
      dayCard.appendChild(emptyState);
    }

    dayWorkouts.forEach((workout) => {
      const workoutCard = document.createElement("div");
      workoutCard.className = workout.completed ? "workout-card completed" : "workout-card";

      workoutCard.innerHTML = `
        <div class="workout-topline">
          <div>
            <span class="badge">${workout.type}</span>
            <h4>${workout.name}</h4>
          </div>
        </div>
        <p>${workout.details || "No details added."}</p>
        <div class="card-actions">
          <button class="small-button complete-button" type="button" data-action="toggle" data-id="${workout.id}">
            ${workout.completed ? "Mark Incomplete" : "Mark Complete"}
          </button>
          <button class="small-button delete-button" type="button" data-action="delete" data-id="${workout.id}">
            Delete
          </button>
        </div>
      `;

      dayCard.appendChild(workoutCard);
    });

    weekGrid.appendChild(dayCard);
  });
}

function renderApp() {
  renderStats();
  renderWeek();
}

workoutForm.addEventListener("submit", createWorkout);
clearButton.addEventListener("click", clearWeek);

weekGrid.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  const id = button.dataset.id;
  const action = button.dataset.action;

  if (action === "toggle") toggleWorkout(id);
  if (action === "delete") deleteWorkout(id);
});

renderApp();
