let questions = [];
let currentQuestion = 0;
let score = 0;
let answered = [];

// Load questions
fetch("questions.json")
    .then(res => res.json())
    .then(data => {
        questions = data;
        answered = new Array(questions.length).fill(false);
        renderQuestionNav();
        loadQuestion();
    })
    .catch(err => {
        alert("Failed to load questions.json");
        console.error(err);
    });

// Format question text (supports SQL/code blocks)
function formatQuestion(text) {
    const blocks = text.split("\n\n");
    let html = "";

    blocks.forEach(block => {
        const trimmed = block.trim();

        if (
            trimmed.startsWith("SELECT") ||
            trimmed.includes("FROM") ||
            trimmed.includes("WHERE") ||
            trimmed.includes("ORDER BY")
        ) {
            html += `<pre class="sql-block">${block}</pre>`;
        } else {
            html += `<p>${block.replace(/\n/g, "<br>")}</p>`;
        }
    });

    return html;
}

// 🔹 Question Navigator
function renderQuestionNav() {
    const nav = document.getElementById("question-nav");
    if (!nav) return;

    nav.innerHTML = "";

    questions.forEach((_, index) => {
        const btn = document.createElement("button");
        btn.innerText = index + 1;

        if (index === currentQuestion) btn.classList.add("active");
        if (answered[index]) btn.classList.add("answered");

        btn.onclick = () => {
            currentQuestion = index;
            loadQuestion();
            renderQuestionNav();
        };

        nav.appendChild(btn);
    });
}

function loadQuestion() {
    const q = questions[currentQuestion];

    // 🔥 Multi-select detection
    const correctAnswers = Array.isArray(q.correct)
        ? q.correct
        : [q.correct];

    const isMulti = correctAnswers.length > 1;

    // Render question
    document.getElementById("questionText").innerHTML =
        formatQuestion(q.question);

    document.getElementById("qCount").innerText =
        `Question ${currentQuestion + 1} of ${questions.length}`;

    // Render options
    const form = document.getElementById("quiz-form");
    form.innerHTML = "";

    for (let key in q.options) {
        form.innerHTML += `
            <label class="option">
                <input
                    type="${isMulti ? "checkbox" : "radio"}"
                    name="answer"
                    value="${key}">
                <span>${key}. ${q.options[key]}</span>
            </label>
        `;
    }

    // Reset UI
    document.getElementById("result-box").style.display = "none";
    document.getElementById("explanation-box").style.display = "none";
    document.getElementById("submitBtn").style.display = "inline-block";
    document.getElementById("nextBtn").style.display = "none";

    renderQuestionNav();
}

function checkAnswer() {
    const q = questions[currentQuestion];
    const resultBox = document.getElementById("result-box");

    const selected = Array.from(
        document.querySelectorAll('input[name="answer"]:checked')
    ).map(el => el.value);

    if (selected.length === 0) {
        resultBox.style.display = "block";
        resultBox.style.color = "#ff9800";
        resultBox.innerHTML = "⚠ Please select at least one answer.";
        return;
    }

    const correctAnswers = Array.isArray(q.correct)
        ? q.correct
        : [q.correct];

    let isCorrect = false;

    if (correctAnswers.length > 1) {
        const correctSet = new Set(correctAnswers);
        const selectedSet = new Set(selected);

        isCorrect =
            correctSet.size === selectedSet.size &&
            [...correctSet].every(v => selectedSet.has(v));
    } else {
        isCorrect = selected[0] === correctAnswers[0];
    }

    answered[currentQuestion] = true;

    resultBox.style.display = "block";

    if (isCorrect) {
        score++;
        resultBox.style.color = "green";
        resultBox.innerHTML = "✔ Correct Answer";
    } else {
        resultBox.style.color = "red";
        resultBox.innerHTML =
            `✖ Incorrect Answer — Correct answer is ${correctAnswers.join(", ")}`;
    }

    document.getElementById("explanationText").innerHTML =
        q.explanation.replace(/\n/g, "<br>");

    document.getElementById("explanation-box").style.display = "block";

    document
        .querySelectorAll('input[name="answer"]')
        .forEach(o => o.disabled = true);

    document.getElementById("submitBtn").style.display = "none";
    document.getElementById("nextBtn").style.display = "inline-block";

    renderQuestionNav();
}

function nextQuestion() {
    currentQuestion++;

    if (currentQuestion < questions.length) {
        loadQuestion();
    } else {
        showResult();
    }
}

function showResult() {
    const total = questions.length;
    const percentage = Math.round((score / total) * 100);
    const pass = percentage >= 80;

    document.querySelector(".exam-wrapper").innerHTML = `
        <div style="padding:40px; text-align:center;">
            <h2>🎉 Exam Completed</h2>
            <p><strong>Score:</strong> ${score} / ${total}</p>
            <p><strong>Percentage:</strong> ${percentage}%</p>
            <h3 style="color:${pass ? "green" : "red"};">
                ${pass ? "✅ PASS" : "❌ FAIL"}
            </h3>
            <p>
                ${pass
                    ? "Congratulations! You passed the exam."
                    : "You need at least 80% to pass."}
            </p>
        </div>
    `;
}
