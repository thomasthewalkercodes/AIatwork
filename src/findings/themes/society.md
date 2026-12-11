---
title: Beyond the workplace
order: 6
level: Societal level
reportChapter: 6
summary: Users and non-users share many of the same worries about AI – but judge it very differently.
---
{% import "components/charts.njk" as charts %}

## Shared worries

Where AI development is heading, privacy, the environment and the next generation's skills: concerns that users and non-users share.

Employees who use AI and those who do not are similarly concerned about where AI development is heading (86% and 89%) and about its environmental impact (72% and 71%). Among users, 85% fear that the next generation of workers will lack fundamental skills, and the youngest share this concern as much as the oldest.

{{ charts.dumbbell([
  { label: "I am concerned about where AI development is heading", a: 86, b: 89 },
  { label: "I am concerned about the environmental impact of AI", a: 72, b: 71 }
], { a: "AI users", b: "Non-users" }, "Share who agree. AI users n = 1,615, non-users n = 421.") }}

{% todo "Chart" %}
- Add the other concerns to the dot chart (privacy, the next generation's skills), with the values for non-users (figure 29).
{% endtodo %}

## Different verdicts

Where users and non-users part ways: overall views, benefits vs. risks, and opportunities.

Users and non-users judge AI at work very differently: 84% of users view it positively, compared with 46% of non-users.

{{ charts.dumbbell([
  { label: "Overall, I view the use of AI at work positively", a: 84, b: 46 },
  { label: "The benefits of AI at work outweigh the risks", a: 64, b: 35 },
  { label: "I believe AI will create more opportunities than it will eliminate in my field", a: 59, b: 28 },
  { label: "I am actively taking steps to maintain my professional relevance in light of AI", a: 41, b: 14 },
  { label: "The introduction of AI in the workplace is happening too fast for me to adapt", a: 35, b: 44 },
  { label: "Workers should have more say in how AI is introduced and used in their organisations", a: 74, b: 77 }
], { a: "AI users", b: "Non-users" }, "How AI at work is judged by users and non-users. Share who agree. AI users n = 1,615, non-users n = 421.") }}

{% todo "Text" %}
- Short note on who the non-users are (older, more often in physical work).
{% endtodo %}
