const $ = id => document.getElementById(id);

const defaultState = {
  user: null,
  tab: "dash",
  height: "",
  curW: 78,
  goalW: 75,
  goalFocus: "",
  booked: [],
  plan: "Muscle",
  student: false
};

let state;
try {
  state = { ...defaultState, ...(JSON.parse(localStorage.getItem("apex")) || {}) };
} catch {
  state = { ...defaultState };
}

const save = () => {
  localStorage.setItem("apex", JSON.stringify(state));
  render();
};

const notify = message => {
  $("msg").textContent = message;
  window.clearTimeout(notify.timeout);
  notify.timeout = window.setTimeout(() => {
    $("msg").textContent = "";
  }, 2500);
};

setInterval(() => {
  const clock = $("clock");
  if (clock) clock.textContent = new Date().toTimeString().slice(0, 5);
}, 1000);

function openForm(label) {
  $("authForm").style.display = "flex";
  $("submitBtn").textContent = label;
}

$("authForm").onsubmit = event => {
  event.preventDefault();
  const emailName = $("email").value.trim().split("@")[0];
  login(emailName || "Member");
};

function login(name) {
  state.user = name;
  state.tab = "dash";
  save();
  notify(`Welcome, ${name}! Your journey starts today.`);
}

function logout() {
  state.user = null;
  state.tab = "dash";
  save();
}

function switchTab(tabName) {
  state.tab = tabName;
  save();
}

function saveMeasurements() {
  const height = $("height").value.trim();
  const currentWeight = $("curW").value.trim();
  const goalWeight = $("goalW").value.trim();
  const goalFocus = $("goalFocus").value;

  if (height && (Number(height) < 80 || Number(height) > 250)) {
    notify("Please enter a height between 80 and 250 cm.");
    $("height").focus();
    return;
  }
  if (currentWeight && (Number(currentWeight) < 20 || Number(currentWeight) > 350)) {
    notify("Please enter a current weight between 20 and 350 kg.");
    $("curW").focus();
    return;
  }
  if (goalWeight && (Number(goalWeight) < 20 || Number(goalWeight) > 350)) {
    notify("Please enter a goal weight between 20 and 350 kg.");
    $("goalW").focus();
    return;
  }

  state.height = height;
  state.curW = currentWeight;
  state.goalW = goalWeight;
  state.goalFocus = goalFocus;
  save();
  notify("Your details have been saved. Keep going!");
}

function toggleClass(cls) {
  state.booked = state.booked.includes(cls)
    ? state.booked.filter(item => item !== cls)
    : [...state.booked, cls];
  save();
}

function toggleStudent() {
  state.student = $("student").checked;
  save();
}

function getMotivation() {
  const messages = {
    "Build muscle": "Strength is built one rep at a time. Be patient, stay consistent, and celebrate every bit of progress.",
    "Lose body fat": "Progress is more than a number. Focus on healthy habits, consistency, and how much stronger you feel.",
    "Improve fitness and stamina": "Every workout is a step towards more energy and endurance. Keep moving — you're building momentum.",
    "Get stronger": "You don't have to be the strongest today. Just aim to be a little stronger than yesterday.",
    "Feel healthier and more confident": "You're investing in yourself. Give yourself credit for every positive choice you make.",
    "Build a consistent routine": "Motivation comes and goes, but small habits add up. Show up for yourself, one day at a time."
  };
  return messages[state.goalFocus] || "Every small step counts. Start where you are, use what you have, and keep showing up.";
}

function renderProgress() {
  const cur = Number(state.curW);
  const goal = Number(state.goalW);
  const heightCm = Number(state.height);

  const activityScore = 1 + state.booked.length;
  $("streakBadge").textContent = `🔥 ${activityScore} active`;
  $("progPlan").textContent = state.plan || "Muscle";
  $("progClassCount").textContent = String(state.booked.length);

  $("curWeightText").textContent = state.curW !== "" && !Number.isNaN(cur) ? `Current: ${cur} kg` : "Current: --";
  $("goalWeightText").textContent = state.goalW !== "" && !Number.isNaN(goal) ? `Goal: ${goal} kg` : "Goal: --";

  if (state.curW !== "" && state.goalW !== "" && !Number.isNaN(cur) && !Number.isNaN(goal)) {
    const diff = Math.abs(cur - goal).toFixed(1);
    if (cur === goal) {
      $("weightDiffLabel").textContent = "Goal reached!";
      $("weightBar").style.width = "100%";
    } else {
      $("weightDiffLabel").textContent = `${diff} kg to goal`;
      const progressPct = Math.max(12, Math.min(90, 100 - Number(diff) * 8));
      $("weightBar").style.width = `${progressPct}%`;
    }
  } else {
    $("weightDiffLabel").textContent = "Add weights on Home";
    $("weightBar").style.width = "15%";
  }

  if (heightCm > 0 && cur > 0) {
    const bmi = (cur / ((heightCm / 100) ** 2)).toFixed(1);
    $("bmiText").textContent = `Height: ${heightCm} cm • BMI: ${bmi}`;
  } else {
    $("bmiText").textContent = "Add your height and current weight on Home to see your BMI.";
  }

  $("bookedList").innerHTML = state.booked.length
    ? state.booked.map(cls => `
        <div class="row booked-item">
          <span>✅ ${cls}</span>
          <button class="mini secondary" onclick="toggleClass('${cls}')">Remove</button>
        </div>
      `).join("")
    : `<p class="muted" style="margin-top: 6px;">No classes booked yet. Book one on the Home tab!</p>`;

  $("progFocusText").textContent = state.goalFocus
    ? `Current focus: ${state.goalFocus} — ${getMotivation()}`
    : "Choose a main goal on the Home tab to see tailored encouragement here.";
}

function render() {
  const activeTab = state.tab || "dash";
  $("authView").classList.toggle("active", !state.user);
  $("dashView").classList.toggle("active", !!state.user && activeTab === "dash");
  $("progressView").classList.toggle("active", !!state.user && activeTab === "progress");
  $("bottomNav").classList.toggle("visible", !!state.user);

  $("navDash").classList.toggle("active", activeTab === "dash");
  $("navProgress").classList.toggle("active", activeTab === "progress");

  if (!state.user) return;

  $("welcome").textContent = `Hi, ${state.user}`;
  $("height").value = state.height ?? "";
  $("curW").value = state.curW ?? "";
  $("goalW").value = state.goalW ?? "";
  $("goalFocus").value = state.goalFocus ?? "";
  $("student").checked = state.student;
  $("price").textContent = `Student Discount: ${state.student ? "€30/mo (25% off)" : "€40/mo"}`;

  $("motivationText").textContent = getMotivation();
  $("goalSummary").textContent = state.goalFocus
    ? `Your focus: ${state.goalFocus}. Your plan can grow with you — progress at your own pace.`
    : "What's important to you? Choose a goal above and we'll help you stay focused.";

  $("classes").innerHTML = ["HIIT 17:30", "Strength 18:30", "Spin 19:15"].map(cls => {
    const isBooked = state.booked.includes(cls);
    return `
      <div class="row">
        <span>${cls}</span>
        <button class="mini ${isBooked ? "done" : "secondary"}" onclick="toggleClass('${cls}')">
          ${isBooked ? "Booked" : "Book"}
        </button>
      </div>
    `;
  }).join("");

  $("plans").innerHTML = ["Muscle", "Fat Loss", "Cardio"].map(plan => `
    <button class="mini ${state.plan === plan ? "primary" : "secondary"}" onclick="state.plan='${plan}';save()">
      ${plan}
    </button>
  `).join("");

  renderProgress();
}

render();
