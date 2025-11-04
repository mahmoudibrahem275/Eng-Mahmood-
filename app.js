// Edit to your server endpoint
const SERVER_URL = "http://127.0.0.1:5000/analyze";
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.fade-in').forEach((el, i) => { el.style.animationDelay = (i * 120) + 'ms'; });
  if (document.body.dataset.page === 'home') playWelcomeSpeech();
});
function playWelcomeSpeech() {
  const text = "Hello there! Welcome to the AI Personality Analyzer. I am your virtual assistant. Let's begin exploring your personality!";
  const u = new SpeechSynthesisUtterance(text);
  const synth = window.speechSynthesis;
  let voices = synth.getVoices();
  let v = voices.find(voice => /en/.test(voice.lang) && /male|man|John|David|Alex/i.test(voice.name)) || voices.find(voice => /en/.test(voice.lang)) || voices[0];
  if (v) u.voice = v;
  u.rate = 1.0; u.pitch = 0.95;
  u.onstart = () => { const cap = document.getElementById('welcome-caption'); if (cap) { cap.classList.add('visible'); cap.innerText = text; } };
  u.onend = () => { const cap = document.getElementById('welcome-caption'); if (cap) { setTimeout(() => cap.classList.remove('visible'), 1200); } };
  if (synth.onvoiceschanged !== undefined) synth.onvoiceschanged = () => { voices = synth.getVoices(); try { let v2 = voices.find(voice => /en/.test(voice.lang) && /male|man|John|David|Alex/i.test(voice.name)) || voices.find(voice => /en/.test(voice.lang)); if (v2) u.voice = v2; synth.speak(u); } catch (e) { } };
  try { synth.speak(u); } catch (e) { console.warn('Speech synthesis failed', e); }
}

async function captureAndSend(videoEl, resultEl, playerEl, lang = 'en') {
  const canvas = document.createElement('canvas'); canvas.width = videoEl.videoWidth; canvas.height = videoEl.videoHeight;
  canvas.getContext('2d').drawImage(videoEl, 0, 0, canvas.width, canvas.height);
  const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
  resultEl.innerText = 'Sending image for analysis...';
  try {
    const res = await fetch(SERVER_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ image: dataUrl, lang }) });
    const data = await res.json();
    if (data.success) {
      resultEl.innerHTML = `<strong>Age:</strong> ${data.age}<br/><strong>Gender:</strong> ${data.gender}<br/><strong>Mood:</strong> ${data.emotion}<hr/><p>${data.personality}</p>`;
      if (data.audio) { playerEl.src = data.audio; playerEl.style.display = 'block'; playerEl.play().catch(() => { }); } else { const u = new SpeechSynthesisUtterance(data.personality); u.lang = lang; window.speechSynthesis.speak(u); }
    } else { resultEl.innerText = 'Analysis failed: ' + (data.error || 'Unknown error'); }
  } catch (e) { resultEl.innerText = 'Error connecting to server: ' + e.message; }
}
const cameraBtn = document.getElementById("cameraBtn");
const video = document.getElementById("camera");
const resultDiv = document.getElementById("result");

async function setupCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    video.srcObject = stream;
  } catch (err) {
    alert("⚠️ لم يتم السماح باستخدام الكاميرا!");
  }
}

async function analyzeFace() {
  // تحميل نموذج الكشف عن الوجه من مكتبة face-api.js
  await faceapi.nets.tinyFaceDetector.loadFromUri("https://cdn.jsdelivr.net/npm/face-api.js/models");

  const detection = await faceapi.detectSingleFace(video, new faceapi.TinyFaceDetectorOptions());
  if (!detection) {
    resultDiv.innerHTML = "❌ لم يتم اكتشاف وجه، حاول مرة أخرى.";
    return;
  }

  // مجموعة تحليلات وصفية للشخصية (عشوائية)
  const traits = [
    "تبدو شخصًا هادئًا وواثقًا بنفسك.",
    "تملك شخصية متزنة وتفكير عميق.",
    "يبدو أنك ودود وتحب التواصل مع الآخرين.",
    "تميل إلى التفكير قبل اتخاذ القرارات.",
    "تبدو جادًا ومسؤولًا في المواقف الصعبة.",
    "تحب النظام وتبحث دائمًا عن الكمال.",
    "تبدو متفائلًا وتؤمن بنفسك."
  ];

  const randomDescription = traits[Math.floor(Math.random() * traits.length)];
  resultDiv.innerHTML = `👤 <b>تحليل الشخصية:</b><br>${randomDescription}`;
}

// عند الضغط على الزر، يتم تشغيل الكاميرا ثم تحليل الوجه بعد 4 ثوانٍ
cameraBtn.addEventListener("click", async () => {
  await setupCamera();
  setTimeout(analyzeFace, 4000);
});
