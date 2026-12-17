/* ===========================================================
   detective.js: Chapter 3, "Purr detective".
   Six situations. The visitor guesses what each purr is for.
   Some cases have more than one fair answer, so "correct" is a list.
   =========================================================== */
(function () {
  const OPTIONS = {
    family: "Keeping in touch with family",
    good: "Feeling good / bonding",
    calm: "Calming itself down",
    ask: "Asking for something"
  };

  const CASES = [
    {
      text: "A 3-day-old kitten, eyes still shut, is drinking milk from its mother and purring.",
      correct: ["family"],
      why: "Kittens are born blind and deaf but start purring within their first few days, mostly while nursing. Vets think it tells the mother \"I'm here, I'm OK.\""
    },
    {
      text: "Your cat is curled up on your lap. You stroke its back and it purrs slowly, eyes half closed.",
      correct: ["good"],
      why: "This is the classic happy purr. Grown cats purr when they're stroked, relaxed or eating. It's a friendly, \"all is well\" signal."
    },
    {
      text: "At the vet, a cat crouches on the cold metal table with its ears flat… and purrs loudly.",
      correct: ["calm"],
      why: "Not happy at all! Cats often purr when stressed or frightened, like at the vet. The purr may help calm them down, a bit like a person humming when nervous."
    },
    {
      text: "6:00 a.m. Your cat sits right next to your pillow and purrs, but the purr has a strange whiny edge.",
      correct: ["ask"],
      why: "This is the \"solicitation purr\". A cry hidden inside the purr makes it hard to ignore. You'll get to play with it in Chapter 4."
    },
    {
      text: "A cat with an injured leg is lying alone under the bed, purring.",
      correct: ["calm"],
      why: "Hurt cats often purr. It may soothe them, and some scientists wonder whether the vibrations help healing too (Chapter 5). Nobody is purring at an audience here."
    },
    {
      text: "A mother cat lies with her newborn kittens and purrs while they feed.",
      correct: ["family", "good"],
      why: "Both answers are fair. The purring helps bond mother and kittens. One idea is that the mother's purr even hides the kittens' little mews from predators."
    }
  ];

  const $ = id => document.getElementById(id);
  let index = 0, score = 0;

  function show() {
    const c = CASES[index];
    $("caseCount").textContent = "Case " + (index + 1) + " of " + CASES.length;
    $("caseText").textContent = c.text;
    $("caseFeedback").textContent = "";
    $("nextCase").hidden = true;

    const box = $("caseOptions");
    box.innerHTML = "";
    Object.entries(OPTIONS).forEach(([key, label]) => {
      const b = document.createElement("button");
      b.className = "btn ghost";
      b.textContent = label;
      b.addEventListener("click", () => answer(key, b));
      box.appendChild(b);
    });
  }

  function answer(key, clicked) {
    const c = CASES[index];
    const right = c.correct.includes(key);
    if (right) score++;
    $("caseScore").textContent = "Score: " + score;

    // colour all the buttons, then lock them
    [...$("caseOptions").children].forEach((b, i) => {
      const k = Object.keys(OPTIONS)[i];
      b.disabled = true;
      if (c.correct.includes(k)) b.classList.add("right");
    });
    if (!right) clicked.classList.add("wrong");

    $("caseFeedback").innerHTML = (right ? "<b>Yes!</b> " : "<b>Not quite.</b> ") + c.why;

    if (index < CASES.length - 1) {
      $("nextCase").hidden = false;
    } else {
      $("caseFeedback").innerHTML += "<br><br><b>Final score: " + score + " / " + CASES.length +
        ".</b> Notice how the same sound means different things? A purr isn't just \"I'm happy\".";
    }
  }

  $("nextCase").addEventListener("click", () => { index++; show(); });
  show();
})();
