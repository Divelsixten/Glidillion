<div align="center">
  <a href="https://divelsixten.github.io/Windillion/">
    <img src="assets/windillion.gif" width="100%" alt="1 in a Windillion — Rare answers take you higher. A LAK-12 glides over a pine forest at sunset.">
  </a>

  <p><strong>25 seconds &nbsp; · &nbsp; One answer &nbsp; · &nbsp; 32,000 metres to the ceiling</strong></p>

  <a href="https://divelsixten.github.io/Windillion/solo.html?mode=solo"><strong>Fly solo ↗</strong></a> &nbsp; / &nbsp;
  <a href="https://divelsixten.github.io/Windillion/solo.html?mode=local"><strong>Share a screen ↗</strong></a> &nbsp; / &nbsp;
  <a href="https://divelsixten.github.io/Windillion/"><strong>Play online ↗</strong></a>
</div>

## Take a practice flight

> **Name an object with a hinge.**

Got one? Keep it in mind. Now imagine a hundred people answering the same question. How many of them picked yours?

<details>
<summary><strong>Open after you’ve chosen your answer</strong></summary>

Did you picture a door? Try looking a little closer. The arm of a pair of glasses folds on a hinge. So does the lid of a grand piano. Even a tiny locket counts.

That moment when you trade your first answer for a more surprising one is the whole game. Just leave yourself enough time to type it.

</details>

## How high would you fly?

Every correct answer gives your LAK-12 a lift. The rarer the answer, the stronger the updraft. If you miss, you can try again while the clock is running. The timer pauses during evaluation.

| Rarity | Value | Altitude gained |
| :--- | ---: | ---: |
| Obvious | 5–20 | 100–400 m |
| Familiar | 25–40 | 525–1,000 m |
| Unusual | 45–60 | 1,250–2,200 m |
| Rare | 65–80 | 2,650–4,300 m |
| Very rare | 85–95 | 5,050–6,700 m |
| **1 in a Windillion** | **100** | **7,800 m** |

**One extraordinary answer can change the race.** Two answers worth 50 each lift you 3,000 m in total. A single 100 takes you up 7,800 m. The highest pilot wins, and pilots who finish at the same altitude share the place.

## Pick your route

Choose from **100 topics** or leave them all in play. Fly over **17 pixel-art biomes** in changing light and weather. Watch the last treetops disappear, break through the clouds and follow the stars above.

Play in **English or German**. Pass one device between pilots or join an online room and take on the same questions together. At the end, trace each flight on a shared altitude chart and find the round where the lead changed hands.

<details>
<summary><strong>How does the game know an answer is rare?</strong></summary>

The model first checks whether your answer fits the question. For a correct answer, it estimates two percentages.

1. How many adults worldwide could give any correct answer in 25 seconds in a language they understand?
2. Of those people, how many would spontaneously give your answer?

The game multiplies the two estimates and converts the result into a rarity value on a logarithmic scale. For example, if 80% could answer and 1% of those would pick yours, the estimated frequency is 0.8% overall.

These are AI estimates. Actual player responses may differ, and the model can make mistakes.

</details>

<details>
<summary><strong>Inside the cockpit</strong></summary>

The browser draws the glider, landscapes and weather with JavaScript and HTML Canvas. GitHub Pages serves the game. A Cloudflare Worker handles question generation and answer checks through NVIDIA Nemotron. Online rooms use PeerJS.

The rarity mechanic was inspired by <em>Pointless</em> and <em>1 in a Krillion</em>.

</details>

---

<div align="center">
  <strong>Still thinking about that hinge?</strong><br>
  <a href="https://divelsixten.github.io/Windillion/"><strong>Start your flight ↗</strong></a>
</div>
