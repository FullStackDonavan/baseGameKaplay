// src/ui/dialogueBox.js
export function showDialogueBox(text) {
  const dialogueUI = document.getElementById("textbox-container");
  const dialogue = document.getElementById("dialogue");
  dialogueUI.style.display = "block";
  dialogue.innerHTML = text;
}

export function hideDialogueBox() {
  const dialogueUI = document.getElementById("textbox-container");
  const dialogue = document.getElementById("dialogue");
  dialogueUI.style.display = "none";
  dialogue.innerHTML = "";
}
