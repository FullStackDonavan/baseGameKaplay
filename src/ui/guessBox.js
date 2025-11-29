// src/ui/guessBox.js
export function showGuessBox(verse, onSubmit) {
  const guessBox = document.getElementById("guess-box");
  const input = document.getElementById("guess-input");
  const feedback = document.getElementById("feedback");
  const submit = document.getElementById("submit-guess");
  guessBox.style.display = "block";
  feedback.innerText = "";
  input.value = "";
  input.focus();
  submit.onclick = () => {
    onSubmit(input.value.trim());
  };
}

export function hideGuessBox() {
  const guessBox = document.getElementById("guess-box");
  guessBox.style.display = "none";
}
