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

Those whose saved time is absorbed by more work or higher expectations also more often report feeling mentally exhausted (37% compared with 26% of the other users).

{{ charts.barList([
  { say: "Most work faster with AI, but for many the time saved goes into more work.", rows: [
    { label: "AI tools allow me to complete tasks faster than before", value: 88 },
    { label: "The time I save through AI is mostly absorbed by increased workload or expectations", value: 42 },
    { label: "My manager or clients expect more output from me because I have access to AI tools", value: 19 }
  ] }
], "Share who agree. AI users, n = 1,615.") }}
