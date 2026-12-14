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

{{ charts.figures([
  { value: 68, text: "of employees in Switzerland use AI tools such as ChatGPT, Microsoft Copilot or Claude at work" },
  { value: 46, text: "use them regularly: daily or several times a week" }
], "All respondents, n = 2,036.") }}

For many, AI at work is still new: more than half of all users only started within the past year.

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
], "How often employees in Switzerland use AI at work. All respondents, n = 2,036.", "Two in three use AI at work, and almost half use it daily or several times a week.") }}

Regular use is most common in office and knowledge work (65%) and rare in mostly physical work (10%).

{{ charts.bars([
  { title: "Use AI at work", say: "Even in physical work, three in ten use AI at least now and then.", rows: [
    { label: "Office work", value: 86 }, { label: "Mixed work", value: 59 }, { label: "Physical work", value: 30 }
  ] },
  { title: "Use AI daily or several times a week", say: "Regular use rises from 10% in physical work to 65% in office work.", rows: [
    { label: "Office work", value: 65 }, { label: "Mixed work", value: 35 }, { label: "Physical work", value: 10 }
  ] }
], "Share of employees, by type of work. All respondents with information on type of work, n = 2,032. Type of work is based on how people describe their own job: office work = mostly office or knowledge work; mixed work = a mix of physical or manual and office tasks; physical work = mostly physical or manual work.") }}

{% todo "Chart" %}
- Optional: the same chart by position in the organisation (figure 4).
{% endtodo %}
