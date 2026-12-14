---
title: What AI means for the individual
order: 3
level: Personal level
reportChapter: 3
comingNext:
  - "Which sectors feel most threatened"
  - "How work feels using AI"
summary: How AI changes the way people work, how they see their own skills, and how secure they feel in their job.
---
{% import "components/charts.njk" as charts %}

## Where saved time goes

AI helps people work faster. But is the time they save really theirs?

{{ charts.figures([
  { value: 88, text: "of AI users say they complete tasks faster with AI" },
  { value: 42, text: "say the time they save is mostly absorbed by more work or higher expectations" }
]) }}

{{ charts.barList([
  { title: "Faster work and where the saved time goes", say: "Most work faster with AI, but for many the time saved goes into more work.", rows: [
    { label: "Complete tasks faster with AI", value: 88 },
    { label: "Saved time mostly goes into more work or higher expectations", value: 42 },
    { label: "Manager or clients expect more output because of AI", value: 19 }
  ] }
], "Share of AI users who agree, n = 1,615.") }}
