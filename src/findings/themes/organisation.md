---
title: How employees see their employer
order: 5
level: Organisational level
reportChapter: 5
comingNext:
  - "The voice gap"
summary: AI often arrived in workplaces from the bottom up, before rules existed. How do employees perceive their organisation's policies, training and openness?
---
{% import "components/charts.njk" as charts %}

## Bring your own AI

How people started using AI at work – and whether their organisation has a clear policy.

The vast majority of AI users started on their own initiative. Only 17% did so because their employer asked or required them to. More than half use AI at work without clear rules: either there is no AI policy or only a vague one, or they do not know whether one exists.

{% todo "Chart" %}
- Two short bar charts: how users started, and perceived AI policy (figure 25).
{% endtodo %}

## Clear rules, more openness

Whether a policy is perceived as clear goes together with following it – and with how openly people talk about AI.

{{ charts.bars([
  { title: "Fully adhere to their employer's AI policy", rows: [
    { label: "Policy seen as clear", value: 72 }, { label: "Policy seen as vague", value: 44 }
  ] }
], "AI users, by how clear they find their employer's AI policy.") }}

{% todo "Chart" %}
- Openness and uncertainty by perceived policy (figure 27).
- Optional: short "What this means for organisations" box.
{% endtodo %}
