const START_TIME = 156;
const END_TIME = 235;

const lyricsData = [
  { cd: 12.0, text: "..." },
  { cd: 3.0, text: "Я люблю тебя дыма лесками" },
  { cd: 2.9, text: "Самыми свежими ранами" },
  { cd: 2.5, text: "Прожженными занавесками" },
  { cd: 2.9, text: "Моими джинсами рваными" },
  { cd: 2.7, text: "Я иду по не пройденным тропам" },
  { cd: 2.5, text: "И все чаще теряю сознание" },
  { cd: 3.4, text: "Я тебя люблю..." },
  { cd: 2.9, text: "Люблю..." },
  { cd: 2.5, text: "Люблю каждой взорванной ночью" },
  { cd: 2.3, text: "Каждой недописанной песней" },
  { cd: 3, text: "Я тебя люблю беспредельно и прочно" },
  { cd: 3, text: "А иначе мне не интересно" },
  { cd: 3, text: "И на меньшее я не согласна, и" },
  { cd: 2.5, text: "Самыми сильными ливнями" },
  { cd: 0.8, text: "Я тебя люблю" },
  { cd: 2, text: "И пусть это опасно" },
  { cd: 3, text: "Только никогда не останови меня" },
  { cd: 5, text: "..." },
  { cd: 1, text: "Я тебя люблю" },
  { cd: 11, text: "..." },
  { cd: 5.0, text: "Люблю." },
];

let currentCalculatedTime = 0;
lyricsData.forEach((line) => {
  line.time = currentCalculatedTime;
  currentCalculatedTime += line.cd;
});

const content = document.getElementById("lyrics-content");
const audio = document.getElementById("song");
const startBtn = document.getElementById("start-btn");
const startScreen = document.getElementById("start-screen");
const leftPanel = document.getElementById("left-panel");
const endScreen = document.getElementById("end-screen");

lyricsData.forEach((lineData, index) => {
  const p = document.createElement("div");
  p.className = "line";
  p.id = "line-" + index;
  p.innerText = lineData.text;
  content.appendChild(p);
});

startBtn.addEventListener("click", () => {
  startScreen.style.opacity = "0";

  setTimeout(() => {
    startScreen.style.display = "none";
    
    const playPromise = audio.play();
    
    if (playPromise !== undefined) {
        playPromise.then(() => {
            audio.currentTime = START_TIME;
        }).catch(error => console.log("Помилка відтворення:", error));
    } else {
        audio.currentTime = START_TIME;
    }

    startHearts();
  }, 500);
});

let hasEnded = false;
let timeFixed = false;

audio.addEventListener("timeupdate", () => {
  const currentTime = audio.currentTime;

  if (!timeFixed && currentTime > 0 && currentTime < START_TIME) {
    audio.currentTime = START_TIME;
    timeFixed = true;
  }

  if (currentTime >= END_TIME && !hasEnded) {
    hasEnded = true;
    audio.pause();

    endScreen.style.opacity = "1";
    endScreen.style.pointerEvents = "all";

    setTimeout(() => {
      endScreen.classList.add("visible");
    }, 50);

    return;
  }

  const relativeTime = currentTime - START_TIME;
  let activeIndex = 0;

  for (let i = 0; i < lyricsData.length; i++) {
    const nextTime = i < lyricsData.length - 1 ? lyricsData[i + 1].time : 9999;
    if (relativeTime >= lyricsData[i].time && relativeTime < nextTime) {
      activeIndex = i;
      break;
    }
  }

  for (let i = 0; i < lyricsData.length; i++) {
    const line = document.getElementById("line-" + i);

    if (i === activeIndex) {
      line.classList.add("current");
      line.classList.remove("past");

      const containerHeight =
        document.getElementById("lyrics-container").offsetHeight;
      const offset =
        line.offsetTop - containerHeight / 2 + line.offsetHeight / 2;
      content.style.transform = `translateY(-${offset}px)`;
    } else if (i < activeIndex) {
      line.classList.add("past");
      line.classList.remove("current");
    } else {
      line.classList.remove("past", "current");
    }
  }
});

function startHearts() {
  for (let i = 0; i < 5; i++) {
    createHeart(true);
  }
  const heartInterval = setInterval(() => {
    if (hasEnded) {
      clearInterval(heartInterval);
    } else {
      createHeart();
    }
  }, 300);
}

function createHeart(isInitialSpawn = false) {
  const heart = document.createElement("div");
  heart.className = "heart-particle";
  heart.innerHTML = "❤️";

  heart.style.left = Math.random() * 100 + "%";

  const size = Math.random() * 20 + 10;
  heart.style.fontSize = size + "px";

  const duration = Math.random() * 5 + 5;
  heart.style.animationDuration = duration + "s";

  const delay = isInitialSpawn ? Math.random() * 5 + "s" : "0s";
  heart.style.animationDelay = delay;

  leftPanel.appendChild(heart);

  const cleanupTime = isInitialSpawn ? duration + 5 : duration;
  setTimeout(
    () => {
      heart.remove();
    },
    (cleanupTime + 1) * 1000,
  );
}