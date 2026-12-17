/* ===========================================================
   sorter.js: Chapter 6, "Purr or roar?"
   Tap a cat to move it: Not sorted → Purrs → Roars → Purrs → ...
   =========================================================== */
(function () {
  // answer: which box each cat really belongs in
  const CATS = [
    { name: "House cat", answer: "purr" },
    { name: "Lion", answer: "roar" },
    { name: "Cheetah", answer: "purr" },
    { name: "Tiger", answer: "roar" },
    { name: "Cougar", answer: "purr" },
    { name: "Jaguar", answer: "roar" },
    { name: "Bobcat", answer: "purr" },
    { name: "Leopard", answer: "roar" },
    { name: "Snow leopard", answer: "purr" }
  ];

  const $ = id => document.getElementById(id);
  const binEl = name => document.querySelector('.bin[data-bin="' + name + '"] .bin-items');
  const where = {};  // where each cat currently is

  CATS.forEach(c => {
    where[c.name] = "unsorted";
    const chip = document.createElement("button");
    chip.className = "chip";
    chip.textContent = c.name;
    chip.addEventListener("click", () => {
      // cycle to the next box
      where[c.name] = where[c.name] === "purr" ? "roar" : "purr";
      chip.classList.remove("right", "wrong");
      binEl(where[c.name]).appendChild(chip);
    });
    c.chip = chip;
    binEl("unsorted").appendChild(chip);
  });

  $("checkSort").addEventListener("click", () => {
    let right = 0, unsorted = 0;
    CATS.forEach(c => {
      c.chip.classList.remove("right", "wrong");
      if (where[c.name] === "unsorted") { unsorted++; return; }
      if (where[c.name] === c.answer) { right++; c.chip.classList.add("right"); }
      else c.chip.classList.add("wrong");
    });
    const comment = $("sortComment");
    if (unsorted > 0) {
      comment.textContent = "You still have " + unsorted + " cat" + (unsorted > 1 ? "s" : "") + " to sort.";
      return;
    }
    comment.textContent = right === CATS.length
      ? "Perfect! Did the snow leopard surprise you? Read on."
      : right + " of " + CATS.length + " right. The red ones are in the wrong box. Tap them to move them and check again.";
    $("hyoidReveal").hidden = false;
  });
})();
