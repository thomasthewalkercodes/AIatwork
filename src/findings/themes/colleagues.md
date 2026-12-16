---
title: AI between colleagues at work
order: 4
level: Interpersonal level
reportChapter: 4
comingNext:
  - "Disclosure feels costlier for the young"
summary: AI is used by individuals, but work happens between people. It adds new uncertainty to working relationships.
---
{% import "components/charts.njk" as charts %}

## A supplement, not a replacement

Questions about work used to go to colleagues, now we go to AI for this. Does that change relationships at work?

{{ charts.figures([
  { value: 39, text: "of AI users turn to AI for help with problems they would previously have taken to a colleague" },
  { value: 13, text: "collaborate with colleagues less often because they turn to AI instead" },
  { value: 9, text: "feel less connected to their colleagues since AI became part of how they work" },
  { value: 87, text: "say the quality of their interactions with colleagues has not changed" }
], "AI users, n = 1,615.") }}

## Hide and seek

Most people say they are open about their own AI use – but believe their colleagues are not.

76% of AI users say they openly share when they have used AI to produce work. At the same time, 62% believe that most of their colleagues use AI more than they publicly admit. Almost half (45%) do both: they describe themselves as open, but think that others hide their AI use.

{# Pointing at a box shows its sentence under the grid (src/assets/js/charts.js) #}
<figure class="chart" data-explain><div class="chart-crosstab-wrap"><table class="chart-crosstab">
<thead><tr><td colspan="2"></td><th colspan="2" scope="colgroup">I believe most of my colleagues use AI more than they publicly admit</th></tr><tr><td colspan="2"></td><th scope="col">Agree</th><th scope="col">Do not agree</th></tr></thead>
<tbody><tr><th rowspan="2" scope="rowgroup">I openly share when I have used AI to produce work</th><th scope="row">Agree</th><td class="chart-tone-4" tabindex="0" data-show="open-hide" data-key="open-hide">45%</td><td class="chart-tone-3" tabindex="0" data-show="open-open" data-key="open-open">31%</td></tr><tr><th scope="row">Do not agree</th><td class="chart-tone-2" tabindex="0" data-show="hide-hide" data-key="hide-hide">17%</td><td class="chart-tone-1" tabindex="0" data-show="hide-open" data-key="hide-open">7%</td></tr></tbody>
</table></div><div class="chart-notes"><p class="chart-note chart-note--hint" aria-hidden="true">Point at a box to read what it means.</p><p class="chart-note" data-key="open-hide"><strong>45%</strong> are open about their own AI use, but think others aren't.</p><p class="chart-note" data-key="open-open"><strong>31%</strong> are open about their own AI use and think others are too.</p><p class="chart-note" data-key="hide-hide"><strong>17%</strong> keep their own AI use to themselves and think others do the same.</p><p class="chart-note" data-key="hide-open"><strong>7%</strong> keep their own AI use to themselves, but think others are open about it.</p></div><figcaption class="chart__caption">AI users, n = 1,613.</figcaption></figure>

{% todo "Self-check link" %}
- Link to the self-check: "Where would you be in this grid?"
{% endtodo %}
