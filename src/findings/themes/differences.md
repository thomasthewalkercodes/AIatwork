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

Among AI users, 85% of those aged 16 to 34 feel confident using AI tools effectively for their work, compared with 74% of those aged 50 to 64. At the same time, the youngest more often worry that AI is holding back their own skills, or could make their job redundant.

{{ charts.bars([
  { title: "I feel confident using AI tools effectively for my work", rows: [
    { label: "16–34", value: 85 }, { label: "35–49", value: 80 }, { label: "50–64", value: 74 }
  ] },
  { title: "I worry that regularly using AI is preventing me from developing my own professional skills", rows: [
    { label: "16–34", value: 45 }, { label: "35–49", value: 39 }, { label: "50–64", value: 34 }
  ] },
  { title: "I am worried that AI could make my current job redundant", rows: [
    { label: "16–34", value: 24 }, { label: "35–49", value: 19 }, { label: "50–64", value: 17 }
  ] }
], "Share who agree, by age group. AI users, n = 1,615; job redundancy: all respondents, n = 2,036.") }}

{% todo "Interactive chart" %}
- Use by age group (figure 10).
- Optional: "Pick your age group" selector that highlights one row.
{% endtodo %}

## The AI Röstigraben

Employees in German- and French-speaking Switzerland\* use AI at work about equally often (68% and 71%). But they see it differently: 74% in German-speaking Switzerland view the use of AI at work positively, compared with 65% in French-speaking Switzerland. Employees in French-speaking Switzerland are also more likely to worry that AI could make their job redundant (25% versus 18%), and they less often report clear rules and adequate training at work.

{% include "components/swiss-map.njk" %}

{% todo "Map" %}
- Optional: when a canton is selected, show the key results of its language region next to the map (the numbers are in the charts below).
{% endtodo %}

{{ charts.bars([
  { title: "Overall, I view the use of AI at work positively", rows: [
    { label: "German-speaking", value: 74 }, { label: "French-speaking", value: 65 }, { label: "Italian-speaking*", value: 81, indicative: true }
  ] },
  { title: "The benefits of AI at work outweigh the risks", rows: [
    { label: "German-speaking", value: 57 }, { label: "French-speaking", value: 46 }, { label: "Italian-speaking*", value: 54, indicative: true }
  ] },
  { title: "I am worried that AI could make my current job redundant", rows: [
    { label: "German-speaking", value: 18 }, { label: "French-speaking", value: 25 }, { label: "Italian-speaking*", value: 15, indicative: true }
  ] },
  { title: "I am concerned about the environmental impact of AI (e.g., energy and water use)", rows: [
    { label: "German-speaking", value: 71 }, { label: "French-speaking", value: 75 }, { label: "Italian-speaking*", value: 67, indicative: true }
  ] }
], "Share who agree, by language region. All respondents, n = 2,036.") }}

<p class="footnote">* Only a few participants (69) came from Ticino, so their results are indicative only. Romansh-speaking participants are counted as part of the Swiss German group.</p>
