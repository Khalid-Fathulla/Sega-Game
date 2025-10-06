console.clear();
const cells = Array.from(document.querySelectorAll(".cell"));
const gameBoard = document.getElementById("gameBoard");
const restartButton = document.getElementById("restartButton");
const status = document.getElementById("status");
const resetScoresBtn = document.getElementById("resetScores");
const scoreXEl = document.getElementById("scoreX");
const scoreOEl = document.getElementById("scoreO");
const scoreTiesEl = document.getElementById("scoreTies");

let currentTurn = "X";

const initialPieces = {
  X: ["X1", "X2", "X3"],
  O: ["O1", "O2", "O3"],
};
const movedPieces = {
  X: new Set(),
  O: new Set(),
};

let scores = { X: 0, O: 0, T: 0 };

// === تعديل: حفظ نقاط كل لاعب في مفتاح منفصل حسب الدور ===
function loadScores() {
  try {
    const rawX = localStorage.getItem("xoScores_X");
    const rawO = localStorage.getItem("xoScores_O");
    const rawT = localStorage.getItem("xoScores_T");

    scores.X = rawX ? JSON.parse(rawX) : 0;
    scores.O = rawO ? JSON.parse(rawO) : 0;
    scores.T = rawT ? JSON.parse(rawT) : 0;
  } catch (e) {
    scores = { X: 0, O: 0, T: 0 };
  }
  updateScoreboardUI();
}

function saveScores() {
  localStorage.setItem("xoScores_X", JSON.stringify(scores.X));
  localStorage.setItem("xoScores_O", JSON.stringify(scores.O));
  localStorage.setItem("xoScores_T", JSON.stringify(scores.T));
}
// ==========================================================

function updateScoreboardUI() {
  if (scoreXEl) scoreXEl.textContent = String(scores.X);
  if (scoreOEl) scoreOEl.textContent = String(scores.O);
  if (scoreTiesEl) scoreTiesEl.textContent = String(scores.T);
}

function addWin(player) {
  if (player === "X") scores.X++;
  else scores.O++;
  saveScores();
  updateScoreboardUI();
}

function addTie() {
  scores.T++;
  saveScores();
  updateScoreboardUI();
}

function updateStatus(text) {
  if (status) status.textContent = text;
}

function clearSelection() {
  cells.forEach((c) => c.classList.remove("selected"));
}

function boardArray() {
  return cells.map((c) => (c.textContent ? c.textContent.trim() : ""));
}

let selectedCell = null;

cells.forEach((cell, idx) => {
  cell.dataset.index = String(idx);

  cell.addEventListener("click", () => {
    const content = cell.textContent.trim();

    if (content === "X" || content === "O") {
      if (content !== currentTurn) {
        return;
      }

      if (selectedCell === cell) {
        cell.classList.remove("selected");
        selectedCell = null;
        updateStatus(`Turn: ${currentTurn}`);
      } else {
        clearSelection();
        cell.classList.add("selected");
        selectedCell = cell;
        updateStatus(`${currentTurn} selected`);
      }
      return;
    }

    if (content === "") {
      if (!selectedCell) return;
      if (selectedCell.textContent.trim() !== currentTurn) return;

      const pieceId = selectedCell.dataset.pieceId;
      cell.textContent = currentTurn;
      if (pieceId) cell.dataset.pieceId = pieceId;
      selectedCell.textContent = "";
      delete selectedCell.dataset.pieceId;

      if (pieceId) movedPieces[currentTurn].add(pieceId);

      clearSelection();
      selectedCell = null;

      checkWinnerOrTie();

      if (!gameOver) {
        currentTurn = currentTurn === "X" ? "O" : "X";
        updateStatus(`Turn: ${currentTurn}`);
      }
      return;
    }
  });

  cell.addEventListener("mouseover", () => {
    if (!cell.classList.contains("winner")) cell.style.backgroundColor = "#f1f5f9";
  });
  cell.addEventListener("mouseout", () => {
    if (!cell.classList.contains("winner")) cell.style.backgroundColor = "";
  });
});

let gameOver = false;

function checkWinnerOrTie() {
  const winningCombinations = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];

  const board = boardArray();

  for (const combination of winningCombinations) {
    const [a, b, c] = combination;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      const player = board[a];
      const required = initialPieces[player];
      const movedSet = movedPieces[player];
      const allMoved = required.every((id) => movedSet.has(id));

      if (!allMoved) {
        updateStatus(`${player} has 3 in a row but must move all pieces at least once to win`);
        return;
      }

      gameOver = true;
      combination.forEach((i) => {
        cells[i].classList.add("winner");
      });
      updateStatus(`${player} is the winner`);
      addWin(player);
      return;
    }
  }

  if (board.every((c) => c !== "")) {
    gameOver = true;
    addTie();
    updateStatus("It's a tie");
  }
}

restartButton.addEventListener("click", () => {
  const layout = ["O", "O", "O", "", "", "", "X", "X", "X"];
  const pieces = {
    0: "O1",
    1: "O2",
    2: "O3",
    6: "X1",
    7: "X2",
    8: "X3",
  };

  cells.forEach((cell, idx) => {
    cell.textContent = layout[idx];
    if (pieces[idx]) cell.dataset.pieceId = pieces[idx];
    else delete cell.dataset.pieceId;
    cell.classList.remove("winner", "selected");
    cell.style.pointerEvents = "";
    cell.style.backgroundColor = "";
  });

  movedPieces.X.clear();
  movedPieces.O.clear();

  currentTurn = "X";
  gameOver = false;
  updateStatus("Turn: X");
  console.clear();
});

if (resetScoresBtn) {
  resetScoresBtn.addEventListener("click", () => {
    scores = { X: 0, O: 0, T: 0 };
    saveScores();
    updateScoreboardUI();
  });
}

loadScores();

updateStatus(`Turn: ${currentTurn}`);
console.log("Game initialized.");
