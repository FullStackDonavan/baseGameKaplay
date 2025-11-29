// src/camera/cameraManager.js
export function updateCamera(k, player) {
  k.camPos(player.worldPos().x, player.worldPos().y - 100);
}

export function setupCameraResize(k, setCamScale) {
  k.onResize(() => setCamScale(k));
}
