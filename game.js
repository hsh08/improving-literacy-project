(() => {
  "use strict";

  const QUIZ_STORAGE_KEY = "quizQuestions";

  const defaultQuestions = [
    { question: "'미덥다'의 올바른 뜻은 무엇인가요?", options: ["믿음이 가는 데가 있다.", "믿음성이 없어 마음에 차지 않다."], answer: 0 },
    { question: "'개편하다'는 어떤 뜻으로 사용되나요?", options: ["책이나 과정 따위를 고쳐 다시 엮다.", "쉽고 편리하다."], answer: 0 },
    { question: "'금일'은 금요일 나타내는 말이다.", options: ["O", "X"], answer: 1 },
    { question: "'시나브로'는 무슨 뜻인가요?", options: ["매우 흥이 나서 즐겁다.", "모르는 사이에 조금씩 조금씩."], answer: 1 },
    { question: "'대관절'은 주로 어떤 상황에서 사용되나요?", options: ["여러 말 할 것 없이 요점만 말하건대.", "경기장, 극장, 공연장, 미술관 따위를 빌리거나 빌려주다."], answer: 0 },
    { question: "'칠칠하다'의 뜻으로 알맞은 것은 무엇인가요?", options: ["사람이 침착하지 못하여 함부로 떠들며 거칠게 행동하다.", "성질이나 일 처리가 반듯하고 야무지다."], answer: 1 },
    { question: "'7일'을 의미하는 순우리말은 무엇인가요?", options: ["엿새", "이레"], answer: 1 },
    { question: "'오늘로부터 3일 전'을 의미하는 단어는 무엇인가요?", options: ["그저께", "그끄저께"], answer: 1 },
    { question: "'무슨 일을 하는 데에 가장 중요한 부분을 완성함을 비유적으로 이르는 말'을 뜻하는 사자성어는?", options: ["화룡점정", "화룡정점"], answer: 0 },
    { question: "올바른 맞춤법이 쓰인 문장은?", options: ["희안하네. 실력이 왜 그러지?", "희한하네. 실력이 왜 그러지?"], answer: 1 },
  ];

  const CAR = {
    left: 'url("assets/car-left.png")',
    right: 'url("assets/car-right.png")',
    front: 'url("assets/car-front.png")',
  };

  const AI_RESULT_IMG = {
    perfect: "assets/AI-perfect.png",
    great:   "assets/AI-great.png",
    good:    "assets/AI-good.png",
    bad:     "assets/AI-bad.png",
  };

  const STAMP_STYLE = {
    perfect: { main: "CERTIFIED",   sub: "LEVEL S · RELEASE",  color: "rgba(35, 35, 35, .85)" },
    great:   { main: "APPROVED",    sub: "COMMERCIAL READY",   color: "rgba(35, 35, 35, .82)" },
    good:    { main: "CONDITIONAL", sub: "RETEST REQUIRED",    color: "rgba(35, 35, 35, .78)" },
    bad:     { main: "FAILED",      sub: "NOT SAFE YET",       color: "rgba(210, 40, 40, .92)" },
  };

  const $ = (id) => document.getElementById(id);
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

  // DOM
  const startScreen = $("startScreen");
  const startGameBtn = $("startGameBtn");
  const gameContainer = $("gameContainer");
  const resultScreen = $("resultScreen");

  const gameBoard = document.querySelector(".game-board");
  const trolley = $("trolley");
  const trolleyBody = trolley?.querySelector(".trolley-body");

  const questionText = $("questionText");
  const answerBoxLeft = $("answerBoxLeft");
  const answerBoxRight = $("answerBoxRight");
  const answerTextLeft = $("answerTextLeft");
  const answerTextRight = $("answerTextRight");

  const resultMessage = $("resultMessage");
  const nextBtn = $("nextBtn");

  const correctCountEl = $("correctCount");
  const wrongCountEl = $("wrongCount");
  const totalCountEl = $("totalCount");
  const progressCountEl = $("progressCount");

  const trustFillEl = $("trustFill");
  const trustValueEl = $("trustValue");

  const comboPopup = $("comboPopup");
  const toast = $("toast");

  // result ui
  const resultTotalCount = $("resultTotalCount");
  const resultCorrectCount = $("resultCorrectCount");
  const resultWrongCount = $("resultWrongCount");
  const resultAccuracy = $("resultAccuracy");
  const resultMessageLarge = $("resultMessageLarge");
  const resultImg = $("resultImg");
  const resultContent = $("resultContent");

  // stamp
  const stamp = $("stamp");
  const stampMain = $("stampMain");
  const stampSub = $("stampSub");

  const restartQuizBtn = $("restartQuizBtn");
  const backToStartBtn = $("backToStartBtn");

  // teacher panel
  const teacherPanel = $("teacherPanel");
  const openTeacherBtn = $("openTeacherBtn");
  const closeTeacherBtn = $("closeTeacherBtn");
  const clearQuestionsBtn = $("clearQuestionsBtn");
  const resetDefaultBtn = $("resetDefaultBtn");
  const questionListContainer = $("questionListContainer");
  const questionInput = $("questionInput");
  const answer1Input = $("answer1Input");
  const answer2Input = $("answer2Input");
  const correctAnswerSelect = $("correctAnswerSelect");
  const addQuestionBtn = $("addQuestionBtn");

  const applyQuestionsBtn = $("applyQuestionsBtn"); // ✅ 업데이트 적용

  function showToast(text) {
    if (!toast) return;
    toast.textContent = text;
    toast.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove("show"), 850);
  }

  function setResult(text) { if (resultMessage) resultMessage.textContent = text; }

  function escapeHtml(s) {
    return String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  // ✅ 변경 플래그(Dirty) 관리
  const state = {
    questions: [],
    index: 0,
    correct: 0,
    wrong: 0,
    combo: 0,
    maxCombo: 0,
    trust: 100,
    isActive: false,
    hasAnswered: false,
    trolleyX: 0,
    speed: 8,
    raf: null,
    isDirty: false,
  };

  function setDirty(dirty) {
    state.isDirty = !!dirty;
    if (applyQuestionsBtn) applyQuestionsBtn.disabled = !state.isDirty;
  }

  // normalize
  function normalizeQuestion(q) {
    if (Array.isArray(q.options)) {
      const a1 = q.options[0] ?? "";
      const a2 = q.options[1] ?? "";
      const correct = (typeof q.answer === "number" && q.answer === 1) ? "right" : "left";
      return { question: q.question ?? "", answer1: a1, answer2: a2, correct };
    }
    return {
      question: q.question ?? "",
      answer1: q.answer1 ?? "",
      answer2: q.answer2 ?? "",
      correct: q.correct === "right" ? "right" : "left",
    };
  }
  function normalizeList(list) { return (Array.isArray(list) ? list : []).map(normalizeQuestion); }
  function saveQuestions(list) { localStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(list)); }

  function loadQuestions() {
    const raw = localStorage.getItem(QUIZ_STORAGE_KEY);
    if (!raw) {
      const fresh = normalizeList(defaultQuestions);
      saveQuestions(fresh);
      return fresh;
    }
    try {
      const parsed = JSON.parse(raw);
      const normalized = normalizeList(parsed);
      if (normalized.length === 0) throw new Error("empty");
      return normalized;
    } catch {
      const fresh = normalizeList(defaultQuestions);
      saveQuestions(fresh);
      return fresh;
    }
  }

  // focus
  function forceFocus() { try { document.body.focus(); } catch {} }

  // car direction
  let frontTimer = null;
  function setCarImage(which) { if (trolleyBody) trolleyBody.style.backgroundImage = CAR[which] || CAR.front; }
  function setCarTilt(deg) { if (trolleyBody) trolleyBody.style.transform = `rotate(${deg}deg)`; }
  function setCarDirection(dx) {
    if (!trolleyBody) return;
    if (dx < 0) { setCarImage("left"); setCarTilt(-2); }
    else if (dx > 0) { setCarImage("right"); setCarTilt(2); }
    clearTimeout(frontTimer);
    frontTimer = setTimeout(() => { setCarImage("front"); setCarTilt(0); }, 120);
  }

  const keys = { left:false, right:false };

  function updateStatsUI() {
    correctCountEl.textContent = String(state.correct);
    wrongCountEl.textContent = String(state.wrong);
    totalCountEl.textContent = String(state.questions.length);
    progressCountEl.textContent = `${state.index}/${state.questions.length}`;
  }

  function updateTrustUI() {
    state.trust = clamp(state.trust, 0, 100);
    trustValueEl.textContent = `${state.trust}%`;
    trustFillEl.style.transform = `scaleX(${(100 - state.trust) / 100})`;
  }

  function resetAnswerStyles() {
    answerBoxLeft.classList.remove("selected","correct","wrong");
    answerBoxRight.classList.remove("selected","correct","wrong");
  }

  function centerTrolley() {
    if (!gameBoard || !trolley) return;
    const w = gameBoard.getBoundingClientRect().width;
    state.trolleyX = w * 0.5;
    trolley.style.left = `${state.trolleyX}px`;
    setCarImage("front");
    setCarTilt(0);
  }

  function renderQuestion() {
    if (state.questions.length === 0) {
      setResult("문제가 없습니다. 선생님 모드에서 문제를 추가하세요.");
      nextBtn.style.display = "none";
      questionText.textContent = "문제가 없습니다.";
      answerTextLeft.textContent = "-";
      answerTextRight.textContent = "-";
      state.isActive = false;
      state.hasAnswered = true;
      return;
    }

    if (state.index >= state.questions.length) { showResultScreen(); return; }
    const q = state.questions[state.index];

    questionText.textContent = q.question;
    answerTextLeft.textContent = q.answer1;
    answerTextRight.textContent = q.answer2;

    resetAnswerStyles();
    state.hasAnswered = false;
    state.isActive = true;

    nextBtn.style.display = "none";
    setResult("A/D 또는 ←/→로 이동해서 선택하세요!");
    updateStatsUI();
    updateTrustUI();
    forceFocus();
  }

  function startGame() {
    startScreen.style.display = "none";
    resultScreen.style.display = "none";
    gameContainer.style.display = "block";

    state.questions = loadQuestions();
    state.index = 0;
    state.correct = 0;
    state.wrong = 0;
    state.combo = 0;
    state.maxCombo = 0;
    state.trust = 100;
    state.hasAnswered = false;
    state.isActive = true;

    // 새로 시작하면 "변경 없음" 상태로
    setDirty(false);

    centerTrolley();
    renderQuestion();

    if (state.raf) cancelAnimationFrame(state.raf);
    loop();
    forceFocus();
  }

  function showCombo(text, comboCount) {
    if (!comboPopup) return;

    comboPopup.textContent = text;
    comboPopup.classList.remove("show","lv1","lv2","lv3","lv4","boom","shake");

    let lv = 1;
    if (comboCount >= 7) lv = 4;
    else if (comboCount >= 4) lv = 3;
    else if (comboCount >= 2) lv = 2;

    comboPopup.classList.add("lv" + lv);
    comboPopup.classList.add("show");
    if (lv >= 3) comboPopup.classList.add("boom");
    else comboPopup.classList.add("shake");

    clearTimeout(showCombo._t);
    showCombo._t = setTimeout(() => {
      comboPopup.classList.remove("show","boom","shake");
    }, 650);
  }

  function finish(selected) {
    if (state.hasAnswered) return;
    state.hasAnswered = true;
    state.isActive = false;

    const q = state.questions[state.index];
    const isCorrect = (q.correct === selected);

    resetAnswerStyles();

    const chosenBox = selected === "left" ? answerBoxLeft : answerBoxRight;
    const otherBox = selected === "left" ? answerBoxRight : answerBoxLeft;
    chosenBox.classList.add("selected");

    if (isCorrect) {
      state.correct++;
      state.combo++;
      state.maxCombo = Math.max(state.maxCombo, state.combo);
      state.trust += 2 + Math.min(3, state.combo - 1);

      setResult("정답! Enter/Space 또는 버튼으로 다음 문제");
      showToast("정답! ✅");
      if (state.combo >= 2) showCombo(`COMBO x${state.combo}! ⚡`, state.combo);

      chosenBox.classList.add("correct");
      otherBox.classList.add("wrong");
    } else {
      state.wrong++;
      if (state.combo >= 2) showCombo("콤보 끊김! 💥", 1);
      state.combo = 0;
      state.trust -= 8;

      setResult("오답! Enter/Space 또는 버튼으로 다음 문제");
      showToast("오답! ❌");

      chosenBox.classList.add("wrong");
      otherBox.classList.add("correct");
    }

    updateStatsUI();
    updateTrustUI();

    setCarImage("front");
    setCarTilt(0);

    nextBtn.style.display = "inline-flex";
    forceFocus();
  }

  function detectSelection() {
    if (!gameBoard) return;
    const w = gameBoard.getBoundingClientRect().width;
    const leftZoneMax = w * 0.28;
    const rightZoneMin = w * 0.72;

    if (state.trolleyX <= leftZoneMax) finish("left");
    else if (state.trolleyX >= rightZoneMin) finish("right");
  }

  function move() {
    if (!state.isActive || state.hasAnswered || !gameBoard || !trolley) return;

    const w = gameBoard.getBoundingClientRect().width;

    const carHalf = 75;
    const leftBoundary = carHalf;
    const rightBoundary = w - carHalf;

    let dx = 0;
    if (keys.left) dx -= state.speed;
    if (keys.right) dx += state.speed;

    if (dx !== 0) {
      state.trolleyX = clamp(state.trolleyX + dx, leftBoundary, rightBoundary);
      trolley.style.left = `${state.trolleyX}px`;
      setCarDirection(dx);
      detectSelection();
    }
  }

  function loop() {
    if (state.isActive) {
      move();
      state.raf = requestAnimationFrame(loop);
    } else {
      state.raf = null;
    }
  }

  function nextQuestion() {
    state.index += 1;
    if (state.index >= state.questions.length) { showResultScreen(); return; }
    centerTrolley();
    renderQuestion();
    if (!state.raf) loop();
  }

  function playStamp(tier) {
    if (!stamp || !stampMain || !stampSub) return;

    const conf = STAMP_STYLE[tier] || STAMP_STYLE.good;
    stampMain.textContent = conf.main;
    stampSub.textContent = conf.sub;

    stamp.style.borderColor = conf.color;
    stampMain.style.color = conf.color;
    stampSub.style.color = conf.color;

    stamp.classList.remove("stamp-in", "stamp-ink");
    stamp.style.display = "block";
    stamp.style.opacity = "0";

    if (resultContent) {
      resultContent.classList.remove("impact");
      void resultContent.offsetWidth;
      resultContent.classList.add("impact");
    }

    void stamp.offsetWidth;
    stamp.classList.add("stamp-in");
    setTimeout(() => stamp.classList.add("stamp-ink"), 520);
  }

  function showResultScreen() {
    state.isActive = false;
    state.hasAnswered = true;

    gameContainer.style.display = "none";
    resultScreen.style.display = "flex";

    const total = state.questions.length;
    const correct = state.correct;
    const wrong = state.wrong;
    const acc = total ? Math.round((correct / total) * 100) : 0;

    resultTotalCount.textContent = String(total);
    resultCorrectCount.textContent = String(correct);
    resultWrongCount.textContent = String(wrong);
    resultAccuracy.textContent = `${acc}%`;

    let tier = "good";
    if (acc === 100 && state.trust >= 95) tier = "perfect";
    else if (acc >= 80 && state.trust >= 70) tier = "great";
    else if (acc >= 50) tier = "good";
    else tier = "bad";

    if (resultImg) resultImg.src = AI_RESULT_IMG[tier];

    if (tier === "perfect") {
      resultMessageLarge.textContent = `상용화에 대성공했습니다! ✅ (최고 콤보: x${state.maxCombo})`;
    } else if (tier === "great") {
      resultMessageLarge.textContent = `테스트에 통과했습니다! 🎉 (최고 콤보: x${state.maxCombo})`;
    } else if (tier === "good") {
      resultMessageLarge.textContent = `조건부 통과! 개선 후 재시험 권장 🔧 (최고 콤보: x${state.maxCombo})`;
    } else {
      resultMessageLarge.textContent = `상용화에 실패했습니다… ❌ (최고 콤보: x${state.maxCombo})`;
    }

    playStamp(tier);
    forceFocus();
  }

  // ✅ 업데이트 적용: 최신 문제로 "처음부터 다시 시작"
  function applyQuestionsAndRestart() {
    if (!state.isDirty) return;

    const ok = confirm("업데이트를 적용하면 게임이 처음부터 다시 시작돼요. 적용할까요?");
    if (!ok) return;

    state.questions = loadQuestions();

    state.index = 0;
    state.correct = 0;
    state.wrong = 0;
    state.combo = 0;
    state.maxCombo = 0;
    state.trust = 100;
    state.hasAnswered = false;
    state.isActive = true;

    nextBtn.style.display = "none";
    resetAnswerStyles();
    updateStatsUI();
    updateTrustUI();
    centerTrolley();
    renderQuestion();

    teacherPanel.style.display = "none";
    showToast("업데이트 적용 완료! 새 테스트 시작 ✅");
    forceFocus();

    if (!state.raf) loop();

    // ✅ 적용 끝 -> 다시 비활성화
    setDirty(false);
  }

  // teacher mode
  function renderTeacherList() {
    if (!questionListContainer) return;
    questionListContainer.innerHTML = "";

    state.questions.forEach((q, idx) => {
      const el = document.createElement("div");
      el.className = "question-item";
      el.innerHTML = `
        <div class="q-title">${idx+1}. ${escapeHtml(q.question)}</div>
        <div class="q-opts">
          <span class="${q.correct === "left" ? "good":""}">L: ${escapeHtml(q.answer1)}</span>
          <span class="${q.correct === "right" ? "good":""}">R: ${escapeHtml(q.answer2)}</span>
        </div>
        <button class="q-del" data-idx="${idx}">삭제</button>
      `;
      questionListContainer.appendChild(el);
    });

    questionListContainer.querySelectorAll(".q-del").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-idx"));
        state.questions.splice(idx, 1);
        saveQuestions(state.questions);
        renderTeacherList();
        updateStatsUI();
        showToast("삭제 완료");
        setDirty(true); // ✅ 변경됨
      });
    });
  }

  function openTeacher() {
    teacherPanel.style.display = "block";
    // 선생님 모드 열면 "편집용"으로 최신을 로드해서 보여주기
    state.questions = loadQuestions();
    updateStatsUI();
    renderTeacherList();
  }
  function closeTeacher() { teacherPanel.style.display = "none"; }

  function addQuestion() {
    const q = questionInput.value.trim();
    const a1 = answer1Input.value.trim();
    const a2 = answer2Input.value.trim();
    const correct = (correctAnswerSelect.value === "right") ? "right" : "left";
    if (!q || !a1 || !a2) { alert("문제/보기 2개를 모두 입력해주세요."); return; }

    state.questions.push({ question: q, answer1: a1, answer2: a2, correct });
    saveQuestions(state.questions);

    questionInput.value = "";
    answer1Input.value = "";
    answer2Input.value = "";
    correctAnswerSelect.value = "left";

    renderTeacherList();
    showToast("문제 추가 완료!");
    setDirty(true); // ✅ 변경됨
  }

  function clearAll() {
    if (!confirm("정말 모든 문제를 삭제할까요?")) return;
    state.questions = [];
    saveQuestions(state.questions);
    renderTeacherList();
    updateStatsUI();
    showToast("전체 삭제 완료");
    setDirty(true); // ✅ 변경됨
  }

  function resetDefault() {
    const fresh = normalizeList(defaultQuestions);
    state.questions = fresh;
    saveQuestions(fresh);
    renderTeacherList();
    updateStatsUI();
    showToast("기본 문제로 복원!");
    setDirty(true); // ✅ 변경됨
  }

  // input
  function onKeyDown(e) {
    const k = e.key;
    if (k === "ArrowLeft" || k === "ArrowRight" || k === " " || k === "Spacebar") e.preventDefault();

    if (!state.hasAnswered && state.isActive) {
      if (k === "ArrowLeft" || k === "a" || k === "A") keys.left = true;
      if (k === "ArrowRight" || k === "d" || k === "D") keys.right = true;
    }

    if (state.hasAnswered && (k === "Enter" || k === " " || k === "Spacebar")) {
      e.preventDefault();
      nextQuestion();
    }
  }

  function onKeyUp(e) {
    const k = e.key;
    if (k === "ArrowLeft" || k === "a" || k === "A") keys.left = false;
    if (k === "ArrowRight" || k === "d" || k === "D") keys.right = false;

    clearTimeout(frontTimer);
    frontTimer = setTimeout(() => { setCarImage("front"); setCarTilt(0); }, 90);
  }

  function bind() {
    startGameBtn.addEventListener("click", startGame);
    nextBtn.addEventListener("click", nextQuestion);

    document.addEventListener("mousedown", forceFocus);
    window.addEventListener("keydown", onKeyDown, { passive:false });
    window.addEventListener("keyup", onKeyUp);

    answerBoxLeft.addEventListener("click", () => !state.hasAnswered && finish("left"));
    answerBoxRight.addEventListener("click", () => !state.hasAnswered && finish("right"));

    restartQuizBtn.addEventListener("click", startGame);
    backToStartBtn.addEventListener("click", () => {
      resultScreen.style.display = "none";
      gameContainer.style.display = "none";
      startScreen.style.display = "flex";
      state.isActive = false;
      state.hasAnswered = true;
      if (state.raf) cancelAnimationFrame(state.raf);
      state.raf = null;

      if (stamp) {
        stamp.classList.remove("stamp-in","stamp-ink");
        stamp.style.display = "none";
      }
      if (resultContent) resultContent.classList.remove("impact");
    });

    openTeacherBtn.addEventListener("click", openTeacher);
    closeTeacherBtn.addEventListener("click", closeTeacher);
    addQuestionBtn.addEventListener("click", addQuestion);
    clearQuestionsBtn.addEventListener("click", clearAll);
    resetDefaultBtn.addEventListener("click", resetDefault);

    if (applyQuestionsBtn) applyQuestionsBtn.addEventListener("click", applyQuestionsAndRestart);

    window.addEventListener("resize", () => {
      if (gameContainer.style.display !== "none") centerTrolley();
    });
  }

  function init() {
    state.questions = loadQuestions();
    updateStatsUI();
    updateTrustUI();

    startScreen.style.display = "flex";
    gameContainer.style.display = "none";
    resultScreen.style.display = "none";

    setCarImage("front");
    setCarTilt(0);

    setDirty(false); // ✅ 처음에는 비활성화

    bind();
    forceFocus();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
