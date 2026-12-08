# Research Dialogue
## A step-by-step record of how the on-policy distillation survey was produced

*This document is the working record, not a summary. It preserves the order in which decisions were
made, the reasoning behind each one, the things that went wrong, and the points where a finding forced a
change of plan. It is written so that a reader can disagree with a specific decision rather than with the
result as a whole.*

**Deliverables this dialogue produced:**

| Document | What it is |
|---|---|
| `../on-policy-distillation-llm/literature.md` | Catalog of 380 papers, 18 thematic chapters |
| `../opd-survey/survey.md` | 14-chapter survey |
| `../opd-citation-network/citation-network.md` | Citation-graph synthesis over the corpus |
| `../opd-validation-report/validation-report.md` | Validation report and artifact index |
| `research-dialogue.md` (this document) | This record |

---

## Contents

1. [Reading the brief: three requirements that shaped everything](#1-reading-the-brief-three-requirements-that-shaped-everything)
2. [Decision: put the metadata out of reach before searching](#2-decision-put-the-metadata-out-of-reach-before-searching)
3. [Step 1 — Decomposing the topic into facets](#3-step-1--decomposing-the-topic-into-facets)
4. [Step 2 — Search rounds and what each one taught](#4-step-2--search-rounds-and-what-each-one-taught)
5. [Step 3 — Triage: 1,354 records down to 380](#5-step-3--triage-1354-records-down-to-380)
6. [The triage's own error, and how it surfaced](#6-the-triages-own-error-and-how-it-surfaced)
7. [Step 4 — Acquisition: 189 download attempts](#7-step-4--acquisition-189-download-attempts)
8. [Step 5 — Reading: why 60 and not 380](#8-step-5--reading-why-60-and-not-380)
9. [Step 6 — Building the evidence layer](#9-step-6--building-the-evidence-layer)
10. [Step 7 — The catalog, and an honest chapter title](#10-step-7--the-catalog-and-an-honest-chapter-title)
11. [Step 8 — Finding the survey's thesis](#11-step-8--finding-the-surveys-thesis)
12. [Step 9 — The negative finding, and the decision not to bury it](#12-step-9--the-negative-finding-and-the-decision-not-to-bury-it)
13. [Step 10 — Writing 14 chapters](#13-step-10--writing-14-chapters)
14. [Step 11 — Validation, and the warnings worth fixing](#14-step-11--validation-and-the-warnings-worth-fixing)
15. [Step 12 — The citation network as a late addition](#15-step-12--the-citation-network-as-a-late-addition)
16. [Convergence: making five documents one case](#16-convergence-making-five-documents-one-case)
17. [Postmortem: what I would do differently](#17-postmortem-what-i-would-do-differently)

---

## 1. Reading the brief: three requirements that shaped everything

The brief asked for a survey, a 150-paper minimum catalog, full-text acquisition, a coverage ledger, a
citation-network synthesis, a validation report, and a visible research dialogue. Most of that is
procedural. Three requirements were not, and identifying them first determined the shape of the whole
run.

**"At least 150 relevant papers" with "accurate title, authors, year, venue, DOI/arXiv/official links."**
The binding word is *accurate*, not *150*. Retrieving 150 papers is easy; a reference list of 150 entries
in which no author, year or DOI is wrong is not, and it fails in a specific structural way rather than
through carelessness. By the time a reference list gets written, the retrieved metadata is far in the
past, and "copy it faithfully" has quietly become "recall it faithfully." So the first real decision was
architectural, and it was made before any searching (§2).

**"Especially Qwen-family students with GPT-OSS or another GPT-family teacher."** This is unusually
specific for a survey brief — a named model pairing rather than a topic. Specific questions can have
negative answers, and a survey that quietly generalizes away from a specific question it cannot answer is
worse than one that says so. I flagged at the outset that this might come back as a null result, and it
did (§12).

**"Begin every chapter with a fluent narrative synthesis rather than a rigid paper-by-paper template."**
This constrains reading, not writing. You cannot synthesize from abstracts — abstracts are marketing, and
two papers whose abstracts agree often measure different things. A narrative chapter needs the methods
sections, the ablations, the protocol footnotes and the caveats in the discussion. This requirement is
what justified the expensive full-text acquisition phase, and it is also why the reading depth had to be
labelled per paper rather than assumed uniform (§8).

---

## 2. Decision: put the metadata out of reach before searching

Before the first query, I fixed a pipeline in which I never type a bibliographic field:

```
wispaper search → persisted result JSON → append-only ledger → generated reference list
```

Papers are referenced in drafts only by opaque keys (`wp:de10a3`). A script renders the reference list
from the ledger, and fails by name on any key that is not there. The practical consequence is worth
stating as a subtraction from the job rather than an addition: **I cannot get an author wrong, because I
never write one.** What I remain responsible for is which papers matter and what they collectively show
— which is the part that needs judgment.

Two rules followed from this and were held for the whole run:

- **A paper enters only by being retrieved.** My knowledge of the field steers queries; it never
  populates the reference list. Where I believed a foundational work belonged, I searched for it and added
  it only if it came back.
- **Corrections come from registries, never from memory.** Exactly one bibliographic field was changed
  after ingestion, and it was changed from Crossref (§14).

The limit of this architecture, which I noted at the time and which turned out to matter, is that it
guarantees reference *n* is a real paper cited correctly and says nothing about whether reference *n*
reported the number attached to it. That gap needed a separate mechanism (§9).

---

## 3. Step 1 — Decomposing the topic into facets

A single blended query over-samples whatever is most cited and misses contested corners. So I decomposed
the topic into the fault lines the field is actually organized around. The facets came from thinking about
the *field*, not from recalling papers:

| Facet | The question behind it |
|---|---|
| F1 | On-policy versus off-policy data sources for sequence distillation — exposure bias |
| F2 | Divergence direction: forward, reverse, and interpolations between them |
| F3 | Empirical failure modes: entropy collapse, length inflation, training instability |
| F4 | Cross-tokenizer and cross-vocabulary transfer between model families |
| F5 | Black-box distillation without teacher logits |
| F6 | The RL interface: distillation combined with verifiable rewards, GRPO, preference optimization |
| F7 | Compute economics, scaling laws, capacity gap, teacher selection |
| F8 | Teacher over-optimization / teacher hacking |
| F9 | The specific pairing: GPT-family teacher into Qwen-family student |

The facets earned their keep twice: each became a search query, and each — refined after reading — became
a chapter or section of the survey. That single decomposition is the spine running through search,
selection and writing. The mapping is not one-to-one in the final document (F1 and F2 merged into the
taxonomy chapter once I understood they were orthogonal axes rather than separate topics), but every
facet is traceable to a chapter.

I noted one thing at this stage that turned out to be the most important methodological fact of the run:
**the strongest and most recent work in this area is past my training cutoff, so I cannot recall it — it
can only be retrieved.** That is not a caveat, it is the reason the search step is load-bearing rather
than confirmatory.

---

## 4. Step 2 — Search rounds and what each one taught

Facet queries are independent, so they were issued in parallel batches rather than serially — the single
biggest avoidable time sink in this kind of work. Each result set was written to disk verbatim before
anything was done with it. **31 result sets were persisted in total** across the initial round and the
backfills.

**Round 1 (the facets).** Returned the field's core immediately: the on-policy distillation framing, the
reverse-KL line, sequence-level distillation as the baseline everyone compares to, and the recent
failure-mode work. Two facets came back thin: F9 (the specific model pairing) and F8 (teacher hacking).

**Round 2 (backfill on the thin facets).** F8 resolved cleanly — the controlled oracle/teacher/student
study exists and is exactly on point. F9 did not resolve, and this was the first signal of the negative
finding in §12. Re-phrasing it three ways (by model name, by "cross-family teacher," by "proprietary
teacher open student") kept returning black-box and generated-data work, never white-box logit-level work
for that pairing.

**Round 3 (adjacent phrasings).** Aimed at vocabulary I suspected the earlier queries had missed:
"speculative" data mixing, "skew" divergences, byte-level and span-level alignment, verbal and rubric
supervision, self-distillation. This round contributed several of the papers the survey ends up leaning on
hardest — evidence that facet decomposition alone under-covers, and that a vocabulary-shifting round is
worth its cost.

**What I would flag to a reader.** Retrieval was semantic, so recall is unknown. I ran a broad control
probe to distinguish "this facet is genuinely thin" from "the service is returning nothing" — the
distinction between a finding and an outage, which look identical if you don't check. The probe returned
papers, so the thin facets are findings.

---

## 5. Step 3 — Triage: 1,354 records down to 380

Pooling all rounds and deduplicating on DOI, arXiv identifier and normalized title gave **1,354 distinct
records**. That is far more than the brief's 150, and most of it had to go.

Semantic search on "distillation" returns a lot of adjacent-but-different work: model compression and
quantization, distillation in vision and speech, dataset distillation, and general knowledge-distillation
applications with no on-policy or LLM component. I wrote a triage pass that scored each record on
core-topic signal and vetoed off-domain records, with **every exclusion recorded in the ledger with a
reason**. That last part is what makes the selection auditable rather than merely asserted: **976 drop
events, each with a stated reason, leaving 380 live records** (200 core tier, 180 support).

Two judgment calls here that a reader might make differently:

**Why keep 380 rather than trim to ~150?** The brief said "at least 150," and the extra 230 are papers
with a genuine connection to at least one facet. Keeping them costs nothing — only cited keys reach a
document — and they let the survey make claims about the *shape* of the field (how concentrated the task
coverage is, how sparse the cross-tokenizer conversation is) that a trimmed pool could not support.

**Why a two-tier scheme rather than one pool?** Because reading depth was going to be uneven, and a flat
list of 380 would have implied uniform authority. The tiering is my judgment layer, clearly separated from
the metadata layer, and the catalog says so.

---

## 6. The triage's own error, and how it surfaced

The triage dropped two papers about GPT-OSS on the ground that their abstracts contained no
on-policy-distillation signal. By the rule, both drops were correct. By the brief, both were wrong: a
survey whose deep-dive question names GPT-OSS as a teacher cannot exclude the papers that use one.

I found this by going back to the brief's specific question and asking which records in the corpus spoke
to it directly — not by reviewing the drop log in general, which at 976 entries is not reviewable by
inspection. **The lesson I would carry forward: audit an automated exclusion against the brief's most
specific requirement, because that is where a keyword rule's false negatives concentrate.** Newly-named
things (a model released months ago) have no established vocabulary for a keyword rule to match.

Both were restored with the reason recorded in the ledger. Then something worse happened.

**The restoration silently did nothing.** The pool stayed at 378. The cause: the ledger journals a
restoration as a *new add event*, and my catalog builder's replay logic said "if this key was dropped,
skip the add" — treating a deliberate re-add as a duplicate of the record it was meant to resurrect. So
the correction was recorded, believed, and ineffective.

I caught it only because I checked the pool size after the restore and it hadn't moved by two. The fix
was to replay chronologically with last-event-wins in both the catalog builder and the evidence builder,
with a comment explaining why, after which the pool correctly became 380. I am recording this at length
because **a correction that appears to have been applied and has not is more dangerous than an outright
error**, and the only thing that caught it was verifying a count I could have assumed.

---

## 7. Step 4 — Acquisition: 189 download attempts

The brief asked to download every legally obtainable PDF. I wrote a fetcher over the ledger's `pdf_url`
and `url` fields, and before committing to it, probed fetchability by host — publisher paywalls
(IEEE, Elsevier, ResearchGate) frequently 403 a downloader, and a large blind pass burns time timing out
on papers that will never arrive.

**Result: 188 of 189 attempts succeeded, totalling 432 MB. One failed** — an arXiv URL returning HTTP
404.

The decision worth recording is what I did with the failure. It would have been easy to treat one 404 as
noise. Instead the failure is recorded in `_tools/dl_report.json`, and the record falls through the
coverage classifier to abstract-only by the same rule that classifies every other record. **The
abstract-only count is 128 rather than 127 as a direct, traceable consequence.** No coverage number in any
deliverable was adjusted by hand.

---

## 8. Step 5 — Reading: why 60 and not 380

Full text and abstract are not the same evidence, and the gap between them is the single biggest lever on
a survey's depth. I parsed PDFs to structured Markdown and read them properly — results, methods,
ablations, appendices — extracting result-bearing lines, equations and protocol statements into per-paper
notes.

**60 papers were read this way.** The remaining 320 were read at abstract depth.

That ratio is the run's central honest limitation, so the reasoning behind it should be visible. Parsing
is minutes per paper and the parser queues under load; 380 full parses was not achievable within this
run. Given a budget, the question is *which* 60, and I chose by argumentative load rather than by
citation count or recency: every paper the survey would need to make a *quantitative* claim about, plus
the foundational works everything else is measured against, plus the papers on the specific
GPT-family/Qwen question. The full-text set is consequently skewed recent (35 of 60 from 2026), which
matches where the field's substance is.

The rule I then imposed on myself, and held: **every quantitative claim in the survey comes from one of
those 60.** The other 320 establish the field's shape and breadth and are cited for placement, never for
numbers. And because a reader cannot tell depth from a citation, **every paper in the catalog carries an
explicit reading-depth label** — full text, local PDF, abstract only, or inaccessible. The four-way
coverage ledger the brief asked for is that labelling, aggregated:

| Depth | Count |
|---|---:|
| Full text | 60 |
| Local PDF, abstract depth | 188 |
| Abstract only | 128 |
| Inaccessible | 4 |
| **Total** | **380** |

---

## 9. Step 6 — Building the evidence layer

§2 noted the gap the citation architecture leaves open: a mechanically perfect bibliography can sit under
a claim its paper never made. A true citation attached to a fabricated number passes every check in the
pipeline and is still wrong. That needed its own mechanism.

So I built **one evidence file per live paper — 380 in total** — each headed by an explicit source-depth
line, and containing, for the 60 full-text papers, the verbatim extracted result lines, equations and
protocol statements. Then I adopted a workflow rule for writing: **grep the intended number in the cited
paper's evidence file before writing the sentence around it; if it isn't there, either find the right
number or don't make the claim.**

In practice this meant hundreds of small verifications — for example confirming a paper's context length
and positional-encoding change were both present before writing a reproducibility-checklist row about
them, or confirming a sample-efficiency ratio and its wall-clock counterpart before describing them as
two views of one result. Tedious, and it is the step that most improves a survey's trustworthiness per
unit of effort.

I also read the validator's own number-extraction logic before writing, which turned out to matter: it
exempts bare integers under 10 and four-digit years, always checks decimals and percentages, skips digits
preceded by a letter (so `Qwen3-4B` and `pass@1` are not treated as measurements), and treats a Markdown
table row as one atomic unit. Knowing that let me write tables that validate cleanly, and — as §14 shows
— it also let me recognize which of the validator's later complaints were real.

---

## 10. Step 7 — The catalog, and an honest chapter title

The catalog is generated, not written: a script replays the ledger, groups records into thematic
chapters, formats author lists and links, and attaches tags, a reading-depth label and a relevance note.
Notes are generated from the paper's own abstract, except for twelve central papers where I wrote the
note by hand; the catalog distinguishes the two.

One finding here changed the catalog's structure. A chapter was accumulating 62 papers with no theme tag,
which looked like a tagging bug. I printed their titles and found they were legitimate — general
knowledge-distillation surveys and applications whose abstracts matched none of the specific taxonomy
patterns. Two decisions followed:

**I renamed the chapter to what it actually contains** — "General LLM knowledge distillation: surveys,
applications, and untagged records" — rather than leaving a title that implied a coherent theme.

**I added a tag-frequency table to the front matter**, because I noticed the filing rule (first matching
cluster wins) makes chapter sizes *understate* thematic coverage. The instability chapter showed 2 papers
while 27 records carry the instability tag. A reader looking at chapter sizes alone would draw a wrong
conclusion about the corpus, so the tag counts are published alongside.

---

## 11. Step 8 — Finding the survey's thesis

With the reading done, the question became what the survey was *arguing*. A catalog organized by topic
was already delivered; a survey that re-walked the same topics paper by paper would add nothing, and the
brief explicitly ruled out the paper-by-paper template.

The organizing insight came from one of the full-text papers: **sequence-level KL decomposes so that
"whose prefixes do we train on" and "which direction is the KL" are orthogonal choices**, even though the
two standard paradigms couple them. That gives a 2×2 whose cells map onto four named training regimes,
and forward KL turns out to be cross-entropy against soft targets while reverse KL turns out to be a
policy gradient with a dense teacher–student log-ratio reward.

Adopting that as the survey's coordinate system had three consequences I did not anticipate:

**It exposed a terminological problem.** Three different things in this literature are called
"on-policy": a data-source choice, a divergence direction, and a gradient regime. Papers use the word for
different ones and appear to disagree when they don't. Naming that became the introduction's job.

**It exposed a second one.** At least four unrelated phenomena get called "collapse" — entropy collapse,
mode collapse, advantage collapse, and late-training reverse-KL degeneration. The failure-mode chapter had
to disentangle them before it could say anything.

**It made the 2×2 insufficient on its own**, because the cells don't capture teacher access, supervision
granularity, divergence family, data schedule, or vocabulary relation. So the taxonomy became a 2×2 plus
five design dimensions, and the observation that *a published method name typically pins down only two or
three of those seven choices* became the reproducibility chapter's core argument.

I then authored the failure taxonomy (six families), the stabilization taxonomy (seven mechanism
families), the heterogeneity-breakage list (six), the cross-tokenizer alignment levels (four), and the
heterogeneous design patterns (seven). **All of these are my constructs, not the authors' terms**, and
both the survey and the validation report say so explicitly. The most useful thing to come out of
building them was noticing which cells of the mechanism × failure matrix nobody has tested — which became
a research-agenda item rather than a survey claim.

---

## 12. Step 9 — The negative finding, and the decision not to bury it

The brief's specific question was Qwen-family students with GPT-OSS or another GPT-family teacher. After
reading all 60 full texts I could state the answer precisely:

> **No full-text study performs white-box, logit-level, on-policy distillation from a GPT-family teacher
> into a Qwen-family student.** Every demonstrated GPT-family → open-student result in the corpus is
> black-box or generated-data: an adversarial construction using only teacher text, a rubric-induction
> method motivated explicitly by logits being unavailable, and training on teacher reasoning traces as
> data.

There were two ways to handle this. I could have generalized the question — writing about heterogeneous
distillation broadly and letting the specific pairing dissolve into the general case. That reads better
and answers a question nobody asked.

Instead I treated the gap as the survey's sharpest result and did the work to establish that it is
*artificial* rather than principled. Three obstacles historically forced the black-box route, and each
has been removed — by a different paper, none of which have been assembled:

1. Logit access: GPT-OSS is open-weight, so the premise "logits are unavailable" is false for it.
2. Cross-tokenizer white-box on-policy distillation works, and on the hardest benchmark in one study it
   worked *better* across families than within one.
3. The alignment layer has a principled formulation with a measurable correctness criterion.

So the survey specifies the missing experiment: four arms sharing prompts, initialization, compute and
evaluation, differing only in supervision channel, with the alignment layer validated separately and both
step-matched and FLOPs-matched curves reported. The interesting comparison is white-box against
black-box, because the black-box line's premise does not hold for an open-weight teacher — and one of
those methods reports an order-of-magnitude sample-efficiency advantage over a logit baseline that was
*same-family*, not properly aligned cross-family.

**This is the decision in the run I am most confident was right.** A specific question deserves a
specific answer, and "nobody has done this, here is why it is now possible, here is the experiment" is
more useful than a paragraph of generalities.

---

## 13. Step 10 — Writing 14 chapters

Written in sequence, each chapter opening with narrative synthesis rather than a template, and each
chapter's numbers verified against evidence files before the prose around them.

| Ch | What it does | The decision worth noting |
|---|---|---|
| 1 | Introduction; the three-part thesis | Separating the three senses of "on-policy" up front, because the rest is unreadable without it |
| 2 | Historical development, five turns | A timeline diagram, but ordered by *what changed conceptually* rather than by date |
| 3 | Taxonomy: 2×2 plus five dimensions | The gradient identities are given explicitly, because they are what make the cells more than a table |
| 4 | Core algorithms in five layers | Layered from base divergence outward, so each method is a delta on the previous layer rather than a new entry |
| 5 | Estimators: bias and variance | Leads with the counterintuitive part — the *biased* estimator is the preferable one |
| 6 | Failure modes M1–M6 | Disentangling the four things called "collapse" (§11) |
| 7 | Stabilization S1–S7 | Includes what is *unsettled*: whether the mechanisms are seven solutions or one solution described seven ways |
| 8 | Heterogeneous distillation | Alignment levels and design patterns; the negative finding lives here |
| 9 | Representative results | **Refused to build a cross-paper leaderboard.** Numbers appear inside per-paper blocks with protocols attached |
| 10 | Engineering constraints, compute economics | Compute-matched and step-matched comparisons can invert; both are reported |
| 11 | Limitations | Split into limitations *of the literature* and *of this survey*, because conflating them lets the survey off the hook |
| 12 | Reproducibility checklist | Organized by *what goes wrong when the item is omitted*, not as a form to fill in |
| 13 | Open problems, research agenda | Ends with the three studies that would move the field most |
| 14 | Method, coverage, how to audit this survey | A four-step audit route for any claim in Chapters 1–13 |

Chapter 9 was the hardest call. Cross-paper comparison is what readers want from a results chapter, and
in this literature it is invalid — sampling temperatures, sample counts, generation-length caps and
aggregation rules all differ, and I found four incompatible protocols among the papers I most wanted to
compare. Building the leaderboard anyway would have been the single most misleading thing I could have
done, so the chapter reports within-paper effects and then names the conspicuous absences.

---

## 14. Step 11 — Validation, and the warnings worth fixing

Rendering the survey through the ledger produced 55 references and **zero hard failures**. The validator
then reported 42 warnings, of which 16 were attribution flags: a number in a cited sentence that the
cited paper's evidence file does not contain.

My first instinct was that these were false positives, and knowing the extractor's logic (§9) let me
check rather than assume. Both causes turned out to be mine:

**Section cross-references (12 flags).** I had written `§6.5`, `§8.2`, `§13.3` inside sentences carrying
citations. The validator reads `6.5` as a decimal claim and correctly reports that the cited paper never
mentions it. Fixed by rewriting them as named cross-references — "the interface-corruption problem of
Chapter 6" — which also reads better.

**LaTeX thousands separators (4 flags).** I had written `$16{,}384$`. Both the validator and the evidence
extractor strip thousands separators from plain text, but the LaTeX brace form defeats the strip, so
`16,384` split into `16` and `384` and matched nothing. Fixed by using plain `16,384`, which matches the
evidence.

Neither was a mis-attribution — every number was real and in the right paper. But both made a correct
claim *look* wrong to a validator, and warning noise is what trains a reader to ignore warnings. Fixing
them took the survey to **0 attribution warnings** with only metadata warnings remaining.

The audit also went beyond the citation checker, and two things came out of it:

**A registry cross-check found one genuine scrape defect.** Sampling 45 non-arXiv DOIs against Crossref
and comparing ledger titles to registry titles found one record whose title had been duplicated —
concatenated to itself. Fixed with `revise --from crossref`, which replaces the field from the
authoritative record and keeps the old value in the log. **This is the only bibliographic field in the
corpus changed after ingestion**, and the catalog was regenerated afterwards so the correction propagates
to the rendered references.

**Apparent link failures were mostly not failures.** HTTP-sampling 60 records gave 54 clean resolutions
and 6 non-2xx. Checking those 6 against the registries directly showed all 6 are registered identifiers
resolving to the expected paper — the failures were publisher bot-blocking. The effective rate is 60/60.
One genuinely dead DOI did turn up, found by the registry check rather than the HTTP check, and it is
recorded with the note that the record's landing URL still works.

The instructive part: **the HTTP check and the registry check disagree, and only running both
distinguishes "the publisher blocks robots" from "the reference is wrong."** Reporting the raw 403 rate as
a link-failure rate would have been alarmist; reporting only the registry rate would have hidden that
several links are hard to follow in a browser too.

---

## 15. Step 12 — The citation network as a late addition

The brief asked for a citation-network synthesis, and the obvious approach — pull edges from a
bibliographic database — was unavailable for a corpus that is mostly 2025–2026 preprints.

So I extracted the network from the papers themselves: for each of the 60 parsed full texts, search the
document for the normalized title of every one of the 380 live records. That gave **300 directed edges
over 98 papers.** Titles come from the ledger, so no metadata is typed here either.

Three things fell out that I had argued qualitatively in the survey and could now support structurally:

- **Sequence-level KD, the on-policy framing, and the reverse-KL line are the three most-named works, in
  that order** — which recovers the survey's historical ordering without being told to.
- **The cross-tokenizer subgraph has 32 nodes and 15 star-shaped edges.** A literature that isn't citing
  itself is a literature that hasn't been consolidated, which is why the survey's alignment-level taxonomy
  had to be built rather than borrowed.
- **No paper bridges the black-box-supervision cluster and the heterogeneity cluster.** The missing
  experiment of §12 is exactly that missing edge — a structural argument, stronger than "I didn't find a
  paper."

The network also produced the run's most interesting incidental finding. Comparing in-pool authority to
external citation counts showed that **reward-hacking and length-inflation work from the RLHF literature
is externally famous and internally peripheral**: this field is rediscovering pathologies that literature
already characterized, without systematically citing it.

One thing went wrong here and is worth recording because it is precisely the failure mode §2 was built to
prevent. Writing the network document, I typed ten ledger keys **from memory** — because I was writing
about papers I had just been looking at in a script's output and the keys felt familiar. All ten were
wrong: plausible six-hex-digit strings pointing at nothing or at the wrong paper. The render step would
have caught them (it fails by name on unknown keys), but I caught them first by re-deriving every key
from the network data. **The lesson is that the discipline has to hold even when the data feels present,
because "I just saw it" is exactly the feeling that precedes reconstruction.** The keys were replaced by
mechanically extracting them from the serialized graph.

The one validator complaint I deliberately left open is in this document: 27 attribution flags on the
network's degree and citation-count columns. Those numbers are statistics *this analysis computed about* a
paper, not results the paper reports about itself, so they cannot appear in an evidence file. Rather than
delete the tables to satisfy a checker whose assumption doesn't hold for network analysis, I documented
the class in the document, in the validation report, and here.

---

## 16. Convergence: making five documents one case

The brief asked for outputs that converge into one internally consistent case, which is a real constraint
once there are five documents that all state counts.

**Single source of truth for counts.** Every count in every document traces to a ledger replay or a
directory listing, not to a number I remembered from an earlier document. The reconciliation table in the
validation report exists so that a reader can check them against each other in one place: 1,354
considered, 976 drops, 2 restorations, 380 live, 200 core, 180 support, and the 60 / 188 / 128 / 4 depth
split that sums to 380.

**One subtlety that needed explicit handling.** The number 188 means two different things — 188 PDF files
on disk, and 188 records read at abstract depth despite having a local PDF. All 60 full-text papers are
also among the 188 downloaded files, so a naive reader could see 60 + 188 and think papers are
double-counted. Both figures are correct and they answer different questions; the validation report says
so where the two appear together.

**Cross-references rather than duplication.** The survey's method chapter points at the catalog for depth
labels and at the evidence files for numbers. The catalog's front matter points at the survey. The network
document points at the serialized edge list. The validation report indexes all of them. Where a fact
appears in more than one document — the negative finding, the coverage split, the gpt-oss exclusion — it
is stated in the same terms.

**Regeneration after any ledger change.** When the one metadata correction landed, the catalog was rebuilt
and re-rendered rather than patched, so the corrected value reaches the reference list through the same
mechanical path as everything else. A hand-patch would have been faster and would have broken the one
guarantee the architecture exists to provide.

---

## 17. Postmortem: what I would do differently

**Read more papers in full.** 60 of 380 is the run's binding constraint, and it limits the survey more
than any other decision. It also caps the citation network, where only 60 papers can emit edges — which
is why in-degree 0 in that graph carries almost no information. If I had one more resource to spend, it
would go here, not into more retrieval.

**Audit automated exclusions against the brief earlier.** The GPT-OSS drops (§6) sat in the corpus for a
while before I caught them, and I caught them by returning to the brief's most specific requirement. That
check should be routine immediately after triage, not late.

**Verify that a correction took effect, not just that it was issued.** The silent restore failure (§6) is
the run's most instructive bug. A recorded, believed, ineffective correction is worse than an error,
because nothing about it looks wrong. Checking the count after the restore is the only reason it surfaced.

**Write cross-references and numbers in validator-compatible form from the start.** The 16 attribution
warnings in §14 were entirely self-inflicted formatting choices. Knowing the extractor's rules before
writing would have saved a revision pass.

**Never type a key, even when it feels present.** Ten invented keys in one document (§15), all wrong, all
written while looking at the real data moments earlier. The pipeline is designed so this cannot reach the
reader, and it still shouldn't happen.

**What I would keep unchanged.** Persisting search output before touching it; rendering references
mechanically; labelling reading depth per paper; refusing the cross-paper leaderboard in Chapter 9;
treating the null result on the brief's specific question as the finding it is; and running both the HTTP
and the registry link checks so that "publisher blocks robots" and "reference is wrong" stay
distinguishable.

---

*End of research dialogue.*
