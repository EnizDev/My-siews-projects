let playerX = "X";
let playerO = "O";
let currPlayer = playerX;

let gameBoard = ["", "", "", "", "", "", "", "", ""];
let gameCells;

const cellColors = [
  "#c28489",
  "#2a9d8f",
  "#e76f51",
  "#eb8837",
  "#9b5de5",
  "#00bbf9",
  "#ff006e",
  "#8338ec",
  "#3a86ff",
];

let winningConditions = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

let restartGameButton;
let gameOver = false;
let playerXName = "";
let playerOName = "";

window.onload = function () {
  const gameForm = document.getElementById("game-form");
  const gameScreen = document.getElementById("game-screen");

  gameForm.addEventListener("submit", function (e) {
    e.preventDefault();

    playerXName = document.getElementById("player-x").value;
    playerOName = document.getElementById("player-o").value;

    gameForm.style.display = "none";
    gameScreen.style.display = "block";
    updateStatus();
  });

  gameCells = document.querySelectorAll(".cell");
  for (let cell of gameCells) {
    cell.addEventListener("click", placeCell);
  }

  restartGameButton = document.getElementById("restart-btn");
  restartGameButton.addEventListener("click", restartGame);
};

function placeCell(e) {
  if (gameOver) return;

  const index = parseInt(this.getAttribute("data-index"));

  if (gameBoard[index] !== "") return;

  gameBoard[index] = currPlayer;
  this.innerText = currPlayer;

  this.style.backgroundColor = cellColors[index];
  this.style.color = "#ffffff";

  if (checkWinner()) {
    const winner = currPlayer === playerX ? playerXName : playerOName;
    document.getElementById("status-message").textContent =
      `${winner} (${currPlayer}) Wins! 🎉`;
    gameOver = true;
    return;
  }

  if (gameBoard.every((cell) => cell !== "")) {
    document.getElementById("status-message").textContent = "It's a Draw! 🤝";
    gameOver = true;
    return;
  }

  currPlayer = currPlayer === playerX ? playerO : playerX;
  updateStatus();
}

function checkWinner() {
  for (let winCondition of winningConditions) {
    let a = gameBoard[winCondition[0]];
    let b = gameBoard[winCondition[1]];
    let c = gameBoard[winCondition[2]];

    if (a === b && b === c && a !== "") {
      for (let index of winCondition) {
        gameCells[index].classList.add("winning-game-cell");
      }
      return true;
    }
  }
  return false;
}

function restartGame() {
  gameOver = false;
  currPlayer = playerX;
  gameBoard = ["", "", "", "", "", "", "", "", ""];

  for (let cell of gameCells) {
    cell.innerText = "";
    cell.style.backgroundColor = "";
    cell.style.color = "";
    cell.classList.remove("winning-game-cell");
  }

  updateStatus();
}

function updateStatus() {
  const statusMessage = document.getElementById("status-message");
  const currentName = currPlayer === playerX ? playerXName : playerOName;
  statusMessage.textContent = `${currentName}'s Turn (${currPlayer})`;
}
