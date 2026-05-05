const baseCorpus = `
생성형 인공지능 포트폴리오는 문제를 정의하고 데이터를 정리하며 모델의 한계를 설명하는 방식으로 완성된다.
좋은 포트폴리오는 멋진 화면뿐 아니라 입력 처리 모델 추론 결과 해석 사용성 개선 과정을 함께 보여준다.
언어 모델은 이전 문맥을 바탕으로 다음 토큰을 예측한다.
작은 모델은 빈도 기반 n gram으로도 생성 원리를 설명할 수 있다.
대규모 언어 모델은 Transformer 구조와 attention 메커니즘을 사용해 긴 문맥의 관계를 학습한다.
웹사이트는 사용자가 기능을 직접 눌러보고 결과를 확인할 수 있을 때 설득력이 높다.
탭 인터페이스는 여러 기능을 하나의 브라우저 창 안에 정리하는 포트폴리오 형식에 적합하다.
이 프로젝트는 미니 채팅 문장 생성 요약 원리 설명 로드맵 탭으로 구성되어 있다.
`;

function tokenize(text) {
  return text
    .replace(/[.,!?;:()[\]{}"“”]/g, " ")
    .split(/\s+/)
    .map(t => t.trim())
    .filter(Boolean);
}

function buildNgram(tokens, n = 2) {
  const table = new Map();
  for (let i = 0; i <= tokens.length - n - 1; i++) {
    const key = tokens.slice(i, i + n).join(" ");
    const next = tokens[i + n];
    if (!table.has(key)) table.set(key, []);
    table.get(key).push(next);
  }
  return table;
}

function pickWeighted(candidates) {
  if (!candidates || candidates.length === 0) return null;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

function generateText(seed, maxTokens = 55) {
  const tokens = tokenize(baseCorpus + " " + seed);
  const table = buildNgram(tokens, 2);

  let result = tokenize(seed).slice(-2);
  if (result.length < 2) result = ["생성형", "인공지능"];

  for (let i = 0; i < maxTokens; i++) {
    const key = result.slice(-2).join(" ");
    let next = pickWeighted(table.get(key));

    if (!next) {
      const allKeys = Array.from(table.keys());
      const randomKey = allKeys[Math.floor(Math.random() * allKeys.length)];
      next = pickWeighted(table.get(randomKey));
    }

    if (!next) break;
    result.push(next);
  }

  return result.join(" ") + ".";
}

function summarize(text, count = 3) {
  const sentences = text
    .replace(/\n+/g, " ")
    .split(/(?<=[.!?。！？]|다\.)\s+/)
    .map(s => s.trim())
    .filter(s => s.length > 8);

  if (sentences.length <= count) return sentences;

  const stopwords = new Set(["그리고", "하지만", "그러나", "또한", "이는", "있는", "한다", "이다", "에서", "으로", "에게"]);
  const freq = new Map();

  for (const token of tokenize(text)) {
    if (token.length <= 1 || stopwords.has(token)) continue;
    freq.set(token, (freq.get(token) || 0) + 1);
  }

  const scored = sentences.map((sentence, index) => {
    const words = tokenize(sentence);
    const score = words.reduce((sum, word) => sum + (freq.get(word) || 0), 0) / Math.sqrt(words.length || 1);
    return { sentence, score, index };
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .sort((a, b) => a.index - b.index)
    .map(item => item.sentence);
}

function addMessage(text, role) {
  const chatLog = document.querySelector("#chatLog");
  const div = document.createElement("div");
  div.className = `message ${role}`;
  div.textContent = text;
  chatLog.appendChild(div);
  chatLog.scrollTop = chatLog.scrollHeight;
}

document.querySelectorAll(".tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
    document.querySelectorAll(".panel").forEach(p => p.classList.remove("active"));
    tab.classList.add("active");
    document.querySelector(`#${tab.dataset.tab}`).classList.add("active");
  });
});

document.querySelector("#chatForm").addEventListener("submit", event => {
  event.preventDefault();
  const input = document.querySelector("#chatInput");
  const text = input.value.trim();
  if (!text) return;

  addMessage(text, "user");

  const answer =
    "이 프로젝트 관점에서 보면, " +
    generateText(text, 34) +
    " 다만 저는 실제 ChatGPT급 LLM이 아니라 n-gram 기반 미니 생성 모델입니다.";

  setTimeout(() => addMessage(answer, "bot"), 250);
  input.value = "";
});

document.querySelector("#generateBtn").addEventListener("click", () => {
  const seed = document.querySelector("#seedText").value.trim() || "생성형 AI 포트폴리오";
  document.querySelector("#generatedText").textContent = generateText(seed, 70);
});

document.querySelector("#clearBtn").addEventListener("click", () => {
  document.querySelector("#seedText").value = "";
  document.querySelector("#generatedText").textContent = "";
});

document.querySelector("#summaryBtn").addEventListener("click", () => {
  const input = document.querySelector("#summaryInput").value.trim();
  const output = document.querySelector("#summaryOutput");
  output.innerHTML = "";

  const items = summarize(input || baseCorpus, 3);
  items.forEach(item => {
    const li = document.createElement("li");
    li.textContent = item;
    output.appendChild(li);
  });
});

addMessage("안녕하세요. 저는 포트폴리오용 미니 생성형 AI입니다. 위 탭을 눌러 기능을 바꿔볼 수 있어요.", "bot");
