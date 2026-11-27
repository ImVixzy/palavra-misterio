const ROUND_TIME = 120;

    const WORDS = [
      { word: "FASE",   hint: "Deslocamento da onda no tempo",          explanation: "Parâmetro do sinal que indica o atraso da onda (medido em graus)." },
      { word: "RUIDO",  hint: "Perturbação indesejada no sinal",        explanation: "Sinal indesejado que se junta ao sinal útil e piora a comunicação." },
      { word: "BANDA",  hint: "Gama de frequências do canal",           explanation: "Intervalo de frequências que o canal consegue transmitir." },
      { word: "TRAMA",  hint: "Unidade de dados na camada 2",           explanation: "Estrutura de dados usada para enviar informação entre equipamentos." },
      { word: "SINAL",  hint: "Onda que transporta a informação",       explanation: "Representação física dos dados que viaja pelo meio de transmissão." },
      { word: "CANAL",  hint: "Meio por onde os dados passam",          explanation: "Caminho físico ou lógico usado para transmitir a informação." },
      { word: "ONDA",   hint: "Forma do sinal elétrico ou ótico",       explanation: "Representação gráfica do sinal ao longo do tempo." },
      { word: "PERDA",  hint: "Diminuição da potência do sinal",        explanation: "Redução da força do sinal durante a propagação (atenuação)." },
      { word: "MODEM",  hint: "Equipamento que modula e desmodula",     explanation: "Dispositivo que converte sinais digitais em analógicos e vice-versa." },
      { word: "FIBRA",  hint: "Cabo que usa luz para transmitir",       explanation: "Meio de transmissão ótico de alta capacidade e baixa atenuação." }
    ];

    const MAX_ATTEMPTS = 6;

    const ICON_ON  = `<path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>`;
    const ICON_OFF = `<path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>`;

    let currentRound = 0;
    let currentWord = "";
    let currentHint = "";
    let currentExplanation = "";
    let attempts = [];
    let currentGuess = "";
    let gameOver = false;
    let timeLeft = ROUND_TIME;
    let timerInterval = null;
    let musicEnabled = false;
    let musicVolume = 0.10;

    const audio = document.getElementById("bg-music");
    const sfxClick = document.getElementById("sfx-click");
    const sfxCheer = document.getElementById("sfx-cheer");
    const boardEl = document.getElementById("board");
    const keyboardEl = document.getElementById("keyboard");
    const hintTextEl = document.getElementById("hint-text");
    const roundLabelEl = document.getElementById("round-label");
    const attemptsLeftEl = document.getElementById("attempts-left");
    const progressFillEl = document.getElementById("progress-fill");
    const timerBoxEl = document.getElementById("timer-box");
    const messageEl = document.getElementById("message");
    const overlayEl = document.getElementById("overlay");
    const modalTitleEl = document.getElementById("modal-title");
    const modalWordEl = document.getElementById("modal-word");
    const modalExplanationEl = document.getElementById("modal-explanation");
    const nextBtn = document.getElementById("next-btn");
    const musicToggleBtn = document.getElementById("music-toggle");
    const volumeSlider = document.getElementById("volume-slider");
    const speakerIcon = document.getElementById("speaker-icon");

    const KEYS = [
      ["Q","W","E","R","T","Y","U","I","O","P"],
      ["A","S","D","F","G","H","J","K","L"],
      ["ENTER","Z","X","C","V","B","N","M","⌫"]
    ];

    // ===== MÚSICA =====
    audio.volume = musicVolume; // 10% inicial

    function updateSpeakerIcon() {
      speakerIcon.innerHTML = musicEnabled ? ICON_ON : ICON_OFF;
      musicToggleBtn.classList.toggle("muted", !musicEnabled);
      musicToggleBtn.classList.toggle("active", musicEnabled);
    }

    function playMusic() {
      if (!musicEnabled) return;
      audio.play().catch(() => {});
    }

    function pauseMusic() {
      audio.pause();
    }

    function playClick() {
      try {
        sfxClick.currentTime = 0;
        sfxClick.volume = 0.45;
        sfxClick.play().catch(() => {});
      } catch(e) {}
    }

    function playCheer() {
      try {
        sfxCheer.currentTime = 0;
        sfxCheer.volume = 0.7;
        sfxCheer.play().catch(() => {});
      } catch(e) {}
    }

    function toggleMusic() {
      musicEnabled = !musicEnabled;
      updateSpeakerIcon();
      if (musicEnabled) {
        playMusic();
        showMessage("Música ligada");
      } else {
        pauseMusic();
        showMessage("Música desligada");
      }
    }

    musicToggleBtn.addEventListener("click", toggleMusic);

    volumeSlider.addEventListener("input", (e) => {
      musicVolume = parseInt(e.target.value, 10) / 100;
      audio.volume = musicVolume;
    });

    // Controlo mais estável da barra de volume
    const musicWrapper = document.querySelector(".music-wrapper");
    const volumePanel = document.querySelector(".volume-panel");
    let hideTimeout = null;

    function showVolumePanel() {
      clearTimeout(hideTimeout);
      volumePanel.classList.add("open");
    }

    function hideVolumePanel() {
      hideTimeout = setTimeout(() => {
        volumePanel.classList.remove("open");
      }, 400); // espera 400ms antes de esconder
    }

    musicWrapper.addEventListener("mouseenter", showVolumePanel);
    musicWrapper.addEventListener("mouseleave", hideVolumePanel);
    volumePanel.addEventListener("mouseenter", showVolumePanel);
    volumePanel.addEventListener("mouseleave", hideVolumePanel);

    // ===== TIMER =====
    function startTimer() {
      clearInterval(timerInterval);
      timeLeft = ROUND_TIME;
      updateTimerDisplay();
      timerInterval = setInterval(() => {
        timeLeft--;
        updateTimerDisplay();
        if (timeLeft <= 0) {
          clearInterval(timerInterval);
          timeUp();
        }
      }, 1000);
    }

    function stopTimer() { clearInterval(timerInterval); }

    function updateTimerDisplay() {
      const min = Math.floor(timeLeft / 60);
      const sec = timeLeft % 60;
      timerBoxEl.textContent = `${min}:${sec.toString().padStart(2, "0")}`;
      timerBoxEl.classList.remove("warning", "danger");
      if (timeLeft <= 15) timerBoxEl.classList.add("danger");
      else if (timeLeft <= 30) timerBoxEl.classList.add("warning");
    }

    function timeUp() {
      if (gameOver) return;
      gameOver = true;
      pauseMusic();
      showRoundResult(false, true);
    }

    // ===== JOGO =====
    function initKeyboard() {
      keyboardEl.innerHTML = "";
      KEYS.forEach(row => {
        const rowEl = document.createElement("div");
        rowEl.className = "kb-row";
        row.forEach(key => {
          const keyEl = document.createElement("button");
          keyEl.className = "key" + (key === "ENTER" || key === "⌫" ? " wide" : "");
          keyEl.textContent = key;
          keyEl.dataset.key = key;
          keyEl.addEventListener("click", () => handleKey(key));
          rowEl.appendChild(keyEl);
        });
        keyboardEl.appendChild(rowEl);
      });
    }

    function createBoard() {
      boardEl.innerHTML = "";
      const len = currentWord.length;
      for (let i = 0; i < MAX_ATTEMPTS; i++) {
        const row = document.createElement("div");
        row.className = "row";
        for (let j = 0; j < len; j++) {
          const tile = document.createElement("div");
          tile.className = "tile";
          row.appendChild(tile);
        }
        boardEl.appendChild(row);
      }
    }

    function startRound() {
      if (currentRound >= WORDS.length) {
        showFinalScreen();
        return;
      }

      const data = WORDS[currentRound];
      currentWord = data.word.toUpperCase();
      currentHint = data.hint;
      currentExplanation = data.explanation;
      attempts = [];
      currentGuess = "";
      gameOver = false;

      hintTextEl.textContent = currentHint;
      roundLabelEl.textContent = `Ronda ${currentRound + 1} / ${WORDS.length}`;
      attemptsLeftEl.textContent = `${MAX_ATTEMPTS} tent.`;
      progressFillEl.style.width = `${((currentRound + 1) / WORDS.length) * 100}%`;

      createBoard();
      resetKeyboardColors();
      overlayEl.classList.remove("show");
      startTimer();
      if (musicEnabled) playMusic();
    }

    function resetKeyboardColors() {
      document.querySelectorAll(".key").forEach(k => k.classList.remove("correct", "present", "absent"));
    }

    function handleKey(key) {
      if (gameOver) return;
      if (key === "ENTER") {
        submitGuess();
      } else if (key === "⌫") {
        if (currentGuess.length > 0) {
          playClick();
          currentGuess = currentGuess.slice(0, -1);
          updateCurrentRow();
        }
      } else if (/^[A-Z]$/.test(key) && currentGuess.length < currentWord.length) {
        playClick();
        currentGuess += key;
        updateCurrentRow();
      }
    }

    function updateCurrentRow() {
      const row = boardEl.children[attempts.length];
      if (!row) return;
      for (let i = 0; i < currentWord.length; i++) {
        const tile = row.children[i];
        const letter = currentGuess[i] || "";
        tile.textContent = letter;
        tile.classList.toggle("filled", !!letter);
      }
    }

    function submitGuess() {
      if (currentGuess.length !== currentWord.length) {
        showMessage("Palavra incompleta");
        return;
      }

      const guess = currentGuess.toUpperCase();
      attempts.push(guess);
      const result = evaluateGuess(guess, currentWord);
      const row = boardEl.children[attempts.length - 1];

      result.forEach((status, i) => {
        row.children[i].classList.remove("filled");
        row.children[i].classList.add(status);
        updateKeyColor(guess[i], status);
      });

      attemptsLeftEl.textContent = `${MAX_ATTEMPTS - attempts.length} tent.`;

      if (guess === currentWord) {
        gameOver = true;
        stopTimer();
        pauseMusic();
        playCheer();
        setTimeout(() => showRoundResult(true), 500);
      } else if (attempts.length >= MAX_ATTEMPTS) {
        gameOver = true;
        stopTimer();
        pauseMusic();
        setTimeout(() => showRoundResult(false), 500);
      } else {
        currentGuess = "";
      }
    }

    function evaluateGuess(guess, target) {
      const result = Array(guess.length).fill("absent");
      const used = Array(target.length).fill(false);
      for (let i = 0; i < guess.length; i++) {
        if (guess[i] === target[i]) {
          result[i] = "correct";
          used[i] = true;
        }
      }
      for (let i = 0; i < guess.length; i++) {
        if (result[i] === "correct") continue;
        for (let j = 0; j < target.length; j++) {
          if (!used[j] && guess[i] === target[j]) {
            result[i] = "present";
            used[j] = true;
            break;
          }
        }
      }
      return result;
    }

    function updateKeyColor(letter, status) {
      const key = document.querySelector(`.key[data-key="${letter}"]`);
      if (!key) return;
      if (status === "correct") {
        key.classList.remove("present", "absent");
        key.classList.add("correct");
      } else if (status === "present" && !key.classList.contains("correct")) {
        key.classList.remove("absent");
        key.classList.add("present");
      } else if (status === "absent" && !key.classList.contains("correct") && !key.classList.contains("present")) {
        key.classList.add("absent");
      }
    }

    function showRoundResult(won, timedOut = false) {
      modalTitleEl.textContent = timedOut ? "Tempo esgotado!" : (won ? "Acertaste!" : "Não foi desta...");
      modalWordEl.textContent = currentWord;
      modalExplanationEl.textContent = currentExplanation;
      nextBtn.textContent = currentRound + 1 >= WORDS.length ? "Ver Resultado Final" : "Próxima Ronda";
      overlayEl.classList.add("show");
    }

    function showFinalScreen() {
      stopTimer();
      pauseMusic();
      modalTitleEl.textContent = "Jogo Concluído!";
      modalWordEl.textContent = "10 / 10";
      modalExplanationEl.innerHTML = `Completaste todas as rondas do <strong>Palavra Mistério</strong>.<br><br>
        UFCD 6127 – Redes – Comunicação de dados<br>
        Disciplina: AC · Autor: Renato Ribeiro · AERT3`;
      nextBtn.textContent = "Jogar Novamente";
      nextBtn.onclick = () => {
        currentRound = 0;
        startRound();
      };
      overlayEl.classList.add("show");
    }

    nextBtn.addEventListener("click", () => {
      if (currentRound + 1 >= WORDS.length) showFinalScreen();
      else {
        currentRound++;
        startRound();
      }
    });

    function showMessage(text) {
      messageEl.textContent = text;
      messageEl.classList.add("show");
      setTimeout(() => messageEl.classList.remove("show"), 1400);
    }

    document.addEventListener("keydown", (e) => {
      if (overlayEl.classList.contains("show")) return;
      const key = e.key.toUpperCase();
      if (key === "ENTER") handleKey("ENTER");
      else if (key === "BACKSPACE") handleKey("⌫");
      else if (/^[A-Z]$/.test(key)) handleKey(key);
    });

    // Iniciar
    initKeyboard();
    updateSpeakerIcon();
    startRound();