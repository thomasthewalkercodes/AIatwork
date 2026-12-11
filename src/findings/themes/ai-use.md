---
title: AI use at work
order: 1
level: Overview
reportChapter: 1
comingNext:
  - "Why some employees don't use AI"
summary: How widespread AI is in Swiss workplaces, how often people use it, which tools they rely on – and why some people don't use it at all.
---
{% import "components/charts.njk" as charts %}

## How many employees use AI

How common AI use at work is in Switzerland, and how this compares with other surveys at home and abroad.

{{ charts.figures([
  { value: 68, text: "of employees in Switzerland use AI tools such as ChatGPT, Microsoft Copilot or Claude at work" },
  { value: 46, text: "use them regularly: daily or several times a week" }
], "All respondents, n = 2,036.") }}

For many, AI at work is still new: more than half of all users only started within the past year.

{% todo "Chart" %}
- Bar chart comparing recent surveys in Switzerland and other countries (report figure 1).
- Short "Why surveys differ" info box in plain language (who was asked, what counts as use, weighting).
{% endtodo %}

## AI in everyday work

How often users work with AI, and how this differs by type of work and position in the organisation.

{{ charts.stacked([
  { label: "No use", value: 32 },
  { label: "Monthly or less", value: 14 },
  { label: "About once a week", value: 8 },
  { label: "Several times a week", value: 27 },
  { label: "Every day", value: 19 }
], [
  { label: "Any use", value: 68 },
  { label: "Regular use", value: 46, below: true }
], "How often employees in Switzerland use AI at work. All respondents, n = 2,036.") }}

Regular use is most common in office and knowledge work (65%) and rare in mostly physical work (10%).

{% todo "Interactive chart" %}
- Toggle buttons to switch the view: *by type of work* / *by position* (figures 3–4).
{% endtodo %}
