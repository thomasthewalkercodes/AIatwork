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

{{ charts.figures([
  { value: 66, text: "of AI users started using AI at work on their own initiative" },
  { value: 33, text: "report their organisation has no formal policy on AI use" }
]) }}

Two thirds of users started using AI at work on their own initiative. Only 17% say their employer required or strongly encouraged it, and 14% were introduced to it by a colleague. 45% of users say their organisation has a clear AI policy, 12% a vague one and 33% none, while 10% do not know. In other words, in most workplaces AI arrived through employees, and more than half of users (55%) work without clear rules for it. Their organisation has no policy or only a vague one, or they do not know whether one exists.

{{ charts.barList([
  { title: "How users started using AI at work", say: "Two thirds started using AI at work on their own initiative.", rows: [
    { label: "On their own initiative", value: 66 },
    { label: "Employer required or strongly encouraged it", value: 17 },
    { label: "A colleague introduced them to it", value: 14 },
    { label: "Other", value: 3 }
  ] },
  { title: "Does the organisation have a formal AI policy?", say: "More than half (55%) work without clear rules for AI.", rows: [
    { label: "Yes, with clear guidelines", value: 45 },
    { label: "Yes, but vague or unclear guidelines", value: 12 },
    { label: "No formal policy", value: 33 },
    { label: "Don't know", value: 10 }
  ] }
], "How users started using AI at work and perceived AI policy. AI users, n = 1,615.") }}

## Clear rules, more openness

Whether a policy is perceived as clear goes together with following it – and with how openly people talk about AI.

{{ charts.bars([
  { title: "Fully adhere to their employer's AI policy", say: "Where the AI policy is clear, far more people follow it fully.", rows: [
    { label: "Policy seen as clear", value: 72 }, { label: "Policy seen as vague", value: 44 }
  ] }
], "AI users, by how clear they find their employer's AI policy.") }}

{% todo "Chart" %}
- Openness and uncertainty by perceived policy (figure 27).
- Optional: short "What this means for organisations" box.
{% endtodo %}
