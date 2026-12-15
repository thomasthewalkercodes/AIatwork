---
title: Gender, age and language region
order: 2
level: Overview
reportChapter: 2
scripts: ["/assets/js/swiss-map.js"]
comingNext:
  - "Similarities across gender"
summary: AI isn't spreading evenly through the workforce – and those who use it don't all experience it in the same way.
---
{% import "components/charts.njk" as charts %}

## Age

How use, confidence and worries change across age groups – and why the youngest are both the most confident and the most worried.

Among AI users, 85% of those aged 16 to 34 feel confident using AI tools effectively for their work, compared with 74% of those aged 50 to 64. Even if there is a difference between the age groups, most employees across age groups feel confident using AI tools effectively. At the same time, the youngest more often worry that AI is holding back their own skills, or could make their job redundant.

{{ charts.bars([
  { title: "I feel confident using AI tools effectively for my work", better: "higher", rows: [
    { label: "16–34", value: 85 }, { label: "35–49", value: 80 }, { label: "50–64", value: 74 }
  ] },
  { title: "I worry that regularly using AI is preventing me from developing my own professional skills", better: "lower", rows: [
    { label: "16–34", value: 45 }, { label: "35–49", value: 39 }, { label: "50–64", value: 34 }
  ] },
  { title: "I am worried that AI could make my current job redundant", better: "lower", rows: [
    { label: "16–34", value: 24 }, { label: "35–49", value: 19 }, { label: "50–64", value: 17 }
  ] }
], "Share who agree, by age group. AI users, n = 1,615; job redundancy: all respondents, n = 2,036.", {
  hint: "Point at an age group to compare it with the others.",
  rows: {
    "16–34": "16–34 year olds feel the <strong>most</strong> confident using AI tools, worry the <strong>most</strong> that AI holds back their own skills, and worry the <strong>most</strong> that AI could make their job redundant.",
    "35–49": "35–49 year olds are <strong>in the middle</strong> on all three.",
    "50–64": "50–64 year olds feel the <strong>least</strong> confident using AI tools, worry the <strong>least</strong> that AI holds back their own skills, and worry the <strong>least</strong> that AI could make their job redundant."
  }
}) }}

{% todo "Interactive chart" %}
- Use by age group (figure 10).
{% endtodo %}

## The AI Röstigraben

Employees in German- and French-speaking Switzerland\* use AI at work about equally often (68% and 71%). But they see it differently: 74% in German-speaking Switzerland view the use of AI at work positively, compared with 65% in French-speaking Switzerland. Employees in French-speaking Switzerland are also more likely to worry that AI could make their job redundant (25% versus 18%), and they less often report clear rules and adequate training at work.

{% set mapHint = false %}
{% include "components/swiss-map.njk" %}

{% todo "Map" %}
- Optional: when a canton is selected, show the key results of its language region next to the map (the numbers are in the charts below).
{% endtodo %}

{{ charts.bars([
  { title: "Overall, I view the use of AI at work positively", say: "Most view AI positively, German-speaking regions the most.", rows: [
    { label: "German-speaking", value: 74, map: "de" }, { label: "French-speaking", value: 65, map: "fr" }, { label: "Italian-speaking*", value: 81, indicative: true, map: "it" }
  ] },
  { title: "The benefits of AI at work outweigh the risks", say: "French-speaking regions see fewer benefits that outweigh the risks.", rows: [
    { label: "German-speaking", value: 57, map: "de" }, { label: "French-speaking", value: 46, map: "fr" }, { label: "Italian-speaking*", value: 54, indicative: true, map: "it" }
  ] },
  { title: "I am worried that AI could make my current job redundant", say: "The French-speaking region is more worried about job redundancy.", rows: [
    { label: "German-speaking", value: 18, map: "de" }, { label: "French-speaking", value: 25, map: "fr" }, { label: "Italian-speaking*", value: 15, indicative: true, map: "it" }
  ] },
  { title: "I am concerned about the environmental impact of AI (e.g., energy and water use)", say: "Both regions are highly concerned about the environmental impact of AI.", rows: [
    { label: "German-speaking", value: 71, map: "de" }, { label: "French-speaking", value: 75, map: "fr" }, { label: "Italian-speaking*", value: 67, indicative: true, map: "it" }
  ] }
], "Share who agree, by language region. All respondents, n = 2,036.") }}

<p class="footnote">* Only a few participants (69) came from Italian-speaking regions, so their results are indicative only. Romansh-speaking participants are counted as part of the Swiss German group because there were too few for group comparisons.</p>
