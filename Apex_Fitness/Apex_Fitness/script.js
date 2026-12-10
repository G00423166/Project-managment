const $ = id => document.getElementById(id);
const STORE = "apexFitnessAppV2";
const workoutLibrary = [
 {id:"foundation",name:"Full Body Foundation",level:"Beginner",focus:"Full body",minutes:30,description:"A balanced introduction to strength and movement.",exercises:["5 min warm-up walk","Bodyweight squats · 3 × 10","Incline push-ups · 3 × 8","Glute bridges · 3 × 12","Bird dogs · 3 × 10 each side","5 min cool-down"]},
 {id:"strength",name:"Upper Body Strength",level:"Intermediate",focus:"Strength",minutes:40,description:"Build upper-body strength with controlled movements.",exercises:["5 min shoulder and arm warm-up","Dumbbell rows · 3 × 10","Dumbbell chest press · 3 × 10","Shoulder press · 3 × 8","Bicep curls · 3 × 12","Tricep extensions · 3 × 12"]},
 {id:"cardio",name:"Cardio Energy",level:"Beginner",focus:"Cardio",minutes:25,description:"A low-equipment cardio session to raise your energy.",exercises:["5 min easy walk","10 min brisk walk or cycle","5 min comfortable intervals","5 min cool-down"]},
 {id:"core",name:"Core Stability",level:"Beginner",focus:"Core",minutes:20,description:"Improve core control with steady, manageable exercises.",exercises:["Dead bugs · 3 × 10","Bird dogs · 3 × 10 each side","Knee plank · 3 × 20 sec","Glute bridge · 3 × 12","Gentle stretch · 3 min"]},
 {id:"legs",name:"Lower Body Strength",level:"Intermediate",focus:"Strength",minutes:35,description:"A lower-body session focused on control and technique.",exercises:["5 min warm-up","Goblet squats · 3 × 10","Reverse lunges · 3 × 8 each side","Romanian deadlift · 3 × 10","Calf raises · 3 × 15","Cool-down stretch · 5 min"]}
];
let db = loadDB(), authMode = "login", activeWorkout = null;
function loadDB(){try{return JSON.parse(localStorage.getItem(STORE))||{users:{},session:null}}catch{return {users:{},session:null}}}
function persist(){localStorage.setItem(STORE,JSON.stringify(db))}
function current(){return db.session ? db.users[db.session] : null}
function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2600)}
function setAuthMode(mode){authMode=mode;$("loginTab").classList.toggle("active",mode==="login");$("signupTab").classList.toggle("active",mode==="signup");$("nameWrap").classList.toggle("hidden",mode!=="signup");$("fullName").required=mode==="signup";$("password").autocomplete=mode==="signup"?"new-password":"current-password";$("authTitle").textContent=mode==="signup"?"Create your account":"Welcome back";$("authSubtitle").textContent=mode==="signup"?"Set up your personal Apex member space.":"Log in to continue your fitness journey.";$("authSubmit").innerHTML=mode==="signup"?'Create account <span>→</span>':'Log in <span>→</span>'}
$("authForm").addEventListener("submit",e=>{e.preventDefault();const email=$("email").value.trim().toLowerCase(),password=$("password").value,name=$("fullName").value.trim();if(password.length<6)return toast("Please use at least 6 characters for your password.");if(authMode==="signup"){if(!name)return toast("Please enter your name.");if(db.users[email])return toast("An account with this email already exists.");db.users[email]={email,name,password,profile:{height:"",curW:"",goalW:"",goalFocus:""},workouts:[],meals:[]};db.session=email;persist();showApp();toast("Welcome to Apex Fitness, "+name+"!")}else{const user=db.users[email];if(!user||user.password!==password)return toast("Email or password is incorrect. If you're new, create an account.");db.session=email;persist();showApp();toast("Welcome back, "+user.name+"!")}});

function showApp(){if(!current())return; $("authView").classList.add("hidden");$("dashboard").classList.remove("hidden");const u=current();$("sideName").textContent=u.name;$("topName").textContent=u.name;$("welcomeName").textContent=u.name.split(" ")[0];$("sideAvatar").textContent=$("topAvatar").textContent=u.name.charAt(0).toUpperCase();switchTab("home");fillProfile();renderAll()}
function logout(){db.session=null;persist();activeWorkout=null;$("dashboard").classList.add("hidden");$("authView").classList.remove("hidden");$("password").value="";setAuthMode("login");toast("You have been logged out.")}
function switchTab(tab){["home","progress","workout","nutrition"].forEach(t=>{$(t+"Page").classList.toggle("active",t===tab);document.querySelectorAll(`[data-tab="${t}"]`).forEach(b=>b.classList.toggle("active",t===tab))});$("pageTitle").textContent=tab==="workout"?"Workouts":tab.charAt(0).toUpperCase()+tab.slice(1);if(tab==="workout")renderWorkouts();if(tab==="nutrition")renderMeals();renderAll()}
function fillProfile(){const p=current().profile;$("profileName").value=current().name;$("height").value=p.height||"";$("curW").value=p.curW||"";$("goalW").value=p.goalW||"";$("goalFocus").value=p.goalFocus||""}
function openProfile(){$("profilePanel").classList.remove("hidden");fillProfile();$("profilePanel").scrollIntoView({behavior:"smooth",block:"center"})}
function closeProfile(){$("profilePanel").classList.add("hidden")}
$("profileForm").addEventListener("submit",e=>{e.preventDefault();const u=current(),height=$("height").value,curW=$("curW").value,goalW=$("goalW").value;for(const [v,min,max,label] of [[height,80,250,"height"],[curW,20,350,"current weight"],[goalW,20,350,"goal weight"]])if(v&&(Number(v)<min||Number(v)>max))return toast("Please enter a valid "+label+".");u.name=$("profileName").value.trim()||u.name;u.profile={height,curW,goalW,goalFocus:$("goalFocus").value};persist();$("sideName").textContent=$("topName").textContent=u.name;$("welcomeName").textContent=u.name.split(" ")[0];$("sideAvatar").textContent=$("topAvatar").textContent=u.name.charAt(0).toUpperCase();renderAll();closeProfile();toast("Your profile has been saved.")});
function startWorkout(idOrName,minutes){const w=workoutLibrary.find(x=>x.id===idOrName)||{id:"custom",name:idOrName,minutes,level:"Personal",focus:"General",description:"Suggested workout",exercises:["Warm up","Complete your planned training","Cool down"]};activeWorkout={...w};$("activeWorkout").classList.remove("hidden");$("activeWorkoutName").textContent=w.name;$("activeWorkoutInfo").textContent=`${w.minutes} minutes · ${w.level} · ${w.focus}`;$("exerciseList").innerHTML=w.exercises.map((x,i)=>`<label class="exercise"><input type="checkbox"><span>${x}</span></label>`).join("");$("activeWorkout").scrollIntoView({behavior:"smooth",block:"center"})}
function cancelWorkout(){activeWorkout=null;$("activeWorkout").classList.add("hidden")}
function completeWorkout(){if(!activeWorkout)return;const u=current();u.workouts.unshift({id:Date.now(),name:activeWorkout.name,minutes:activeWorkout.minutes,date:new Date().toISOString()});persist();cancelWorkout();renderAll();toast("Workout completed — great work!")}
function renderWorkouts(){const level=$("levelFilter").value,focus=$("focusFilter").value;const items=workoutLibrary.filter(w=>(level==="All"||w.level===level)&&(focus==="All"||w.focus===focus));$("workoutGrid").innerHTML=items.length?items.map(w=>`<article class="workout-card"><div class="workout-card-top"><span class="workout-symbol">${w.focus==="Cardio"?"⚡":w.focus==="Core"?"◎":"✦"}</span><span class="tag">${w.level}</span></div><span class="eyebrow">${w.focus.toUpperCase()} · ${w.minutes} MIN</span><h3>${w.name}</h3><p>${w.description}</p><button class="btn btn-outline full" onclick="startWorkout('${w.id}')">View session →</button></article>`).join(""):'<p class="empty-state">No workouts match those filters.</p>'}
$("mealForm").addEventListener("submit",e=>{e.preventDefault();const name=$("mealName").value.trim(),cal=$("mealCalories").value;if(cal&&Number(cal)>10000)return toast("Please enter a valid calorie estimate.");current().meals.unshift({id:Date.now(),name,type:$("mealType").value,calories:Number(cal)||0,notes:$("mealNotes").value.trim(),date:new Date().toISOString()});persist();$("mealForm").reset();renderAll();toast("Meal added to your food diary.")});
function deleteMeal(id){current().meals=current().meals.filter(m=>m.id!==id);persist();renderAll();toast("Meal removed.")}
function renderMeals(){const today=new Date().toDateString(),meals=current().meals.filter(m=>new Date(m.date).toDateString()===today),total=meals.reduce((s,m)=>s+m.calories,0);$("todayDate").textContent=new Date().toLocaleDateString(undefined,{weekday:"long",day:"numeric",month:"long"});$("mealCountText").textContent=meals.length?`${meals.length} ${meals.length===1?"meal":"meals"} recorded today`:"No meals logged yet";$("calorieTotal").textContent=total.toLocaleString();$("mealList").innerHTML=meals.length?meals.map(m=>`<div class="meal-entry"><div><span class="tag">${escapeHTML(m.type)}</span><strong>${escapeHTML(m.name)}</strong><small>${m.calories?m.calories+" kcal estimate":"Calories not added"}${m.notes?" · "+escapeHTML(m.notes):""}</small></div><button class="delete-btn" onclick="deleteMeal(${m.id})" aria-label="Delete ${escapeHTML(m.name)}">×</button></div>`).join(""):'<p class="empty-state">Your meals will appear here.</p>'}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function renderAll(){const u=current();if(!u)return;const p=u.profile,workouts=u.workouts,meals=u.meals,today=new Date().toDateString(),todayMeals=meals.filter(m=>new Date(m.date).toDateString()===today);$("homeWorkouts").textContent=workouts.length;$("homeMinutes").textContent=workouts.reduce((s,w)=>s+w.minutes,0);$("homeWeight").textContent=p.curW?p.curW+" kg":"—";$("homeMeals").textContent=todayMeals.length;$("homeGoal").textContent=p.goalFocus||"Not set";$("homeHeight").textContent=p.height?p.height+" cm":"Not set";$("homeGoalWeight").textContent=p.goalW?p.goalW+" kg":"Not set";$("progressWorkouts").textContent=workouts.length;$("progressMinutes").textContent=workouts.reduce((s,w)=>s+w.minutes,0);$("progressMeals").textContent=meals.length;$("progressCurrentWeight").textContent=p.curW?p.curW+" kg":"—";$("progressGoalWeight").textContent=p.goalW?p.goalW+" kg":"—";$("progressGoal").textContent=p.goalFocus||"Choose a goal in your profile";if(p.curW&&p.goalW){const c=Number(p.curW),g=Number(p.goalW);const pct=c===g?100:Math.max(0,Math.min(100,100-Math.abs(c-g)/Math.max(c,g)*100));$("weightProgress").style.width=pct+"%";$("weightProgressText").textContent=c===g?"Your current weight matches your goal weight.":`${Math.abs(c-g).toFixed(1)} kg difference between your current and goal weight.`}else{$("weightProgress").style.width="0%";$("weightProgressText").textContent="Add your current and goal weight in your profile to track this."}const recent=workouts.slice(0,6);$("activityList").innerHTML=recent.length?recent.map(w=>`<div class="activity-row"><span class="activity-check">✓</span><div><strong>${escapeHTML(w.name)}</strong><small>${new Date(w.date).toLocaleDateString()} · ${w.minutes} min</small></div></div>`).join(""):'<p class="empty-state">No workouts logged yet. Complete a workout to see it here.</p>';if($("nutritionPage").classList.contains("active"))renderMeals()}
if(db.session&&current())showApp();else setAuthMode("login");


// Progressive Web App install support (Android/desktop Chromium).
let deferredInstallPrompt = null;
const installButtons = [document.getElementById("installAppBtn"), document.getElementById("installDashboardBtn")].filter(Boolean);
function setInstallButtons(visible) {
  installButtons.forEach(button => button.classList.toggle("hidden", !visible));
}
window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  deferredInstallPrompt = event;
  setInstallButtons(true);
});
installButtons.forEach(button => button.addEventListener("click", async () => {
  if (!deferredInstallPrompt) {
    toast("On iPhone: open Share in Safari, then choose Add to Home Screen.");
    return;
  }
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  setInstallButtons(false);
}));
window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  setInstallButtons(false);
  toast("Apex Fitness has been installed.");
});
// iOS Safari does not expose beforeinstallprompt; show a useful install hint.
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
const isStandalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
if (isIOS && !isStandalone) {
  installButtons.forEach(button => {
    button.classList.remove("hidden");
    button.textContent = "＋ Add to Home Screen";
  });
}
