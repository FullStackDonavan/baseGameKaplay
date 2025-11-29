
import { showDialogueBox, hideDialogueBox } from "../ui/dialogueBox";
import { showGuessBox, hideGuessBox } from "../ui/guessBox";

export function displayDialogue(text, onDisplayEnd) {
  showDialogueBox("");
  let index = 0;
  let currentText = "";
  const intervalRef = setInterval(() => {
    if (index < text.length) {
      currentText += text[index];
      showDialogueBox(currentText);
      index++;
      return;
    }
    clearInterval(intervalRef);
  }, 1);

  const closeBtn = document.getElementById("close");
  function onCloseBtnClick() {
    onDisplayEnd();
    hideDialogueBox();
    clearInterval(intervalRef);
    closeBtn.removeEventListener("click", onCloseBtnClick);
  }
  closeBtn.addEventListener("click", onCloseBtnClick);
  addEventListener("keypress", (key) => {
    if (key.code === "Enter") {
      closeBtn.click();
    }
  });
}


export function displayGuessVerse(verseWithBlank, correctWord, callback) {
  showDialogueBox(verseWithBlank);
  const feedback = document.getElementById("feedback");
  const submit = document.getElementById("submit-guess");
  const closeBtn = document.getElementById("close");
  const guessBox = document.getElementById("guess-box");
  const input = document.getElementById("guess-input");

  function cleanup() {
    submit.removeEventListener("click", onSubmit);
    closeBtn.removeEventListener("click", onClose);
    input.disabled = false;
    submit.disabled = false;
  }

  function onSubmit() {
    const guess = input.value.trim();
    if (guess.toLowerCase() === correctWord.toLowerCase()) {
      feedback.innerText = "✅ Correct!";
      feedback.style.color = "green";
      input.disabled = true;
      submit.disabled = true;
      setTimeout(() => {
        hideDialogueBox();
        hideGuessBox();
        cleanup();
        if (callback) callback(true);
      }, 1000);
    } else {
      feedback.innerText = "❌ Try again.";
      feedback.style.color = "red";
      if (callback) callback(false);
    }
  }

  function onClose() {
    hideDialogueBox();
    hideGuessBox();
    cleanup();
    if (callback) callback(false);
  }

  showGuessBox(verseWithBlank, () => {}); // Just to show the box, we handle submit here
  submit.addEventListener("click", onSubmit);
  closeBtn.addEventListener("click", onClose);
}
