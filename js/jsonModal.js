import { convertToJson } from './convertToJson.js';

const viewBtn = document.getElementById('view-json-btn');
const modal = document.getElementById('json-modal');
const output = document.getElementById('json-output');
const downloadBtn = document.getElementById('download-json-btn');
const shareBtn = document.getElementById('share-json-btn');
const closeBtn = document.getElementById('close-json-btn');
let currentJson = "";

viewBtn.addEventListener('click', openModal);

function openModal() {
  currentJson = convertToJson();
  if (!currentJson) return;
  output.textContent = currentJson;
  modal.classList.remove('hidden');
}

function closeModal() {
  modal.classList.add('hidden');
}

closeBtn.onclick = closeModal;

modal.addEventListener('click', e => {
  if (e.target === modal) closeModal();
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
});

downloadBtn.onclick = () => {
  const blob = new Blob([currentJson], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");

  a.href = url;
  a.download = "notes-window.json";
  a.click();
  URL.revokeObjectURL(url);
};

shareBtn.onclick = async () => {
  if (!navigator.share) {
    alert("Sharing not supported on this device.");
    return;
  }
  try {
    await navigator.share({
      title: "Notes Window JSON",
      text: currentJson
    });
  } catch (err) {
    console.log("Share cancelled");
  }
};