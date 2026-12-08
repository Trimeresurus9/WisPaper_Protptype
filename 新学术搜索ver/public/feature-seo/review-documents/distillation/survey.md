# On-Policy Distillation for Large Language Models

## A Survey of Objectives, Failure Modes, and Heterogeneous Teacher–Student Transfer

---

### Abstract

On-policy distillation trains a student language model on sequences the student itself
generated, scoring them with a teacher that is queried under the student's own prefixes.
The idea is old — it is imitation learning under the learner's state distribution — but its
arrival in language-model post-training has been recent, fast, and messy. Within a few years
it went from a variance-reduction trick inside knowledge distillation to a default stage in
production post-training pipelines, and it acquired along the way a reputation for being
simultaneously the most sample-efficient supervision signal available and one of the least
stable.

This survey argues that both halves of that reputation follow from a single structural fact,
and that the fact is now well established: on-policy distillation is not an algorithm but a
*region* in a design space whose axes are orthogonal and which the field spent several years
conflating. Once the axes are separated — where the prefix comes from, and which direction the
token-level divergence runs — the algorithm zoo collapses into four objectives, the reported
failure modes stop looking like a list of unrelated accidents and start looking like the
predictable behaviour of specific cells, and the stabilization literature resolves into a small
number of genuinely distinct interventions rather than dozens of named methods.

We then take the heterogeneous case seriously, because it is the normal case. Practitioners
almost never own a teacher and student from the same family: the strong teacher is a frontier
model with a different tokenizer, a different chat template, possibly no exposed logits at all.
The received wisdom until recently was that this forces a retreat to supervised fine-tuning on
teacher text, discarding the distributional signal that makes distillation worth doing. The
evidence assembled here says otherwise. Cross-tokenizer on-policy distillation now matches
same-tokenizer distillation on average and exceeds it on the hardest reasoning benchmarks, and
fully black-box variants that never see a logit are competitive with logit-based ones — one of
them by an order of magnitude in sample efficiency. Heterogeneity has become an engineering
problem with known solutions, not a capability ceiling.

**Evidence base.** 380 curated papers, of which 60 were read in full text from parsed PDFs, 188
are held locally as PDFs, 128 were read at abstract depth, and 4 could not be retrieved. Every
quantitative claim below is drawn from a full-text paper and is traceable to a verbatim line in
that paper's evidence file. The companion catalog of all 380 papers is
`../on-policy-distillation-llm/literature.md`; the corpus read as a citation graph is
`../opd-citation-network/citation-network.md`; the audit trail and artifact index are
`../opd-validation-report/validation-report.md`; and the retrieval and writing log is
`../opd-research-dialogue/research-dialogue.md`.

---

### Contents

1. [Introduction: what the field actually disagrees about](#1-introduction-what-the-field-actually-disagrees-about)
2. [Historical development: five turns in a decade](#2-historical-development-five-turns-in-a-decade)
3. [A conceptual taxonomy: two axes, four objectives, five design dimensions](#3-a-conceptual-taxonomy-two-axes-four-objectives-five-design-dimensions)
4. [Core algorithms and their equations](#4-core-algorithms-and-their-equations)
5. [Estimators: why the implementation is not a detail](#5-estimators-why-the-implementation-is-not-a-detail)
6. [Failure modes: an empirical taxonomy](#6-failure-modes-an-empirical-taxonomy)
7. [Stabilization: what actually works, and by what mechanism](#7-stabilization-what-actually-works-and-by-what-mechanism)
8. [Heterogeneous teacher–student distillation](#8-heterogeneous-teacherstudent-distillation)
9. [Representative results](#9-representative-results)
10. [Engineering constraints and compute economics](#10-engineering-constraints-and-compute-economics)
11. [Limitations](#11-limitations)
12. [Reproducibility checklist](#12-reproducibility-checklist)
13. [Open problems and a forward research agenda](#13-open-problems-and-a-forward-research-agenda)
14. [Method, coverage, and how to audit this survey](#14-method-coverage-and-how-to-audit-this-survey)

---

## 1. Introduction: what the field actually disagrees about

The premise of knowledge distillation is that a small model can be taught to behave like a
large one more cheaply than it can be taught from scratch, because the large model supplies
richer supervision than a one-hot label: it supplies a distribution. For autoregressive
language models this premise runs into a structural problem that does not arise in
classification. The student is trained on next-token distributions conditioned on prefixes, and
at training time those prefixes come from somewhere — a corpus, or the teacher's own
generations. At inference time they come from the student. The student is therefore evaluated
in a regime it was never trained in, and its errors compound: one bad token shifts the prefix
off the training distribution, which makes the next token worse, and the trajectory drifts
somewhere the teacher's supervision never covered [1]. This is exposure bias, and it is
the reason on-policy distillation exists.

The fix is conceptually trivial and was stated cleanly in the work that named the modern
framework: instead of training on a fixed set of output sequences, sample sequences from the
student and ask the teacher to grade them, so the supervision lands exactly on the states the
student will actually occupy [1]. The empirical payoff was immediate and large. Averaged
across student sizes, on-policy distillation delivered relative improvements of 2.1× on
summarization, 1.7× on machine translation and 1.9× on arithmetic reasoning compared to the
gains from prevailing distillation baselines, and on-policy distillation using only 5% of a
summarization training set — with no ground-truth summaries at all — outperformed supervised
distillation using the entire set [1].

So the value of the idea has not been in dispute for some time. What the field has actually
disagreed about, often without noticing that it was a disagreement about definitions, is what
"on-policy" *is*. Three distinct things travel under the name:

- **A data-source choice.** Prefixes are sampled from the student rather than read from a
  corpus. This is the DAgger move, and it is orthogonal to what loss you then apply.
- **A divergence direction.** The objective is reverse KL, mode-seeking, which penalizes the
  student for putting mass where the teacher does not. This is orthogonal to where the prefix
  came from.
- **A gradient regime.** The update is a policy gradient with a dense per-token reward given by
  the teacher–student log-ratio, which makes distillation a special case of reinforcement
  learning rather than a special case of supervised learning.

These were treated as a package because, for the two most natural objectives, they *are*
packaged: decomposing sequence-level KL over autoregressive distributions pairs teacher prefixes
with token-level forward KL, and student prefixes with token-level reverse KL, so choosing one
appears to choose the other [2]. The insight that reorganizes the literature is that this
coupling is an artifact of starting from sequence-level KL, not a constraint: prefix source and
KL direction can be varied independently, yielding four valid objectives rather than two, which
map respectively onto off-policy supervised fine-tuning, DAgger-style on-policy supervised
fine-tuning, offline-RL-style distillation, and on-policy distillation proper [2].

That decoupling is the spine of this survey, for three reasons.

First, it makes the failure modes *predictable*. The reported pathologies of on-policy
distillation — entropy collapse, length inflation, gradient-norm spikes, degradation after an
apparent peak — are not a grab-bag. They cluster by cell. KL direction induces an
accuracy–entropy tradeoff, prefix source induces a quality–compute tradeoff, and training
sequence length induces an accuracy–stability tradeoff [2]. When a practitioner reports
that "on-policy distillation collapsed," the useful question is which axis they were on.

Second, it disciplines the comparison between distillation and reinforcement learning. If
reverse-KL distillation *is* a policy gradient with a dense teacher-derived reward, then the
distinction between "distillation" and "RL post-training" is a distinction about where the reward
comes from — a teacher's log-probabilities versus a verifier's correctness signal — and not about
the optimization machinery [2]. Once that is clear, the hybrid methods that add teacher
guidance to verifiable-reward objectives stop looking like eclectic engineering and start looking
like the obvious move.

Third, it clarifies what heterogeneity actually costs. If the essential content of on-policy
distillation is *a dense per-token reward derived from a teacher, evaluated on student states*,
then the tokenizer is a plumbing problem: the question is whether that reward can be reconstructed
across a vocabulary boundary, not whether the method survives. The recent cross-tokenizer results
say it can, and at very little cost in quality [3,4].

**The thesis of this survey**, then, is threefold: (i) on-policy distillation is best understood
as one cell in a 2×2 design space whose axes are prefix source and divergence direction, with
several further design dimensions layered on top; (ii) its characteristic failure modes are
consequences of position in that space plus the estimator used to approximate the objective, and
are therefore diagnosable rather than mysterious; and (iii) heterogeneous teacher–student
transfer, including the case of a Qwen-family student learning from a GPT-family teacher, is now
solved well enough that the choice of teacher should be driven by teacher quality rather than by
tokenizer compatibility.

Two dedicated surveys of on-policy distillation appeared as this literature consolidated
[5,6], and readers wanting an alternative organization should consult them. This
survey differs in three deliberate ways: it treats the decoupled design space rather than a
method list as the organizing device, it gives the empirical failure literature equal weight with
the algorithmic literature, and it devotes its longest chapter to the heterogeneous case.

---

## 2. Historical development: five turns in a decade

The history here is not a smooth accumulation. It is five turns, each of which solved the
previous stage's binding constraint and thereby exposed the next one. Reading it as a sequence of
binding constraints explains why the field's attention moved when it did, and why several ideas
were invented, abandoned, and reinvented under new names.

```mermaid
timeline
    title Five turns in the development of on-policy distillation
    section Turn 1 — Sequence-level supervision
        Distil on teacher-generated sequences rather than token-level soft targets : SeqKD
    section Turn 2 — The divergence turn
        Forward KL over-covers a teacher a small student cannot represent; use reverse KL : MiniLLM
    section Turn 3 — The unification
        Data source and divergence become two explicit dials : GKD
    section Turn 4 — The efficiency turn
        Student sampling dominates cost; make on-policy data cheap or reusable : DistiLLM, SKD
    section Turn 5 — The RL turn and the audit
        Distillation as policy gradient; then systematic failure-mode audits : OPD-as-RL, teacher hacking, failure-mode studies
```

**Turn 1: supervision moves to the sequence.** The founding observation was that token-level
distillation on a fixed corpus is a poor match for a model that will be used generatively, and
that training the student on sequences produced by the teacher — approximating the
sequence-distribution rather than the per-position distribution — works markedly better
[7]. This established the template that everything after it modifies: generate data
from a strong model, train the weak model on it. It also planted two problems that took a
decade to surface properly. The first is that teacher-generated data is a *sample*, so its
coverage is whatever the teacher's sampler happened to visit; later analysis reframed
sequence-level distillation as a form of data augmentation, which is a precise way of saying its
benefit is partly about the data distribution and not only about the teacher's knowledge
[8]. The second is that training a student on another model's outputs transfers more than
capability: it transfers memorized content, and the student inherits it [9].

**Turn 2: the divergence turn.** The next constraint was representational. Minimizing forward KL
asks the student to cover every mode the teacher has mass on, which is the right objective when
the student can represent the teacher and the wrong one when it cannot — a small student spreading
mass to cover a large teacher's tails produces fluent-but-wrong generations. The corrective was
reverse KL, which is mode-seeking: it penalizes the student for mass where the teacher has none,
tolerating incomplete coverage in exchange for not hallucinating [10]. This is the moment
the field acquired its central and still-unresolved tension, and it is worth stating precisely
because it is often stated loosely. Forward KL is mode-covering and preserves entropy; reverse KL
is mode-seeking and sharpens. Which is better is not a fact about distillation, it is a fact about
the pair of models and the task, and the modern treatment therefore parameterizes rather than
chooses — via a skew parameter [11], a Jensen–Shannon interpolation [1], a
logit-space bridge [12], or an explicit mixture weight [2].

**Turn 3: the unification.** Generalized knowledge distillation made the two dials explicit:
one interpolation weight controls how much of the training data comes from the student rather
than a fixed set, and a separate choice controls which divergence is minimized [1]. The
significance of this was less the algorithm than the framing. It revealed that supervised
distillation, sequence-level distillation, and the then-new on-policy methods were points in a
shared space rather than rival proposals, and it demonstrated that the interior of the space is
where the good settings live — performance improves as the fraction of on-policy data rises,
provided at least a quarter of the data is on-policy [1]. It also produced the field's
most quotable compression result, a student roughly 7000× smaller than a frontier model of the
era surpassing that model's few-shot performance on a reasoning benchmark [1], and, less
quotably but more usefully, the first honest accounting of what on-policy data costs: student
sampling added between 1.8× and 2.2× overhead relative to reading from a fixed dataset,
depending on the teacher–student size ratio [1].

**Turn 4: the efficiency turn.** That overhead became the binding constraint. If every gradient
step needs a fresh student rollout, the cost of on-policy distillation is dominated by generation,
not by the backward pass, and the method's sample efficiency is offset by its wall-clock
inefficiency. Two families of response emerged. One makes the on-policy data reusable: an
adaptive off-policy scheme replays student-generated outputs instead of regenerating them, paired
with a skew-KL objective chosen for gradient stability and a bounded approximation error, for a
reported speedup of up to 4.3× over contemporaneous student-generated-output methods [11].
The other makes the data cheaper to produce at the same quality by letting the teacher intervene
during generation rather than after it, replacing poorly-ranked student tokens mid-sequence so the
resulting trajectory is on-policy but not catastrophically off-teacher [13]. A later
contrastive treatment showed that the loss and the data type are not independent choices — certain
objectives only pay off with certain data regimes — which retroactively explains several
inconsistent comparisons in the earlier literature [14].

**Turn 5: the RL turn, and then the audit.** The final turn is conceptual and is still in
progress. As verifiable-reward reinforcement learning became the dominant post-training paradigm
for reasoning models, it became clear that reverse-KL on-policy distillation was not merely
analogous to policy-gradient RL but formally an instance of it, with the teacher–student
log-ratio playing the role of a dense reward [2]. This reframing had two immediate
consequences. It licensed hybrids in which teacher guidance and verifiable rewards are optimized
jointly [15,16], and it imported RL's diagnostic vocabulary — entropy collapse,
advantage collapse, trust regions, reward hacking — into distillation, where it turned out to
describe real phenomena.

The audit literature followed, and it is what distinguishes the current moment from a year
earlier. Rather than proposing new objectives, several studies set out to characterize when the
standard recipe fails: an audit of the sampled-token implementation isolating three concrete
failure modes and their fixes [17]; a controlled study importing Goodhart's law into
distillation and showing that a student can over-optimize an imperfect teacher [18]; an
analysis of what makes a model distillable at all, and the uncomfortable observation that
distillability is a lever with safety implications [19]; and a large-scale examination of
how misleading intermediate supervised-fine-tuning scores can be as a predictor of post-RL
quality [20]. The field's centre of gravity has shifted from "here is a better objective"
to "here is what the objective actually does," and that shift is the reason a survey organized
around failure modes is now possible.

---

## 3. A conceptual taxonomy: two axes, four objectives, five design dimensions

A taxonomy earns its place if it predicts something. The one below does: knowing a method's
coordinates tells you which failure mode to expect, roughly what it will cost, and whether it
survives a tokenizer mismatch. That is why this survey organizes around a design space rather
than around method families, and why the space is presented before the algorithms that occupy it.

### 3.1 The two primary axes

Start from the objective the field nominally minimizes: a divergence between the teacher's
sequence distribution and the student's. Written at the sequence level there appear to be two
choices, forward and reverse KL:

$$
\mathrm{KL}(p_T \| q_\theta)(x) = \mathbb{E}_{y \sim p_T(\cdot|x)}\!\left[\log \frac{p_T(y|x)}{q_\theta(y|x)}\right],
\qquad
\mathrm{KL}(q_\theta \| p_T)(x) = \mathbb{E}_{y \sim q_\theta(\cdot|x)}\!\left[\log \frac{q_\theta(y|x)}{p_T(y|x)}\right].
$$

Because both distributions factorize autoregressively, each sequence-level divergence decomposes
into a sum of token-level divergences taken under a *state distribution* — the distribution over
prefixes induced by whichever policy generated the sequence [2]:

$$
\mathrm{KL}(p_T \| q_\theta)(x) = \sum_{t=1}^{L} \mathbb{E}_{s_t \sim d_T^{t}}\big[\mathrm{KL}\big(p_T(\cdot|s_t)\,\|\,q_\theta(\cdot|s_t)\big)\big],
\qquad
\mathrm{KL}(q_\theta \| p_T)(x) = \sum_{t=1}^{L} \mathbb{E}_{s_t \sim d_S^{t}}\big[\mathrm{KL}\big(q_\theta(\cdot|s_t)\,\|\,p_T(\cdot|s_t)\big)\big].
$$

Read those two lines carefully and the coupling is visible: forward KL comes with teacher states
$d_T$, reverse KL with student states $d_S$. The field inherited this pairing and treated it as
given. But the two components are separable — nothing prevents applying token-level forward KL at
states drawn from the student, or token-level reverse KL at states drawn from the teacher. Doing so
yields four objectives, and the four have independent identities in the wider learning literature
[2]:

```mermaid
flowchart TB
    subgraph AXES["The decoupled design space"]
    direction TB
    A["<b>Axis 1 — Prefix source</b><br/>where the state s_t comes from"]
    B["<b>Axis 2 — Token-level KL direction</b><br/>which distribution the expectation is under"]
    end

    subgraph GRID["The four cells"]
    direction LR
    C1["<b>Teacher prefix + forward KL</b><br/>Off-policy SFT on soft targets<br/>cheapest; cacheable logits<br/>entropy-preserving"]
    C2["<b>Student prefix + forward KL</b><br/>DAgger-style on-policy SFT<br/>fixes exposure bias<br/>still mode-covering"]
    C3["<b>Teacher prefix + reverse KL</b><br/>Offline-RL-style distillation<br/>sharpening on fixed states"]
    C4["<b>Student prefix + reverse KL</b><br/><b>On-policy distillation proper</b><br/>policy gradient, dense log-ratio reward<br/>sharpest; least stable"]
    end

    A --> GRID
    B --> GRID
```

The gradient identities make the two axes' meanings concrete. Along the forward direction, the
gradient of the token-level divergence is exactly a cross-entropy gradient against the teacher's
soft targets — supervised learning [2]:

$$
\nabla_\theta \,\mathrm{KL}\big(p_T(\cdot|s_t)\,\|\,q_\theta(\cdot|s_t)\big)
= -\,\mathbb{E}_{y \sim p_T(\cdot|s_t)}\big[\nabla_\theta \log q_\theta(y|s_t)\big].
$$

Along the reverse direction it is a policy gradient, with a per-token reward equal to the
teacher–student log-ratio [2]:

$$
\nabla_\theta \,\mathrm{KL}\big(q_\theta(\cdot|s_t)\,\|\,p_T(\cdot|s_t)\big)
= \mathbb{E}_{y \sim q_\theta(\cdot|s_t)}\Big[\big(\log q_\theta(y|s_t) - \log p_T(y|s_t)\big)\nabla_\theta \log q_\theta(y|s_t)\Big],
\qquad r(s_t,y) = \log p_T(y|s_t) - \log q_\theta(y|s_t).
$$

This is the single most useful equation in the survey. It says that on-policy distillation is
reinforcement learning whose reward model is a teacher language model, evaluated densely at every
token rather than sparsely at the end of a trajectory. Every subsequent chapter is, in some sense,
a consequence: the failure modes are RL failure modes, the stabilizers are RL stabilizers, and the
heterogeneous-teacher problem is the problem of computing that reward across a vocabulary boundary.

### 3.2 Five further design dimensions

The 2×2 is necessary but not sufficient to place a method. Five additional dimensions cut across it.

| Dimension | Range of positions | What it controls | Where it bites |
| --- | --- | --- | --- |
| **D1. Teacher access** | full logits (white-box) → top-K logits → sampled-token log-probs → generated text → verbal or rubric judgments (black-box) | how much of the teacher's distribution reaches the loss | determines feasibility with proprietary teachers; sets the cross-tokenizer strategy |
| **D2. Supervision granularity** | full-vocabulary token distributions → truncated support → sampled token → chunk/span → sequence → trajectory | the bias–variance profile of the gradient estimator | the dominant source of instability in long rollouts |
| **D3. Divergence family** | forward KL, reverse KL, skew KL, JSD($\beta$), $f$-divergence, optimal transport, score matching, preference/contrastive | how mass mismatch is penalized | entropy and length dynamics |
| **D4. Data schedule** | fully off-policy → replayed student data → fully on-policy; plus length and difficulty curricula | freshness of the state distribution versus compute | the quality–compute tradeoff, and teacher hacking |
| **D5. Vocabulary relation** | shared tokenizer → mapped tokens → aligned chunks → byte-level common refinement → text-only | whether token-level signal survives at all | the entire heterogeneous-teacher chapter |

Two of these deserve a note because they are commonly collapsed into the 2×2 and should not be.

*Teacher access is not the same as divergence direction.* A black-box method that only sees teacher
text can still be on-policy — it samples from the student and scores those samples — and can still
be mode-seeking in effect. The rubric-based and adversarial black-box methods in Chapter 8 sit in
cell C4 of the grid despite having no access to $p_T(y|s_t)$ at all [21,22]. Treating
"on-policy" and "white-box" as a package is one of the more consequential confusions in the applied
literature, because it leads practitioners to conclude that a closed teacher rules out on-policy
distillation, which is false.

*Granularity is not cosmetic.* The difference between matching the teacher over the full vocabulary
at each prefix and matching it only at the token the student happened to sample is the difference
between a low-variance biased estimator and a high-variance one, and it changes which failure mode
you get. Chapter 5 treats this as a first-class topic rather than an implementation footnote.

### 3.3 Where the named methods sit

Locating methods in the space is more informative than describing them serially. The table below
places the principal full-text methods; the coordinate that most distinguishes each from its
neighbours is bolded in the rationale column.

| Method family | Cell | D1 access | D2 granularity | D3 divergence | D5 vocabulary | Distinguishing coordinate |
| --- | --- | --- | --- | --- | --- | --- |
| Sequence-level KD [7] | C1-ish | teacher text | sequence | implicit (MLE on samples) | shared or none | supervision is **a sample of the teacher's sequences**, not its distribution |
| Reverse-KL distillation [10] | C4 | full logits | token | reverse KL | shared | **mode-seeking** as the primary claim |
| Generalized KD [1] | C1↔C4 continuum | full logits | token | forward / reverse / JSD($\beta$) | shared | an explicit **mixture weight $\lambda$** over prefix source |
| Skew-KL with replay [11] | C4 with off-policy replay | full logits | token | skew KL / skew reverse KL | shared | **reuse** of student data to kill the rollout cost |
| Speculative KD [13] | between C2 and C4 | full logits | token | forward | shared | prefixes are **interleaved**, teacher intervenes mid-generation |
| Sampled-token OPD [17] | C4 | sampled log-probs | single sampled token | reverse KL (biased estimate) | shared | the **cheapest possible** estimator of the reverse-KL gradient |
| Top-K local support matching [17] | C4 | top-K logits | truncated support | truncated reverse KL | shared | matching on the **teacher's support**, not the student's sample |
| Decoupled objectives [2] | all four | full logits | token | forward / reverse / mixed | shared by design | the axes themselves are **the object of study** |
| Adaptive target reformulation [12] | C4 | full logits | token | logit-space geometric bridge | shared | one parameter as both **gradient veto and decisiveness knob** |
| Teacher-guided policy optimization [15] | C4 + RLVR | full logits | token | reverse KL + verifiable reward | resized to match | a **verifiable-reward anchor** under large policy divergence |
| Cross-tokenizer OPD [3] | C4 | full logits | chunk | reverse KL over aligned chunks | mapped tokens / chunks | **chunk-level credit assignment** across tokenizers |
| Byte-prefix marginalization [4] | C4 | full logits | byte-prefix position | reverse KL on marginals | byte-level common space | a **provably exact** shared space with a residual category |
| Generative adversarial distillation [21] | C4 | teacher text only | sequence | learned discriminator (Bradley–Terry) | irrelevant | **no teacher distribution at all** |
| Rubric-based OPD [22] | C4 | teacher text only | rubric criteria | weighted rubric pass-rate reward | irrelevant | supervision is a **structured semantic rubric** |
| Optimal-transport KD [23] | C1/C4 | full logits | token + sequence | multi-level OT | OT-aligned vocabularies | cost-matrix **transport** instead of index matching |
| Dual-space KD [24,25] | C1/C4 | full logits + hidden states | token | KL in a projected shared space | learned projection | the **output spaces are unified** before any divergence is taken |

Reading down the "cell" column, one pattern is worth naming: almost everything recent sits in C4.
The interesting variation is no longer *whether* to be on-policy but how to reconstruct the teacher
signal reliably once you are, which is precisely the D1/D2/D5 triple. That is why the survey's two
longest chapters are the failure/stabilization pair and the heterogeneous-teacher chapter.

### 3.4 The canonical workflow

Stripped to its mechanics, an on-policy distillation step is a rollout, a scoring pass, and an
update. The diagram makes explicit where each design dimension enters, and where the failure modes
of Chapter 6 originate.

```mermaid
flowchart LR
    P["Prompt batch x ~ D"] --> R
    R["<b>Rollout</b><br/>y ~ q_theta(.|x)<br/>sampler: temperature, top-p"] --> AL
    AL["<b>Alignment</b><br/>shared tokenizer: identity<br/>otherwise: token map / chunk align /<br/>byte-prefix marginalize"] --> TS
    TS["<b>Teacher scoring</b><br/>p_T(.|s_t) at student prefixes<br/>full vocab / top-K / sampled token /<br/>text-only judgment"] --> RW
    RW["<b>Per-token signal</b><br/>r_t = log p_T - log q_theta<br/>or truncated KL on teacher support<br/>or rubric / discriminator reward"] --> UP
    UP["<b>Update</b><br/>policy gradient, optionally clipped;<br/>KL mixing; masking; length curriculum"] --> Q
    Q["Updated student q_theta"] -.->|next step: state distribution has moved| R

    R -.->|"drifted prefixes"| F1["exposure-bias residual<br/>and unreliable teacher guidance"]
    TS -.->|"support mismatch"| F2["imbalanced token-level signal"]
    AL -.->|"special-token / EOS mismatch"| F3["template corruption"]
    RW -.->|"mode-seeking pressure"| F4["entropy collapse, length inflation"]
    UP -.->|"high-variance estimator"| F5["gradient spikes, late collapse"]
```

The dashed edges are the survey's failure taxonomy, drawn at the stage that produces them. It is
worth noticing that they originate at four different stages, which is why no single stabilizer
addresses all of them and why the stabilization table in Chapter 7 is organized by mechanism rather
than by method name.

---

## 4. Core algorithms and their equations

What follows is deliberately not a catalogue of pseudocode. The algorithms in this field differ
from one another by one or two terms, and presenting them as a sequence of self-contained recipes
obscures how small the differences are and how consequential. Instead this chapter builds the
objective up in layers, each layer being the minimal modification that addresses a specific
deficiency in the layer below. A reader who follows the chain will be able to reconstruct most
published methods, including several not discussed here, as combinations of these terms.

### 4.1 The base: token-level divergence at a chosen state distribution

Every method here minimizes an average of per-position divergences, normalized by length. The
generic form, with $\mathcal{D}$ any divergence and the outer expectation determining the prefix
source, is [1]:

$$
\mathcal{D}\big(p_T \,\|\, p_S^\theta\big)(y|x) \;:=\; \frac{1}{L_y}\sum_{n=1}^{L_y} \mathcal{D}\Big(p_T(\cdot\,|\,y_{<n},x)\;\big\|\;p_S^\theta(\cdot\,|\,y_{<n},x)\Big).
$$

Fixing $\mathcal{D}$ to forward KL and drawing $(x,y)$ from a corpus gives supervised distillation;
drawing $y$ from the student instead gives the on-policy version [1]:

$$
L_{SD}(\theta) := \mathbb{E}_{(x,y)\sim(X,Y)}\big[\mathcal{D}_{KL}(p_T \| p_S^\theta)(y|x)\big],
\qquad
L_{OD}(\theta) := \mathbb{E}_{x\sim X}\Big[\mathbb{E}_{y \sim p_S(\cdot|x)}\big[\mathcal{D}_{KL}(p_T \| p_S^\theta)(y|x)\big]\Big].
$$

### 4.2 Layer one — interpolate the data source

The deficiency in $L_{SD}$ is exposure bias; the deficiency in $L_{OD}$ is that early in training
the student's rollouts are so poor that the teacher is scoring garbage. Generalized knowledge
distillation resolves both with a single convex weight [1]:

$$
\boxed{\;L_{\mathrm{GKD}}(\theta) := (1-\lambda)\,\mathbb{E}_{(x,y)\sim(X,Y)}\big[\mathcal{D}(p_T \| p_S^\theta)(y|x)\big] \;+\; \lambda\,\mathbb{E}_{x\sim X}\Big[\mathbb{E}_{y\sim p_S(\cdot|x)}\big[\mathcal{D}(p_T \| p_S^\theta)(y|x)\big]\Big]\;}
$$

$\lambda$ is the prefix-source axis made continuous, and the empirical guidance is asymmetric:
performance improves as $\lambda$ grows provided at least a quarter of the data is on-policy, so the
interior of the range is not a compromise but the operating region [1].

### 4.3 Layer two — choose and parameterize the divergence

Fixing $\mathcal{D}$ is the second axis. The interpolating families all exist to avoid committing to
an endpoint. Generalized Jensen–Shannon divergence interpolates with $\beta$ [1]:

$$
\mathcal{D}_{JSD(\beta)}(P\|Q) = \beta\,\mathcal{D}_{KL}\big(P \,\big\|\, \beta P + (1-\beta)Q\big) + (1-\beta)\,\mathcal{D}_{KL}\big(Q \,\big\|\, \beta P + (1-\beta)Q\big),
$$

and it degenerates gracefully: as $\beta \to 0$ the normalized divergence tends to forward KL, and
its gradients behave like forward KL near $0$ and reverse KL near $1$ [1]. Skew KL instead
mixes inside the second argument, which is what gives it a bounded gradient coefficient [11]:

$$
D^{(\alpha)}_{\mathrm{SKL}}(p, q_\theta) = D_{\mathrm{KL}}\big(p,\; \alpha p + (1-\alpha) q_\theta\big),
\qquad
\nabla_\theta D^{(\alpha)}_{\mathrm{SKL}}(p,q_\theta) = -\underbrace{(1-\alpha)\,\mathbf{r}_{p,\tilde q_\theta}}_{\text{bounded coefficient}}\nabla_\theta q_\theta(\mathbf{y}|\mathbf{x}).
$$

The comparison with plain forward KL is the point. There the coefficient is
$p(\mathbf{y}|\mathbf{x})/q_\theta(\mathbf{y}|\mathbf{x})$, which diverges wherever the student
assigns near-zero probability to something the teacher likes — precisely the situation early in
training and precisely the source of the gradient pathologies practitioners report [11]. The
skew mixture bounds that ratio by construction, and the accompanying analysis gives a matching
approximation-error bound, so the choice of $\alpha$ trades approximation error against gradient
scale rather than trading one failure mode for another [11].

A third parameterization interpolates in *logit* space rather than probability space, which yields a
gradient that decomposes interpretably into a teacher-likelihood reward and a scaled entropy cost,
so the single parameter simultaneously vetoes pathological gradients and controls how decisive the
resulting student is [12]. Its practical lesson is that the optimal setting is task-dependent
rather than universal: the reported best values differ across reasoning, code, and summarization
[12].

Finally, the direction can simply be mixed per token, which is the most direct reading of the
decoupled view [2]:

$$
\mathcal{L}_\lambda(s_t) = \lambda\,\mathrm{KL}\big(q_\theta(\cdot|s_t)\|p_T(\cdot|s_t)\big) + (1-\lambda)\,\mathrm{KL}\big(p_T(\cdot|s_t)\|q_\theta(\cdot|s_t)\big).
$$

The empirical finding attached to this mixture is one of the survey's more actionable results:
long-sequence distillation *requires* substantial forward-KL weight to prevent entropy collapse and
length inflation, and the forward-KL weight can be added without sacrificing accuracy [2].
Reverse KL is not simply better; it is better on short horizons and dangerous on long ones.

### 4.4 Layer three — treat the objective as a policy gradient

Once the reverse-KL gradient is recognized as a policy gradient with reward
$r_t = \log \pi_\theta(y_t|c_t) - \log q(y_t|c_t)$, the whole apparatus of policy optimization
becomes available [17]. The sequence-level estimator that is faithful to the objective sums,
for each position, the rewards from that position onward:

$$
\hat g_{\mathrm{seq}} = \sum_{t=1}^{T}\Big(\sum_{t'=t}^{T} r_{t'}\Big)s_t,
\qquad s_t = \nabla_\theta \log \pi_\theta(y_t|c_t).
$$

The estimator almost everyone actually implements drops the future entirely:

$$
\hat g_{\mathrm{tok}} = \sum_{t=1}^{T} r_t\, s_t,
$$

and the two are bridged by a discount that makes the choice explicit rather than accidental
[17]:

$$
\hat g_{\gamma} = \sum_{t=1}^{T}\Big(\sum_{t'=t}^{T}\gamma^{\,t'-t} r_{t'}\Big)s_t, \qquad \gamma \in [0,1].
$$

In practice the reward is treated as a per-token advantage and optimized with a clipped importance
ratio, exactly as in policy optimization for RL post-training, with the teacher log-probability
supplying the advantage in place of a learned value function [3]:

$$
\hat A_{i,t} = \log \pi_T(y_{i,t}|\cdot) - \log \pi_{\theta_{\mathrm{old}}}(y_{i,t}|\cdot),
\qquad
\rho_{i,t}(\theta) = \frac{\pi_\theta(y_{i,t}\mid x, y_{i,<t})}{\pi_{\theta_{\mathrm{old}}}(y_{i,t}\mid x, y_{i,<t})}.
$$

### 4.5 Layer four — restrict the support

The final layer addresses a defect specific to the sampled-token estimator: it evaluates the
divergence only at the token the student sampled, which on a drifted prefix may be a token the
teacher would never produce, making the resulting signal both high-variance and semantically
uninformative. The remedy is to compare the two distributions on a *teacher-supported* token set at
each prefix, renormalizing both sides onto that set [17]:

$$
\hat\pi_\theta(v\mid c_{i,t}) = \frac{\pi_\theta(v\mid c_{i,t})}{\sum_{u\in S(c_{i,t})}\pi_\theta(u\mid c_{i,t})},
\qquad
\hat q(v\mid c_{i,t}) = \frac{q(v\mid c_{i,t})}{\sum_{u\in S(c_{i,t})}q(u\mid c_{i,t})},
$$

$$
\mathcal{L}_{\mathrm{LSM}} = \mathbb{E}_{x,\{o_i\}\sim\pi_{\theta,\mathrm{infer}}}\left[\frac{1}{\sum_i |o_i|}\sum_{i=1}^{G}\sum_{t=1}^{|o_i|}\sum_{v\in S(c_{i,t})}\hat\pi_\theta(v\mid c_{i,t})\log\frac{\hat\pi_\theta(v\mid c_{i,t})}{\hat q(v\mid c_{i,t})}\right].
$$

$S(c_{i,t})$ is the teacher's top-$K$ set. Two details are load-bearing. Restricting to the
teacher's support rather than the student's is what removes the pathology, and renormalizing both
distributions onto that set is what keeps the quantity a proper divergence rather than a truncated
sum. Reported together with top-$p$ rollout sampling and special-token masking, this yields a
$19.8\%$ improvement over the standard sampled-token implementation [17].

### 4.6 Layer five — add an external reward

Distillation and verifiable-reward RL can be combined, and the combination has been proposed twice
with different motivations. The original formulation mixes an RL objective with a generalized
on-policy distillation term under a single weight [1]:

$$
\mathbb{E}_{x\sim X}\Big[(1-\alpha)\underbrace{\mathbb{E}_{y\sim p_S^\theta(\cdot|x)}[r(y)]}_{\text{RL objective}} \;-\; \alpha\underbrace{\mathbb{E}_{y\sim p_S(\cdot|x)}\big[\mathcal{D}(p_T\|p_S^\theta)(y|x)\big]}_{\text{generalized on-policy distillation}}\Big].
$$

The modern motivation is different and more specific. When the teacher–student policy divergence is
large, the reverse-KL signal degenerates: in the regime where the student's samples are rejected by
the teacher, the feedback is uninformative, and training destabilizes [15]. Anchoring on a
verifiable reward supplies a signal that does not depend on the teacher's density, and adding
token-level teacher guidance on top gives $J_{\mathrm{TGPO}} = J_{\mathrm{RL}} + w\cdot J_{G}$
[15]. This is the layer that matters most for heterogeneous pairs, and Chapter 8 returns to it.

### 4.7 What the layers imply

Laid out this way, the design of an on-policy distillation objective is a sequence of five
decisions, each with a known failure mode if taken badly: how much on-policy data ($\lambda$),
which divergence and with what interpolation, which gradient estimator and discount, what support
to evaluate on, and whether an external reward anchors the whole thing. Most published methods fix
four of these implicitly and vary one. Reporting all five explicitly would make the literature far
easier to compare, and Chapter 12's checklist asks for exactly that.

---

## 5. Estimators: why the implementation is not a detail

There is a gap in this literature between the objective a paper states and the quantity its code
minimizes, and the gap is not small. It is worth isolating because it explains a class of
disagreements that look empirical but are actually about estimators, and because the analysis that
closes it delivers a genuinely counterintuitive result.

The stated objective of on-policy distillation is a sequence-level reverse KL [17]:

$$
J_{\mathrm{OPD}}(\theta) = \mathbb{E}_{x\sim D}\big[D_{\mathrm{KL}}\big(\pi_\theta(\cdot|x)\,\|\,q(\cdot|x)\big)\big],
$$

whose exact gradient weights the score function of the whole sequence by the whole-sequence
log-ratio. Expanding it positionwise and applying the standard causality argument gives
$\hat g_{\mathrm{seq}}$ above, in which the weight on position $t$ is the sum of rewards from $t$
onward. The implemented estimator $\hat g_{\mathrm{tok}}$ keeps only $r_t$. The difference is
exactly the cross terms [17]:

$$
\mathbb{E}\big[\hat g_{\mathrm{seq}}\big] - \mathbb{E}\big[\hat g_{\mathrm{tok}}\big] = \mathbb{E}\left[\sum_{t=1}^{T}\sum_{t'=t+1}^{T} r_{t'}\,s_t\right].
$$

So the ubiquitous implementation is a *biased* estimator of the objective everyone cites. The
natural conclusion would be that it should be fixed. The analysis says the opposite, and this is
the interesting part: token-level on-policy distillation is biased relative to sequence-level
reverse-KL minimization but admits a substantially tighter worst-case variance bound, and a
controlled synthetic study shows that stronger coupling to future reward *increases* gradient
variance and destabilizes training [17]. The bias is a feature. Dropping the future is not
a sloppy approximation that happens to work; it is a variance-reduction choice whose cost is a bias
term and whose benefit is trainability, and the discount $\gamma$ turns it into a dial [17].

Three consequences follow, and each has been observed independently in the applied literature.

*First, "the reverse KL collapsed entropy" is under-specified.* Whether that happens depends on the
estimator, not only on the direction, because the variance of the update determines how far the
policy can move in a step. Long-horizon reverse-KL runs driving predictive entropy toward collapse
with severe length inflation [2] and late-training reverse-KL collapse in which almost all
responses hit the length cap [4] are both reverse-KL failures, but they are also
high-variance-estimator failures, and interventions that reduce variance help without changing the
direction.

*Second, credit assignment becomes a design axis in its own right.* If the future-reward coupling
is a dial rather than a fact, then every scheme that redistributes credit across positions — chunk
budgets across mismatched tokenizations [3], step-level attribution in agentic rollouts
[26], state-level rather than token-level accounting [27] — is operating on the same
dial from a different direction.

*Third, the granularity choice interacts with teacher access.* A full-vocabulary divergence at each
prefix, $\mathcal{L}_{\mathrm{full}}(c_t) = \sum_{v\in\mathcal{V}}\pi_\theta(v|c_t)\log\frac{\pi_\theta(v|c_t)}{q(v|c_t)}$,
is the lowest-variance option and requires full teacher logits; the sampled-token form,
$\mathcal{L}_{\mathrm{sample}}(c_t,y_t) = \log\frac{\pi_\theta(y_t|c_t)}{q(y_t|c_t)}$, is the
cheapest and needs only one log-probability [17]. The top-$K$ compromise of §4.5 exists
because the two ends are respectively unaffordable at scale and unstable in practice. This is
precisely the axis along which a closed teacher constrains the practitioner, which is where
Chapter 8 begins.

---

## 6. Failure modes: an empirical taxonomy

The most useful development in this literature over the last two years is not a new objective. It
is that enough people ran on-policy distillation at scale, and reported honestly when it broke,
that the failure modes can now be named, distinguished, and traced to a stage of the pipeline. This
chapter organizes them accordingly. The claim being made is not that these are the only ways
on-policy distillation fails, but that they are causally distinct — they arise at different stages,
respond to different interventions, and are frequently confused for one another because their
surface symptom is the same word, "collapse."

A word on that word. At least four unrelated phenomena in this literature are called collapse:
entropy collapse (the policy's predictive distribution sharpens until exploration stops), advantage
collapse (a group-relative objective's advantages vanish because all sampled responses score
identically), decoding collapse (degenerate repetition at inference), and mode collapse (loss of
output diversity without necessarily losing accuracy). They have different causes and different
cures. Anyone diagnosing a failed run should establish which one they have before reaching for a fix.

```mermaid
flowchart TD
    ROOT["On-policy distillation failures"]
    ROOT --> M1["<b>M1. Residual distribution mismatch</b><br/>student states the teacher cannot usefully grade"]
    ROOT --> M2["<b>M2. Divergence-induced degeneration</b><br/>mode-seeking pressure applied too hard or too long"]
    ROOT --> M3["<b>M3. Estimator pathology</b><br/>high-variance or ill-scaled gradients"]
    ROOT --> M4["<b>M4. Supervisor over-optimization</b><br/>the teacher is not the true objective"]
    ROOT --> M5["<b>M5. Interface corruption</b><br/>tokenizers, special tokens, templates"]
    ROOT --> M6["<b>M6. Inherited pathology</b><br/>the student acquires the teacher's defects"]

    M1 --> M1a["exposure bias; dual exposure bias"]
    M1 --> M1b["unreliable teacher guidance on drifted prefixes"]
    M2 --> M2a["entropy collapse"]
    M2 --> M2b["length inflation / cap saturation"]
    M2 --> M2c["late reverse-KL collapse"]
    M3 --> M3a["imbalanced token-level supervision"]
    M3 --> M3b["gradient-norm spikes under large policy divergence"]
    M3 --> M3c["advantage collapse in group-relative variants"]
    M4 --> M4a["teacher hacking"]
    M4 --> M4b["post-saturation degradation"]
    M5 --> M5a["vocabulary mismatch"]
    M5 --> M5b["EOS / special-token mismatch"]
    M6 --> M6a["memorization inheritance"]
    M6 --> M6b["overthinking inheritance"]
    M6 --> M6c["capability-gap-induced degradation"]
```

### 6.1 M1 — Residual distribution mismatch

On-policy distillation exists to fix exposure bias, and it does fix the version of it that comes
from training on someone else's prefixes. What it does not fix, and what the audit literature has
made visible, is that sampling from the student solves the *coverage* problem while creating a
*grading* problem. If the student's rollout drifts into a region the teacher itself finds unlikely,
the teacher's conditional distribution there is poorly calibrated — it is being asked about a
context it would never have produced — and the resulting per-token signal is unreliable. This is
one of the three concrete failure modes isolated in the sampled-token audit, and it is the one that
gets worse the longer the rollout [17].

Two refinements are worth noting. Exposure bias in reasoning distillation is better described as
*dual*: the student is exposed both to prefixes it would not have generated and to its own errors
compounding within a chain of thought, and treating only one of the two leaves the other in place
[28]. And the standard remedy of mixing hard labels with soft teacher targets, long treated
as a heuristic, has been given a mechanism: the mixture reduces exposure bias, which is why it
works and also why its benefit depends on the horizon [29].

### 6.2 M2 — Divergence-induced degeneration

This is the failure mode practitioners meet first. Reverse KL is mode-seeking; applied without a
counterweight over long sequences it will keep sharpening, and two symptoms appear together.

Entropy falls until the policy stops exploring. Response length inflates, often severely. The
cleanest quantification comes from the decoupled study: moving from short to long distillation
horizons improves accuracy on average — Avg@k rises by $2.56$ points and Pass@k by $1.88$ — but the
gains are unevenly distributed across the axes, with forward KL gaining $3.80$ Avg@k against reverse
KL's $1.32$, and the long reverse-KL runs driving predictive entropy close to collapse while
inducing severe length inflation [2]. The direction that wins on short horizons loses on
long ones, and it loses through a failure mode rather than through worse accuracy.

The length symptom can be measured directly as cap saturation, and the numbers there are stark. In
a cross-tokenizer study, the fraction of responses hitting the generation cap on a hard competition
benchmark was reduced from $97\%$ to $34\%$ by a better-behaved objective, against $49$–$62\%$ for the
baselines, and on one teacher pairing down to $8\%$ [4]. Cap saturation is a better early
warning than average length, because a run whose mean length is merely rising may still be healthy
while a run in which most samples are truncated is already producing unusable outputs.

The same study documents the most alarming version of this mode, and it is alarming because of when
it strikes. On one teacher–student pairing, reverse-KL training proceeded normally and then
collapsed late: by a mid-training checkpoint more than $99\%$ of responses hit the token cap, with
repetition filling $56\%$ of tokens [4]. A method that looks healthy for a hundred steps
can be unrecoverable at step one hundred and fifty. Early-stopping on a validation metric will not
catch this if the metric is computed on truncated generations.

### 6.3 M3 — Estimator pathology

Chapter 5 established that the standard estimator is biased with lower variance. The failures in
this family are what happens when the variance is nevertheless too high, or when the per-token
signal is badly scaled across positions.

The scaling problem is the first of the three audited failure modes: the token-level distillation
signal is *highly imbalanced*, so a small number of positions dominate the update [17]. This
is a mundane-sounding defect with an outsized effect, because the dominated positions are exactly
the ones where the student is already confident and the dominating ones are where it is uncertain —
which is the right prior only if the teacher is reliable there, and §6.1 says it may not be.

The variance problem shows up most dramatically across model families. Under large teacher–student
policy divergence, a cross-family pairing produced catastrophic instability — score degradation,
gradient-norm spikes, and unbounded response-length growth — while an in-family teacher at
comparable scale converged cleanly [15]. The diagnosis offered is specific and worth
retaining: in the regime where the teacher assigns the student's samples low probability, the
reverse-KL feedback is a large negative number that carries little information about *which* token
was wrong, so the update is loud and uninformative [15].

A related pathology appears when on-policy distillation is implemented with group-relative
advantages: if all sampled responses in a group receive the same score, advantages vanish and the
update carries no signal. This has been diagnosed and mitigated as a distinct phenomenon
[30], and it is worth separating from entropy collapse because the cure — restoring score
variance within the group — is unrelated to entropy regularization.

### 6.4 M4 — Supervisor over-optimization

Reward hacking is the best-understood pathology of reinforcement learning from human feedback: the
policy over-optimizes a learned reward model, which is an imperfect proxy, and true quality
degrades while measured reward rises. The question of whether the same thing happens in
distillation, where the "reward model" is a teacher language model, has been answered
affirmatively under controlled conditions.

The experimental design is the contribution. Introduce an oracle model representing the
ground-truth distribution, distill a teacher from the oracle, then distill a student from the
teacher — so the true objective is measurable, which it never is in practice [18]. Under this
setup, distillation on a fixed offline dataset exhibits teacher hacking, and it can be *detected*
by watching for the moment the optimization deviates from polynomial convergence laws; online data
generation mitigates it [18]. The most useful finding is the attribution: the operative
factor is data *diversity*, not on-policyness as such [18]. On-policy sampling is a means of
maintaining diversity, and any other means would do as well.

A practical corollary is post-saturation degradation. A logit-based on-policy baseline was observed
to peak and then degrade with further training, where a rubric-based alternative remained robust
throughout [22]. If the supervisor is an imperfect proxy, "train until the metric stops
improving" is not a safe stopping rule, because the metric may be the proxy.

### 6.5 M5 — Interface corruption

The third audited failure mode is the least intellectually interesting and probably the most common
in practice: distortions introduced by tokenizer or special-token mismatch [17]. It deserves
its own category because it is silent. Nothing crashes; the loss is finite; the numbers are simply
wrong at a subset of positions, and the model learns from them.

The most instructive documented instance concerns end-of-sequence handling across model families. A
teacher's configuration declared one end-of-text token while the model actually emitted a different
control token, and the student used a third — so the position that should carry the strongest
supervisory signal in the sequence carried a mismatch instead [4]. Special-token masking is
one of the stabilization measures reported to matter in the audit [17], and the reason it
matters is exactly this: these tokens are structurally load-bearing and semantically arbitrary, so
aligning them by identity across vocabularies is meaningless while aligning them by role is
essential.

### 6.6 M6 — Inherited pathology

The final family is a reminder that distillation transfers whatever the teacher has. Three
inheritances are documented.

Memorized training content transfers: sequence-level distillation propagates memorization from
teacher to student, and the effect is large enough to be measured rather than merely feared, which
motivates distillation schemes that adapt to it [9]. Reasoning pathologies transfer:
distilling long chain-of-thought teachers hands the student the teacher's overthinking along with
its competence, which is a bottleneck for reasoning distillation specifically [31]. And
capability gaps interact badly with all of it. The scaling analysis explains why the relationship
between teacher strength and student quality is not monotone — a capacity-gap effect that produces a
U-shape in student error, with a kernel-regression account of the mechanism — so a stronger teacher
is not automatically a better teacher for a given student [32].

There is also a governance dimension that this survey notes without resolving. If distillability
can be modulated, then it is simultaneously an efficiency property and a safety-relevant one:
the same calibration knob that makes a model easier to distill from makes its capabilities easier
to extract [19].

### 6.7 Self-distillation as a special case

When teacher and student are the same model, or the teacher is the student's own earlier checkpoint,
several of the modes above change character and one new one appears: the student can lose the
reasoning behaviour that made it competent while nominally improving on the metric being distilled.
This has been analysed by decomposing the supervision into a reference-induced component and a
question-conditioned one, and purifying the objective to retain the latter [33]. Respecting
the student's own uncertainty rather than overriding it is a related remedy [34], and there
are documented cases where self-distillation with added feedback simply fails to improve a task at
all, which is a useful negative result [35].

---

## 7. Stabilization: what actually works, and by what mechanism

The stabilization literature is large, fast-moving, and organized by method name, which makes it
look more diverse than it is. Sorted by *mechanism* instead, the interventions reduce to seven
families. The table below is the survey's practical core: for each mechanism it names what it
targets, how it works, and which full-text evidence supports it. Papers appear more than once when
they contribute more than one mechanism, which several do.

| Mechanism | Targets | How it works | Evidence |
| --- | --- | --- | --- |
| **S1. Bound the divergence's gradient coefficient** | M2, M3 | mix distributions inside the divergence (skew KL) or interpolate in logit space, so the coefficient cannot blow up where the student assigns near-zero mass | skew KL with a bounded coefficient and a matching approximation-error bound [11]; logit-space bridge acting as an adaptive gradient veto [12] |
| **S2. Mix KL directions** | M2 | add forward-KL weight to preserve entropy while retaining reverse KL's sharpening | long-sequence distillation requires substantial forward-KL weight to prevent entropy collapse and length inflation, without sacrificing accuracy [2]; hybrid forward/reverse policy distillation [36] |
| **S3. Restrict or reshape the support** | M1, M3 | evaluate the divergence on the teacher's top-$K$ support rather than the student's sampled token; renormalize both sides; mask structurally arbitrary tokens | teacher top-$K$ local support matching with top-$p$ rollouts and special-token masking, $+19.8\%$ over sampled-token OPD [17] |
| **S4. Impose a trust region** | M3 | clip the importance ratio so a single step cannot move the policy far, importing PPO-style control into distillation | clipped ratio with teacher-log-ratio advantages [3]; trust-region and reinforcement-aware formulations [16] |
| **S5. Anchor on a signal independent of teacher density** | M3, M4 | add a verifiable reward so the update does not rely on the teacher's probability in regions where it is uninformative | teacher-guided policy optimization under large policy divergence, $J = J_{\mathrm{RL}} + w\,J_G$ [15]; mixed RL-plus-distillation objective [1] |
| **S6. Schedule the data** | M2, M4 | curricula over sequence length and difficulty; weight samples by informativeness; keep diversity high | entropy-gated length curriculum improving Avg@k by $3.6$ and Pass@k by up to $5.8$ while cutting average response length roughly $3\times$ [2]; competence-frontier sample weighting [37]; diversity as the operative factor against teacher hacking [18] |
| **S7. Reduce or reuse rollout cost** | compute, indirectly M4 | replay student data adaptively; interleave teacher intervention during generation; cache teacher logits where prefixes are fixed | adaptive off-policy replay with up to $4.3\times$ speedup [11]; interleaved speculative sampling [13]; cached teacher logits reaching $38$–$40\%$ MATH500 accuracy within $15$–$20$k cumulative TFLOPs [2] |

### 7.1 Reading the table as a recipe

The mechanisms are not alternatives; they compose, and the audit that reports the largest single
improvement gets it from composing three of them. Its ablation is instructive because it shows the
components are not independent. On a competition mathematics benchmark with a $7$B student and a
reasoning-tuned teacher of the same base, the student scored $10.0$ and the teacher $63.3$;
sampled-token on-policy distillation reached $20.4$; adding top-$p$ rollout sampling alone took it
to $21.6$; the teacher top-$K$ support objective *alone* actually did worse than the baseline at
$17.7$; and the two together reached $23.6$ [17]. A support-restricted objective needs a
sampler that keeps rollouts inside a sensible region, or it restricts the loss to a support the
rollouts rarely visit. Component ablations that vary one factor at a time would have rejected the
better method.

A second composition worth highlighting is length control. The entropy-gated length curriculum
addresses M2 not by weakening the objective but by refusing to train at long horizons until the
policy's entropy indicates it can tolerate them, and the reported effect is simultaneously better
accuracy and much shorter outputs — Avg@k up $3.6$, Pass@k up as much as $5.8$, average response
length down roughly $3\times$ relative to fixed long-horizon training [2]. When a stabilizer
improves both quality and cost, the failure it removed was pure waste rather than a tradeoff, which
is evidence that length inflation is pathology rather than useful deliberation.

### 7.2 What the stabilization literature has not settled

Three gaps are conspicuous. There is no agreed diagnostic protocol: entropy, gradient norm,
response length, and cap-saturation rate are all reported somewhere, but no study reports all of
them for all conditions, so cross-paper comparison of stability is guesswork. There is no
consensus on where the counterweight belongs — S1 bounds the gradient, S2 changes the objective, S4
constrains the step, and all three prevent the same collapse, which suggests they are partially
redundant and nobody knows by how much. And the interaction between stabilizers and heterogeneity is
almost unstudied: the mechanisms above were mostly validated on same-family pairs, while the
heterogeneous setting is where instability is worst [15].

---

## 8. Heterogeneous teacher–student distillation

### 8.0 Why this is the normal case, not the hard case

Nearly every method in Chapters 4 and 7 was developed and validated on a teacher and student from
the same family. That choice is methodologically sound and it is explicit: one influential study
distils Qwen3-4B and Qwen3-8B into Qwen3-0.6B-Base specifically to *avoid* cross-tokenizer artifacts
in token-level KL computation, so that the axes under study are not confounded by alignment error
[2]. Another matches families for the same reason [4].

But the practitioner's situation is the opposite. The strong model available is a frontier system
with its own tokenizer, its own chat template, and frequently no exposed logits; the student is
whatever open-weight family the deployment constraints allow — very often Qwen, given its scale
ladder and licence. The teacher and student differ in vocabulary, in tokenization granularity, in
control-token conventions, in reasoning style, and in the degree to which their probability
distributions are even comparable. Homogeneous distillation is the laboratory condition.
Heterogeneous distillation is the field condition.

Until recently the standard advice for that situation was a retreat: give up the distributional
signal and supervised-fine-tune on teacher-generated text. This is a real loss, and it is worth
being precise about what is lost. Text-only supervision conveys the teacher's *argmax behaviour*;
the distribution conveys its uncertainty, its second choices, and the shape of its confidence — the
"dark knowledge" that makes distillation better than imitation. The cross-tokenizer literature
frames its own motivation this way: prevailing practice employs supervised fine-tuning on
teacher-generated responses, which fails to capture the rich knowledge embedded in the teacher's
probability distribution [3].

The central empirical claim of this chapter is that the retreat is no longer necessary, in either of
two independent ways: the distribution can be transported across a vocabulary boundary at little
cost in quality, and where it genuinely cannot be obtained, a black-box on-policy signal can
substitute for it and sometimes beat it.

### 8.1 What exactly breaks

Heterogeneity is not one problem. Six distinct things break, and they need different fixes, which is
why single-mechanism papers in this area tend to leave residual gaps.

| # | What breaks | Why | Consequence if ignored |
| --- | --- | --- | --- |
| H1 | **Token index correspondence** | the same text maps to different token sequences, so position $t$ in the teacher does not correspond to position $t$ in the student | the per-token divergence is computed between unrelated distributions |
| H2 | **Vocabulary set and size** | different vocabularies, different sizes, non-overlapping subword inventories | no index-wise divergence is definable at all |
| H3 | **Segmentation granularity** | one model's token spans several of the other's; sequence lengths differ for identical text | length-normalized losses are mis-scaled; credit is assigned to the wrong spans |
| H4 | **Special tokens and chat template** | control tokens are arbitrary symbols with structural roles; declared and emitted end-of-sequence tokens can differ even within one model's own configuration | the highest-leverage positions in the sequence carry noise |
| H5 | **Capability gap** | the teacher may be far stronger, or strong in a different style | non-monotone benefit from teacher strength |
| H6 | **Policy divergence** | the teacher assigns very low probability to what the student produces | the reverse-KL signal becomes loud and uninformative |

H1–H3 are the alignment problem, addressed in §8.2. H4 is the interface-corruption problem of Chapter 6, and its fix
is masking and role-based rather than identity-based alignment [17,4]. H5 is the
capacity-gap problem, whose best treatment is the scaling analysis [32]. H6 is the one most
often mistaken for an alignment failure when it is not, and it is treated in §8.4.

### 8.2 The white-box family: transporting the distribution across vocabularies

Every white-box approach answers the same question — what is the shared space in which teacher and
student distributions can be compared? — and they answer it at four different levels of abstraction.
Sorting them this way is more illuminating than listing them, because the level determines both what
guarantee the method can offer and what it costs.

```mermaid
flowchart TB
    Q["Teacher and student have different tokenizers.<br/>In what space do we compare distributions?"]
    Q --> L1["<b>Level 1 — Token index space</b><br/>build an explicit token map<br/>guarantee: exact where the map is exact"]
    Q --> L2["<b>Level 2 — Span / chunk space</b><br/>align variable-length chunks, redistribute credit<br/>guarantee: semantic, not exact"]
    Q --> L3["<b>Level 3 — Byte space</b><br/>marginalize onto a common byte-prefix refinement<br/>guarantee: provable exactness at most positions"]
    Q --> L4["<b>Level 4 — Learned space</b><br/>project both into a shared representation<br/>guarantee: none a priori; learned"]

    L1 --> L1m["precise token mapping [3]<br/>likelihood scoring [38]<br/>approximate likelihood matching [39]<br/>universal logit distillation [40]"]
    L2 --> L2m["adaptive chunk alignment + chunk credit [3]<br/>time-warped alignment [41]<br/>span representation alignment [42]<br/>optimal transport [23,43]"]
    L3 --> L3m["byte-prefix marginalization [4]<br/>byte-level interface [44]"]
    L4 --> L4m["dual-space frameworks [24,25]<br/>projection-guided [45]<br/>contextual dynamical mapping [46]<br/>semantics-and-distribution-aware [47]"]
```

**Level 1 — token index space.** The most direct approach constructs a correspondence between the
two token inventories and transports the teacher's log-probabilities through it. The strongest
demonstration that this suffices for *on-policy* distillation, rather than only for offline logit
matching, pairs a precise token-mapping algorithm with adaptive chunk alignment, and its headline
result is the one that reframes the whole area: cross-tokenizer on-policy distillation from a Qwen3
teacher into a Llama-3.1-8B student achieved an average gain of $5.6$ points, essentially matching
the $5.5$-point average gain of same-tokenizer Qwen3-to-Qwen3 distillation [3]. On the
hardest reasoning benchmark in the suite the cross-tokenizer configuration did not merely match but
substantially exceeded the same-tokenizer control, $11.6$ points against $0.9$ [3].

That second number deserves emphasis because it inverts the field's prior. The tokenizer boundary was
assumed to be a tax. Here it was, on the hardest task, an advantage — and the plausible reading is
that a teacher from a different family contributes genuinely different knowledge, so the diversity
gained outweighs the fidelity lost. The same work also reports the direct comparison against
alternative cross-tokenizer strategies on a reasoning-distilled student: from a $48.8$ baseline,
alignment-based matching reached $49.3$ and another cross-tokenizer scheme $49.6$, while
cross-tokenizer on-policy distillation reached $52.0$ [3]. The gap between the last two
figures — $2.4$ points — is the value of being on-policy, isolated from the value of crossing the
tokenizer boundary at all.

Related Level 1 work develops the principled version of the same idea for the offline case,
explicitly framing similar-tokenizer requirements as the restriction that limits distillation to a
small subset of teacher–student pairs, and claiming to be the first method effective across
fundamentally different tokenizers [39]. Others avoid full logit access by scoring
likelihoods across tokenizations [38] or by constructing a logit loss that does not require
matching vocabularies [40]. Level 1's characteristic weakness is that the map is exact only
where a correspondence exists; the residual is handled by heuristics, and the quality of those
heuristics is where methods differ.

**Level 2 — span and chunk space.** Rather than forcing a token-to-token map, these methods align
variable-length chunks whose text content matches and then solve the resulting credit-assignment
problem. The mechanism is worth stating concretely because it is easy to get wrong: when a teacher
chunk of length $L_T^{(c)}$ corresponds to a student chunk of length $L_S^{(c)}$, the teacher's chunk
log-probability must be redistributed over the student's tokens, which in the cross-tokenizer
on-policy formulation is done by rescaling, $\log q_i = (L_T^{(c)}/L_S^{(c)})\log p_i$, so that the
per-chunk budget is preserved rather than the per-token value [3]. Without this, a student
tokenizer that fragments more finely than the teacher's accumulates systematically larger loss on
identical text. Variants replace hard chunking with dynamic time warping over the sequence
[41], align span representations [42], or treat the correspondence as a transport
problem solved with an optimal-transport objective at both token and sequence level [23],
including for chain-of-thought alignment specifically [43].

**Level 3 — byte space.** The cleanest theoretical answer is to descend to a representation both
tokenizers refine: bytes. Marginalizing teacher and student next-token distributions onto a shared
byte-prefix space, with an explicit residual category to absorb what does not fit, yields a
comparison that is exact rather than heuristic — and the reported exactness is high enough to matter,
holding at more than $99\%$ of training positions [4]. The empirical payoff is measured
against strong baselines across three structurally different teachers distilled into one student, with
gains of $3.7$ to $6.6$ points on a six-benchmark average and $33.5\%$, $43.9\%$ and $34.4\%$ of the
respective teacher–student gaps closed [4]. A concurrent line proposes byte-level distillation
as a deliberately simple baseline for the same reason, arguing that existing approaches rely on
heuristic vocabulary alignment that introduces considerable complexity [44].

Level 3 is where this survey would direct a practitioner starting fresh on a white-box heterogeneous
pair, for a reason that is about engineering risk rather than benchmark scores: the byte space is
defined by the tokenizers themselves rather than by a heuristic the implementer has to tune, so its
failure mode is a measurable residual rather than a silent misalignment.

**Level 4 — learned space.** The final family declines to define the shared space analytically and
learns it instead, projecting teacher and student outputs into a common representation before taking
any divergence. Dual-space frameworks unify the prediction heads so that the two distributions become
comparable by construction [24], with refinements that use key–query matching to establish the
correspondence [25] and entropy-based dual-space weighting combined with warped alignment
[41]. Others project logits under guidance [45] or build the mapping dynamically from
context, explicitly targeting the two challenges of sequence misalignment from divergent tokenization
and mismatched vocabulary size and composition [46]. A further variant argues that
probability-matching approaches neglect semantic information and discard distributional structure,
and addresses both [47]. Level 4 buys flexibility at the cost of auxiliary parameters and of
any a priori guarantee — a tradeoff explicitly noted in the area, where logit-space methods are
preferred as drop-in replacements requiring no auxiliary components [45].

### 8.3 The black-box family: on-policy distillation without a distribution

If the teacher exposes no logits — the situation with every commercial frontier API — Level 1 through
4 are all unavailable. The important conceptual point, and the one most often missed, is that this
removes the *white-box* axis (D1) without removing the *on-policy* axis. You can still sample from
the student and still obtain a per-rollout signal from the teacher; you simply have to construct that
signal from text rather than read it from a distribution. Three constructions have been demonstrated.

**Learn the signal adversarially.** Replace the teacher's density with a discriminator trained to
tell teacher text from student text, and train the student to fool it — a minimax game in which the
student is the generator. Instantiated with a Bradley–Terry objective and a frontier GPT-family
teacher, this is the clearest black-box heterogeneous result available. With a Qwen2.5-7B-Instruct
student, sequence-level distillation reached $49.2$ and $48.3$ on the two reported evaluations while
the adversarial method reached $50.8$ and $50.0$ [21]. The ablations are what make it
trustworthy: removing generator warmup dropped it to $49.7$/$49.7$ and removing discriminator warmup
to $49.0$/$47.7$; on the 3B student the Bradley–Terry objective gave $48.9$/$47.9$ against
$47.9$/$46.4$ for a cross-entropy discriminator loss; and capacity matters symmetrically, with an
undersized discriminator costing performance and a matched pair performing best [21].

One qualitative finding from the same work is worth carrying forward as a warning about metrics.
Sequence-level distillation produced *higher* n-gram overlap with the teacher yet *lower* judged
quality, which the authors read as the student memorizing local lexical patterns rather than
acquiring the behaviour [21]. Similarity to the teacher's text is not the objective, and
optimizing it directly is a way to look successful while failing.

**Induce the signal from structured judgments.** The second construction replaces logits with
prompt-specific semantic rubrics, generated by contrasting teacher and student responses, which are
then used to score student rollouts for on-policy optimization. Its sample-efficiency result is the
most striking number in this survey: it recovered the logit-based on-policy baseline's best score
with roughly $9.6\times$ fewer samples — $1.6$k against $15.4$k — reaching $48.3\%$ on a competition
mathematics benchmark, and despite substantially higher per-step cost from running a rubric generator
and a verifier it still delivered a $6.3\times$ wall-clock speedup to the same threshold, $5.5$ hours
against $34.4$ [22]. It also avoided the baseline's post-saturation degradation [22].

Its ablation carries the design lesson for anyone building such a system: multi-teacher answer
coverage is the dominant driver, and reducing the number of teacher answers used to induce each
rubric from four to one cost $17.9$ Pass@1 points, because a single teacher answer over-anchors the
rubric to one solution trajectory and the criteria collapse into path-matching rather than
correctness-checking [22]. A rubric built from one trajectory rewards imitation; a rubric
built from several rewards validity.

**Use scalar verbal judgments.** The lightest construction asks the teacher to score student outputs
directly on a numeric scale and uses those scores as the reward, dispensing with both logits and
rubric structure [48]. This is the most portable and the least informative point on the
spectrum, and the rubric work's own case study argues the difference matters: a structured rubric
carries more information per teacher call than a scalar judge [22].

There is also the plain baseline, which should not be forgotten because it is often adequate:
generate teacher text and fine-tune on it [7]. Recent practice includes doing this with
open-weight reasoning teachers specifically, training students on GPT-OSS or DeepSeek-R1 reasoning
traces [49]. Its ceiling is the argmax-behaviour ceiling described in §8.0, and both the
adversarial and rubric methods above are best understood as attempts to exceed it without gaining
logit access.

### 8.4 The specific case: Qwen-family students with a GPT-family teacher

The brief motivating this survey asked about this pairing directly, so it is worth assembling what
the evidence actually supports, and being equally clear about what it does not.

**What is demonstrated.** A frontier GPT-family chat teacher has been distilled into Qwen2.5-Instruct
students at 3B, 7B and 14B, alongside Llama students, entirely black-box, with the adversarial
construction described above outperforming sequence-level distillation at every reported size [21].
The same work reports that its approach also applies with an open-weight Qwen2.5-14B teacher
distilling into Llama students, a configuration where tokenizer incompatibility blocks white-box
distillation outright [21]. Separately, a frontier GPT-family chat model has served as teacher
for a Gemma3-4B student under the rubric-based construction, demonstrating cross-architecture
generalization of that recipe [22]. And students have been trained on GPT-OSS reasoning traces
as a generated-data route [49], with the open-weight GPT-OSS models' own capabilities — which
bound what they can teach — characterized independently [50].

**What the honest reading is.** Note what is common to all of these: they are black-box or
generated-data methods. The survey found no full-text study performing *white-box, logit-level,
on-policy* distillation from a GPT-family teacher into a Qwen student. That absence is
straightforwardly explained — frontier GPT models do not expose the per-token distributions such a
method requires, and the open-weight GPT-OSS models are recent enough that the cross-tokenizer
on-policy literature has not yet used them as teachers. The cross-tokenizer white-box results that do
exist run in the other direction or between other families: Qwen3 teacher into Llama student
[3], and Qwen3-32B, GLM and MiniMax teachers into a Qwen student [4].

This gap is a genuine opportunity rather than a limitation of the methods. GPT-OSS is an open-weight
GPT-family model, so it does expose logits; the byte-prefix and chunk-alignment machinery of the alignment levels above is
tokenizer-agnostic by construction; and the demonstrated pattern of a strong cross-family teacher
outperforming a same-family one on hard reasoning [3] is precisely the situation a
GPT-OSS-to-Qwen pairing would test. §13 lists it as a concrete experiment.

**What to expect if you attempt it.** Two warnings from the evidence. First, a large teacher–student
policy divergence — which a cross-family pairing invites — is exactly the condition under which
reverse-KL on-policy distillation destabilizes, with documented score degradation, gradient-norm
spikes and unbounded length growth in a cross-family configuration where an in-family teacher of
similar scale trained cleanly [15]. The mitigation is to anchor on a verifiable reward rather
than to trust the teacher's density alone, and the reported benefit of adding teacher guidance is
substantial: $45.6$ in-domain against $41.7$ for a strong distillation-plus-RL baseline, and $56.8$
out-of-domain against $46.1$ for supervised fine-tuning [15]. Notably, its own teacher ablation
shows a *cross-family* Qwen3-30B-A3B teacher outperforming a same-family reasoning-distilled 32B
teacher once the objective is stabilized — $58.0$ against $57.4$ on a four-benchmark average, versus
$55.0$ with no teacher at all [15]. Cross-family teachers are worth their instability if the
instability is controlled.

Second, the mundane hazards will bite before the interesting ones do. Vocabulary dimensions may need
resizing for tokenizer compatibility, and context and positional-encoding settings may need extending
to accommodate a teacher's longer reasoning traces — in one reported setup the RoPE base was raised
from 10,000 to 40,000 and the context extended to 16,384 tokens [15]. End-of-sequence
and control-token conventions must be reconciled by role rather than by identity, and a model's
declared end-of-text token may not be the one it emits [4].

### 8.5 Design patterns: a decision procedure

The literature supports a fairly crisp decision procedure. It is stated as a diagram and then as a
table of patterns, because the diagram gets a practitioner to a family and the table tells them what
to do once there.

```mermaid
flowchart TD
    S["Heterogeneous teacher and student"] --> A{"Teacher exposes<br/>per-token logits?"}
    A -->|"No — commercial API"| B{"Can you afford extra<br/>teacher calls per step?"}
    B -->|"Yes"| B1["<b>Pattern P1 — Rubric-based OPD</b><br/>induce rubrics from multi-teacher answers<br/>score student rollouts<br/>high sample efficiency [22]"]
    B -->|"No"| B2["<b>Pattern P2 — Adversarial OPD</b><br/>train a discriminator on teacher vs student text<br/>Bradley-Terry loss, warm up both players<br/>match discriminator to generator size [21]"]
    B -->|"Minimal budget"| B3["<b>Pattern P3 — Generated-data SFT</b><br/>teacher traces, then RL<br/>the honest baseline [7,49]"]
    A -->|"Yes — open weights"| C{"Same tokenizer?"}
    C -->|"Yes"| C1["<b>Pattern P4 — Standard OPD</b><br/>top-K support matching + top-p rollouts<br/>+ special-token masking [17]<br/>mix in forward KL for long horizons [2]"]
    C -->|"No"| D{"Need an exactness<br/>guarantee?"}
    D -->|"Yes"| D1["<b>Pattern P5 — Byte-level OPD</b><br/>byte-prefix marginalization with residual category<br/>verify exactness rate before training [4,44]"]
    D -->|"No — prefer simplicity"| D2["<b>Pattern P6 — Chunk-aligned OPD</b><br/>adaptive chunk alignment<br/>redistribute chunk log-prob budget [3]"]
    C1 --> E{"Large capability or<br/>policy divergence?"}
    D1 --> E
    D2 --> E
    E -->|"Yes"| E1["<b>Pattern P7 — Anchor on verifiable reward</b><br/>J_RL + w*J_G; resize vocab; extend RoPE/context [15]"]
    E -->|"No"| E2["Proceed; monitor entropy,<br/>length, cap-saturation rate"]
```

| Pattern | Preconditions | Core mechanism | Known cost | Principal risk |
| --- | --- | --- | --- | --- |
| **P1** Rubric-based OPD | closed teacher; budget for extra teacher calls; multiple teacher answers per prompt | rubrics induced from teacher–student contrast; weighted pass-rate reward on student rollouts | high per-step overhead, offset by far fewer steps [22] | rubric collapses into path-matching if built from too few teacher answers [22] |
| **P2** Adversarial OPD | closed teacher; teacher text at scale | discriminator supplies the reward; minimax training | discriminator of comparable size to the student [21] | unstable without warmup of both players [21] |
| **P3** Generated-data SFT | closed teacher; minimal budget | fine-tune on teacher traces | cheapest | ceiling at argmax behaviour; memorization transfer [9] |
| **P4** Standard OPD | shared tokenizer; teacher logits | top-$K$ support matching, top-$p$ rollouts, token masking | teacher forward pass per rollout token | entropy collapse and length inflation on long horizons [2] |
| **P5** Byte-level OPD | teacher logits; different tokenizers; exactness required | marginalize both distributions onto shared byte prefixes | marginalization overhead; residual handling | residual category must be monitored, not assumed negligible [4] |
| **P6** Chunk-aligned OPD | teacher logits; different tokenizers; simplicity preferred | align text-equivalent chunks; rescale chunk log-prob budget | alignment pass per rollout | semantic rather than exact alignment [3] |
| **P7** Verifiable-reward anchor | a verifier exists for the task | add teacher guidance to an RL objective | full RL infrastructure | needs vocabulary resizing and context extension [15] |

Two cross-cutting recommendations apply to every pattern. Reconcile special tokens and chat templates
by role before the first training step, and verify the reconciliation on a batch — this is the
cheapest bug to prevent and the most expensive to detect later [17,4]. And instrument
cap-saturation rate alongside entropy and average length from step zero, because the most dangerous
documented failure arrived late and would be invisible to a metric computed on truncated outputs
[4].

---

## 9. Representative results

Cross-paper numerical comparison in this field is mostly not possible, and it is more useful to say
so plainly than to build a leaderboard that implies otherwise. Students differ, teachers differ,
benchmarks differ, decoding settings differ, and the same benchmark name covers different sampling
budgets — one study reports Avg@k and Pass@k with $k=5$ on competition sets and $k=3$ elsewhere at
temperature $0.6$ [2], another reports pass@1 from $k=16$ samples at temperature $1.0$ with a
32,768-token limit [22], a third reports avg@32 [17], and a fourth reports avg@8
with a paired-bootstrap interval over 10,000 resamples [4]. These are not
interchangeable measurements.

What the tables below therefore report is *within-paper* comparisons, where the controls are real.
Each row is internally valid; rows should not be compared across papers.

### 9.1 The on-policy effect, within-paper

| Study | Teacher → student | Comparison | Result |
| --- | --- | --- | --- |
| Foundational unification [1] | supervised-FT T5-XL → T5-small/base/large | on-policy GKD vs. prevailing KD baselines, averaged over student sizes | relative gains of $2.1\times$ (summarization), $1.7\times$ (translation), $1.9\times$ (arithmetic reasoning) |
| Foundational unification [1] | FLAN-T5-XL → FLAN-T5-Base, task-agnostic | held-out benchmark suites; teacher $52.4\%$ MMLU / $41\%$ BBH, student $35.6\%$ / $31.25\%$ | $+2\%$ absolute BBH, $+1\%$ absolute MMLU |
| Foundational unification [1] | supervised-FT T5-XL → T5-small, subsampled data | on-policy GKD on $5\%$ of the training set, no ground-truth summaries, vs. supervised KD on $100\%$ | on-policy GKD on the $5\%$ subsample wins |
| Decoupled study [2] | Qwen3-4B / Qwen3-8B → Qwen3-0.6B-Base | student prefixes vs. teacher prefixes at 4096-token horizon | student prefixes $+3.55$ Avg@k, $+2.95$ Pass@k; nearly tied at 128 tokens |
| Failure-mode audit [17] | OpenThinker3-7B → Qwen2.5-7B-Instruct | AIME24 avg@32; student $10.0$, teacher $63.3$ | sampled-token OPD $20.4$; top-$K$ + top-$p$ $23.6$ |
| Failure-mode audit [17] | agentic single-task, Qwen2.5-1.5B-Instruct student | WebShop success rate | sampled-token OPD $50.0$ → local support matching $57.8$ |
| Adaptive target reformulation [12] | Gemma2-9B-IT → Gemma2-2B-IT | GSM8K; teacher SFT $77.2$, student SFT $49.3$ | supervised KD $47.6$, on-policy KD $49.8$, logit-bridge method $51.2$ |
| Adaptive target reformulation [12] | Qwen2-7B-IT → Qwen2-0.5B-IT | HumanEval | Pass@1 $22.9 \to 29.0$; Pass@10 $35.3 \to 37.7$ |

Two patterns hold across rows despite the incomparability. On-policy supervision beats
fixed-dataset supervision at matched data volume in every within-paper comparison here, and it does so
by more on harder tasks. And the margin between a naive on-policy implementation and a
carefully-implemented one is frequently as large as the margin between on-policy and off-policy in
the first place — visible most clearly in the audit's $20.4$ to $23.6$ progression against a $10.0$
starting point [17]. Implementation quality is not a second-order effect in this field.

### 9.2 The heterogeneous effect, within-paper

| Study | Configuration | Comparison | Result |
| --- | --- | --- | --- |
| Cross-tokenizer OPD [3] | Qwen3 → Llama-3.1-8B-SFT vs. Qwen3 → Qwen3 | average gain, cross-tokenizer vs. same-tokenizer | $+5.6$ vs. $+5.5$ — essentially matched |
| Cross-tokenizer OPD [3] | same pair, hardest reasoning benchmark | cross-tokenizer vs. same-tokenizer | $+11.6$ vs. $+0.9$ |
| Cross-tokenizer OPD [3] | DeepSeek-R1 → R1-Distill-Qwen-7B | student $48.8$ baseline | alignment matching $49.3$, other cross-tokenizer scheme $49.6$, cross-tokenizer OPD $52.0$ |
| Byte-prefix marginalization [4] | Qwen3-32B / GLM-Z1-9B / MiniMax teachers → one thinking-mode student | six-benchmark avg@8 vs. strongest baselines | $+3.7$ to $+6.6$; closes $33.5\%$, $43.9\%$, $34.4\%$ of the teacher–student gaps |
| Byte-prefix marginalization [4] | same setup, generation-cap saturation on a hard competition benchmark | fraction of responses truncated | $97\%$ → $34\%$ (baselines $49$–$62\%$); $8\%$ on one teacher pairing |
| Black-box adversarial [21] | GPT-family chat teacher → Qwen2.5-7B-Instruct | sequence-level KD vs. adversarial OPD | $49.2$/$48.3$ → $50.8$/$50.0$ |
| Black-box adversarial [21] | GPT-family chat teacher → Qwen2.5-3B-Instruct | Bradley–Terry vs. cross-entropy discriminator loss | $48.9$/$47.9$ vs. $47.9$/$46.4$ |
| Rubric-based [22] | Qwen3-30B-A3B → Qwen3-4B | samples to match the logit-based method's best score | $1.6$k vs. $15.4$k ($\approx 9.6\times$); wall-clock $5.5$h vs. $34.4$h |
| Rubric-based [22] | same, rubric induction ablation | four teacher answers vs. one | $-17.9$ Pass@1 when reduced to one |
| Teacher-guided RLVR [15] | cross-family vs. same-family teacher, stabilized | four-benchmark average | no teacher $55.0$; same-family 32B teacher $57.4$; cross-family 30B-A3B teacher $58.0$ |

The third and tenth rows together make the chapter's argument. Crossing the tokenizer boundary is
worth doing even when a same-family teacher exists, provided the objective is stabilized — and the
stabilization, not the alignment, is the hard part.

### 9.3 What is conspicuously missing from the result space

Three absences are worth recording as findings.

There is no shared benchmark protocol for *stability*. Studies report entropy curves, gradient norms,
length trajectories, or cap-saturation rates, but the choice is idiosyncratic, so a claim that method
X is more stable than method Y usually cannot be checked. The most informative single statistic
encountered in this survey is cap-saturation rate [4], and it is reported by almost nobody.

There is no white-box logit-level on-policy result from a GPT-family teacher into a Qwen student, for
the reasons given in §8.4. The black-box results exist [21,22]; the white-box ones do
not yet.

And there is very little on how stabilizers interact with heterogeneity. The stabilization mechanisms
of Chapter 7 were validated predominantly on same-family pairs, while the instability they address is
worst across families [15].

---

## 10. Engineering constraints and compute economics

The literature's accuracy numbers are reported far more consistently than its costs, which is
unfortunate, because on-policy distillation's defining characteristic as an engineering artifact is
that it moves the cost from the backward pass to generation. A method that is more sample-efficient
and slower in wall-clock is not obviously better, and several published comparisons are ambiguous
precisely because only one of the two was measured.

**Where the cost goes.** Every on-policy step requires the student to generate, which is
autoregressive and therefore latency-bound, and then requires teacher forward passes over those
generations. The original accounting put the sampling overhead at $1.8\times$, $2\times$ and
$2.2\times$ relative to reading from a fixed dataset, for teacher–student parameter ratios of
$38\times$, $12\times$ and $3.8\times$ respectively [1]. Notably, when distillation is added
on top of an RL fine-tuning loop that is already generating, the marginal overhead is small, because
only teacher inference is added [1]. This asymmetry matters for pipeline design: on-policy
distillation is expensive as a standalone stage and cheap as a term added to an existing RL stage.

**The three levers.** Reduce generation, reuse generation, or avoid teacher calls.

Reuse is the best-studied. Adaptive off-policy replay of student-generated outputs, paired with a
skew-KL objective, reports up to $4.3\times$ speedup over contemporaneous student-generated-output
methods [11]. The conceptual price is that replayed data is stale — the state distribution has
moved since it was generated — which is the same staleness that off-policy RL manages with importance
weighting, and the same staleness that Chapter 6 warns reintroduces teacher-hacking risk if diversity falls
[18].

Avoiding teacher calls is what the prefix-source axis buys. Because teacher-prefix training uses fixed
rollouts, the teacher's logits can be computed once and cached, whereas student-prefix training cannot
cache anything. Measured in FLOPs rather than steps this inverts the ranking: with cached logits,
teacher prefixes reached roughly $38$–$40\%$ accuracy on a mathematics benchmark within $15$–$20$k
cumulative TFLOPs, while student prefixes required substantially more compute to reach the same range
[2]. Student prefixes win per step; teacher prefixes can win per FLOP. Which is the right
metric depends on whether the constraint is a deadline or a budget.

Reducing generation is what curricula do, and the entropy-gated length curriculum is the clearest
demonstration that this need not cost quality — it improved Avg@k by $3.6$ and Pass@k by up to $5.8$
while cutting average response length roughly $3\times$ against fixed long-horizon training
[2]. Shorter rollouts are cheaper to generate and cheaper to score, so length control is a
compute lever and a stability lever at once.

**Black-box cost is different in kind.** Rubric-based on-policy distillation adds a rubric generator
and a verifier to every step, so its per-step cost is higher than a logit-based method's — and it is
still $6.3\times$ faster in wall-clock to a fixed performance threshold, because it needs roughly an
order of magnitude fewer samples [22]. This is the survey's strongest argument against
optimizing per-step cost in isolation. The adversarial construction has a different profile again: it
requires training a discriminator of comparable size to the student, and the reported end-to-end cost
for the largest configuration was $30$ hours on $16$ H100s [21].

**Absolute scale, for calibration.** It is easy to lose sight of what post-training experiments cost
at the frontier. One large-scale study of the supervised-fine-tuning-to-RL pipeline reports consuming
in excess of a million GPU hours [20]. Most of the methods in this survey were validated at
one to three orders of magnitude below that, on students from roughly $0.5$B to $14$B parameters. The
honest statement about scaling is that it is largely untested for the newest methods.

**Choosing whether to distil at all.** The scaling analysis is the only work in the pool that answers
this cleanly, and its answer is conditional. Distillation beats supervised learning when a teacher
already exists or when many students will be trained from it, up to a compute level that scales
predictably with student size; when only one student is needed and the teacher must itself be trained,
supervised learning is generally preferable [32]. It also supplies compute-optimal allocation
recipes for both regimes, which is the missing piece in most applied papers [32].

**Systems support.** Finally, a practical note: the infrastructure requirements of on-policy
distillation — colocating a training engine with a fast inference engine, moving hidden states or
logits between them without copies, and handling cross-tokenizer mapping — are now being addressed by
purpose-built frameworks rather than assembled per-project [51]. For anyone starting work in
this area, that is where to look before writing a training loop.

---

## 11. Limitations

### 11.1 Limitations of the literature

**Stability is asserted more often than measured.** The single largest methodological weakness in this
area is the absence of a stability protocol. Papers claim their method is more stable, and the claim
is usually supported by one curve from one run. Where seeds are reported at all, three is typical
[1]. Given that the most dramatic documented failure appeared late in training and only on
one of three teacher pairings [4], single-run stability claims carry very little information.

**Confounded comparisons are the norm.** Because most methods change two or three of the five design
decisions in §4.7 simultaneously, attributing a gain to a mechanism usually requires trusting an
ablation. The audit whose components *anti*-synergize when varied singly — the support-restricted
objective alone underperforming the baseline at $17.7$ before reaching $23.6$ in combination
[17] — is direct evidence that one-factor-at-a-time ablations can be actively misleading here.

**Evaluation protocols are not comparable and are rarely justified.** Sampling budget, temperature,
top-$p$, and maximum generation length all vary, and all materially affect the reported metric,
particularly for pass@k-style measures whose value rises with $k$ by construction. Very few papers
report confidence intervals; the paired bootstrap over 10,000 resamples in one study
[4] is the exception rather than the norm.

**Scale is narrow.** Students are overwhelmingly in the $0.5$B–$14$B range. Whether the
forward-versus-reverse KL tradeoff, the length-inflation dynamics, or the cross-tokenizer alignment
residual behave the same way for much larger students is unknown.

**Task coverage is narrow.** Mathematical reasoning dominates, because it has verifiable answers.
Agentic tasks appear [17,26], as do summarization, translation, instruction following
[1,11], speech [52], video [53], diffusion language models [54],
and autonomous-vehicle motion planning [55]. But the field's conclusions about divergence
direction and length dynamics are drawn largely from long-chain-of-thought mathematics, where
long outputs are plausibly useful — which is exactly the setting in which length inflation is hardest
to distinguish from legitimate deliberation.

**The teacher is treated as given.** Almost no work asks what makes a good teacher, as opposed to a
strong one. The scaling analysis shows the relationship is non-monotone via a capacity-gap mechanism
[32], the teacher-hacking study shows the teacher is an imperfect proxy for the true objective
[18], and one result shows a cross-family teacher outperforming a stronger same-family one
[15] — but there is no theory of teacher selection, and practitioners are choosing teachers by
benchmark score.

### 11.2 Limitations of this survey

**Reading depth is uneven, and deliberately visible.** Of 380 catalogued papers, 60 were read in full
text. Every quantitative claim in this survey comes from one of those 60, and the catalog marks each
paper's status so a reader can see the depth behind any citation. The remaining 320 establish the
shape and breadth of the field; they are not the basis of any number stated here. A survey built on
380 full texts would be better, and this is not it.

**Retrieval is semantic and therefore has unknown recall.** Papers entered the pool by matching one of
a set of natural-language facet queries. A subarea phrased in vocabulary none of those queries
resembled could be absent, and I would not know. Two specific risks: work published in languages other
than English, and work in adjacent communities — speech, vision, robotics — that solves the same
problem under different terminology.

**Recency cuts both ways.** A large fraction of the pool is very recent, which is appropriate for a
fast-moving area but means much of it is unreviewed preprint material whose claims have not been
independently reproduced. Where a striking number appears in this survey, it appears once, from one
group.

**Upstream metadata is imperfect.** The retrieval backend scrapes bibliographic records, and a small
number arrived with garbled author lists or missing abstracts. Where a record was unusable it was
excluded with the reason logged rather than silently corrected; the validation report enumerates each
case. One consequence is worth flagging here: the gpt-oss model card's own record was too corrupted
to cite, so GPT-OSS is discussed in this survey through papers that use or evaluate it
[49,50] rather than through its own documentation.

**Taxonomic assignment is mine, not the authors'.** The cells, levels and patterns in Chapters 3 and 8
are this survey's organizing constructs. Where I have placed a method in a cell, that placement is an
interpretation, and a reader who disagrees with a placement is disagreeing with me and not with the
cited authors.

---

## 12. Reproducibility checklist

The reproducibility problem in this literature is not primarily one of missing code. Several of the
most influential contributions release implementations [2,17,22], and the
underlying algorithms are short enough that a competent engineer can reimplement any of them from the
equations in Chapter 4. The problem is that the *specification* of an on-policy distillation run is
larger than authors generally realize, and the unstated parts of it are exactly the parts that
determine whether the run is stable.

Chapter 3 identified five orthogonal design dimensions, and Chapter 4 showed that a single published
method name typically pins down only two or three of them. Chapter 9 then showed that even when two
papers describe the same method, their evaluation protocols differ enough — sampling temperature,
number of samples, maximum generation length, aggregation rule — that the reported numbers are not
comparable. Put those two observations together and the failure becomes clear: a reader cannot tell,
from most papers, whether an unreplicated result reflects a real methodological difference or an
unstated protocol difference. That ambiguity is what a checklist can fix, and it is worth being
precise that this is *all* a checklist can fix. It does not make results better; it makes
disagreements diagnosable.

The checklist below is organized by what goes wrong when the item is omitted. Each row names the
information, the failure it prevents, and — where the literature supplies one — a concrete example of a
paper whose reporting of that item made a result interpretable.

### 12.1 The specification

**Objective and estimator.** The single most common ambiguity in this literature is the phrase
"on-policy distillation" used without specifying which of the three senses in §1.2 is meant. A
complete specification names all of the following, because Chapters 3–5 showed each is an independent
choice:

| # | Item | What its absence makes indeterminate |
|---|---|---|
| R1 | Prefix source, and the mixing coefficient if prefixes are mixed | Whether the run is on-policy in the data-source sense at all; where it sits on the interpolation axis of §4.2 |
| R2 | Token-level divergence and its direction, with any parameter (β for JSD, α for skew KL, λ for a directional mixture) | Whether entropy and length dynamics should be expected to be stable or degenerate (§6.2) |
| R3 | Whether the divergence is computed over the full vocabulary, a truncated support, or a single sampled token | Which of the estimators in Chapter 5 is actually being optimized, and therefore the run's bias–variance profile |
| R4 | If truncated: the truncation rule, K or p, and whether both distributions are renormalized onto the same support | Whether the objective is a proper divergence on the restricted support or an unnormalized surrogate |
| R5 | Whether teacher log-probabilities are computed online or cached, and at what precision | Whether reported compute is comparable, and whether staleness is a confound |
| R6 | Any auxiliary reward term and its weight | Whether the run is distillation, RL, or the mixture of §4.6 |
| R7 | Loss normalization: per-token, per-sequence, or per-batch-token | The effective learning rate on long rollouts, which interacts directly with length inflation |

R7 deserves a note because it is almost never stated and is not cosmetic. A per-sequence mean and a
per-batch-token mean weight a 4,000-token rollout differently relative to a 200-token one, and since
length inflation is one of the documented failure modes (§6.2), a normalization choice that
down-weights long sequences is a partial mitigation that an author may be applying without describing
it. Two implementations of "the same" objective can therefore diverge in exactly the behavior under
study. The one paper in the pool that writes its normalization explicitly into the objective — the
sum over all tokens in the rollout group in the local-support-matching loss [17] — is the
exception rather than the norm.

**Models and their relationship.** The teacher–student pair is not adequately described by two model
names, because Chapter 8 established that the *relationship* between them determines which methods are
even applicable:

| # | Item | What its absence makes indeterminate |
|---|---|---|
| R8 | Exact checkpoints for teacher and student, including whether each is a base or instruction-tuned variant | Whether the student's starting behavior, and hence the reported delta, is comparable |
| R9 | Whether the pair shares a tokenizer, and if not, which alignment level (§8.2) is used | Whether any of H1–H4 apply, and whether the reported gain includes alignment error |
| R10 | Whether the student was initialized from an SFT checkpoint or from the base model | Whether the run measures distillation or distillation-plus-SFT; the capacity-gap literature shows initialization changes the sign of some effects [32] |
| R11 | Teacher softmax temperature during supervision, separately from student sampling temperature | Which teacher distribution is actually being matched — a temperature-1 teacher and a temperature-0.1 teacher are different supervisors |
| R12 | Special-token and chat-template handling, including which positions are masked from the loss | Whether interface corruption (M5) is present |

R11 is a good example of an item that looks pedantic and is not. The foundational GKD study reports
its teacher temperature as a first-class experimental variable and finds that the best divergence
choice depends on it [1]; a paper that omits the teacher temperature has therefore omitted a
variable known to interact with its headline comparison. R12 matters for the same reason: masking
special tokens was isolated as an independent contributor in a component ablation, not folded into the
method [17].

**Data and schedule.** The data axis carries more of the effect than its usual one-line treatment
suggests. The GKD study found that on-policy training on a 5% subsample of XSum, using no ground-truth
summaries at all, outperformed supervised distillation on the entire dataset with ground truth
[1] — which means dataset size and on-policy fraction are not separable factors, and reporting
one without the other is uninformative:

| # | Item | What its absence makes indeterminate |
|---|---|---|
| R13 | Prompt source, size, and any filtering, deduplication, or difficulty selection | Whether a gain comes from the objective or from a better prompt distribution |
| R14 | On-policy fraction, and whether it is fixed or scheduled | Where the run sits on the axis whose sensitivity was measured in [1] |
| R15 | Rollouts per prompt, and the rollout sampling parameters (temperature, top-p, top-k) — which need not equal the evaluation parameters | Whether the training distribution is the student's own distribution or a truncated variant of it, which is itself a stabilizer [17] |
| R16 | Maximum rollout length, and whether it is fixed or curriculum-scheduled | Whether length inflation is being observed or suppressed by the truncation; the length curriculum of [2] makes this a first-class variable |
| R17 | Total tokens or samples consumed, not just steps or epochs | Whether an efficiency claim is about samples, steps, or wall-clock |

R15 hides a subtlety worth stating plainly. If rollouts are drawn with top-p truncation but the loss
treats them as samples from the student's full distribution, the objective being optimized is not the
one written down — the sampling distribution and the density in the log-ratio disagree. The
literature's most explicit treatment of this reports top-p rollout sampling as a deliberate
stabilization choice and measures its contribution separately, finding it worth several points on its
own and worth more in combination with support restriction than either was alone [17]. That is
the right way to report it: as a component with a measured effect, not as an inference-time detail.

**Optimization and compute.** Learning rate interacts with divergence direction. The GKD study found
reverse KL more sensitive to higher learning rates and therefore used a lower rate for all models
under reverse KL than its swept optimum for forward KL [1]. A paper that reports a single
learning rate across a forward-versus-reverse comparison has confounded the comparison it is making:

| # | Item | What its absence makes indeterminate |
|---|---|---|
| R18 | Learning rate and schedule, reported *per divergence direction* if directions are compared | Whether a direction-versus-direction result is about the direction or about the tuning [1] |
| R19 | Batch size in tokens, sequence-packing behavior, and gradient accumulation | The effective sample size per update, which drives estimator variance (Chapter 5) |
| R20 | Any clipping, trust region, or KL penalty, with its coefficient | Whether stability comes from the distillation objective or from an RL-style constraint layered on it |
| R21 | Positional-encoding or context-length modifications | Whether long-rollout behavior is comparable; one paper extends its RoPE base from 10,000 to 40,000 for a 16,384-token context [15], a change that alters long-sequence dynamics independently of the objective |
| R22 | Hardware, wall-clock time, and accelerator-hours | Whether an efficiency claim is reproducible at all; the honest examples state it — 30 hours on 16 H100s [21], 5.5 hours versus 34.4 hours to a matched threshold [22] |
| R23 | Number of seeds, and dispersion across them | Whether a several-point difference is a result |

### 12.2 The evaluation protocol

Chapter 9 argued that cross-paper number comparison in this literature is invalid, and the reason is
concentrated in a handful of protocol items. Reporting them does not make numbers comparable
retroactively, but it does let a reader know when they are not:

| # | Item | Why it changes the number |
|---|---|---|
| R24 | Decoding parameters at evaluation — temperature, top-p, and whether greedy, beam, or sampled | The foundational study evaluates greedy for summarization and reasoning but beam search for translation [1], and separately reports that the ranking of divergences changes under temperature sampling [1] |
| R25 | Number of samples per problem and the aggregation rule, stated as one quantity | avg@8, avg@32, Avg@5 and pass@1-from-16 are four different measurements; the pool contains all four |
| R26 | Maximum generation length at evaluation | A reasoning benchmark scored under a 4,096-token cap and one under 32,768 measure different things, especially for a method that inflates length |
| R27 | Whether the benchmark suite is held out from the distillation data | The instruction-tuning result in [1] is meaningful because MMLU and BBH were explicitly not in the distillation data |
| R28 | Teacher and initial-student scores on the same protocol | Without both endpoints a gain cannot be read as a fraction of the gap; the papers that report all three make their results interpretable [17,12] |
| R29 | Statistical treatment of differences | One paper in the pool uses a paired bootstrap with 10,000 resamples [4]; most report point estimates only |
| R30 | Behavioral diagnostics alongside accuracy: predictive entropy, mean response length, repetition rate, and saturation at the length cap | This is the item whose absence Chapter 11 called the literature's central reporting gap |

R30 is the one item on this list that is a genuine request rather than a formality. Chapters 6 and 7
showed that the field's dominant claim — that on-policy training is more stable — is usually supported
by accuracy curves alone, while the papers that actually instrument the failure find that degeneration
is visible in entropy, length and repetition long before it is visible in accuracy [2,4]. A saturation rate at the length cap and a repetition fraction are cheap to compute and
would have made several of this literature's disagreements resolvable. The concrete diagnostic that
one study reports — over 99% of generations hitting the cap, with repetition on 56% of tokens, under
late reverse-KL collapse [4] — is the kind of measurement that turns "unstable" from an
adjective into a finding.

### 12.3 What a reproduction attempt should expect

Three expectations follow from the chapters above and are worth stating so that a failed reproduction
is interpreted correctly.

First, **a reproduction that matches accuracy but not stability has not reproduced the result.** If the
source paper's contribution is a stabilization mechanism (Chapter 7), the object of reproduction is the
absence of degeneration, and that cannot be checked without R30. Conversely a reproduction that
reports the same final accuracy while its entropy collapsed has probably reproduced a different run.

Second, **compute-matched and step-matched comparisons will disagree, and both are legitimate.** The
clearest demonstration in the pool is the finding that student prefixes win under matched training
steps while teacher prefixes with cached logits win under matched FLOPs [2]. A reproduction
that changes the accounting axis without saying so will appear to contradict its source while agreeing
with it.

Third, **the heterogeneous case has an extra reproduction hazard**: the alignment layer. Two
implementations of "byte-level alignment" or "chunk-level alignment" can differ in their handling of
the residual mass, the chunk-boundary rule, or the special-token vocabulary, and those differences
sit underneath the objective where they are easy to miss. The pool's most careful treatment reports
byte-prefix exactness above 99% as a validation of its alignment layer before reporting any downstream
gain [4]. A reproduction of a heterogeneous method should validate the alignment layer first
and separately; otherwise an alignment bug is indistinguishable from a method that does not work.

---

## 13. Open problems and a forward research agenda

The chapters above described a field that has converged on a shared formalism faster than it has
converged on shared evidence. Chapter 3's decoupling gives everyone the same coordinate system;
Chapter 5 explains why the estimator almost everyone uses is the biased one; Chapter 7 catalogs seven
mechanism families that all work. What is missing is comparative: which of those mechanisms are doing
the same job, which teacher to pick, and whether the stability claims that motivate the entire
enterprise are true in the strong form in which they are usually stated. This chapter states the open
problems in the order in which solving them would most change practice, and for each one names what a
decisive study would look like rather than gesturing at a direction.

Two of these problems are unusual in that the literature has effectively already conceded them. The
first is the missing white-box heterogeneous experiment of §8.4 — a gap that exists not because anyone
argued it was uninteresting but because the pieces have only recently existed simultaneously. The
second is the stability-measurement gap of §12.2, which several papers acknowledge by instrumenting
their own runs while comparing against baselines that did not. Those two come first because they are
the ones a single well-executed study could close.

### 13.1 The missing experiment: white-box on-policy distillation from a GPT-family teacher into a Qwen student

**The gap.** Section 8.4 recorded a finding that is worth restating as the survey's sharpest negative
result: across the 60 papers read in full text, no study performs white-box, logit-level, on-policy
distillation from a GPT-family teacher into a Qwen-family student. Every demonstrated GPT-family →
Qwen-family or GPT-family → open-student result in the pool is black-box or generated-data. One
distils from a GPT-5-Chat teacher into Qwen2.5 students through an adversarial
generator–discriminator construction that uses only teacher *text* [21]. One induces rubrics
from teacher responses and scores student rollouts against them, with a GPT-5.2-chat teacher and a
Gemma3 student, explicitly motivated by the fact that teacher logits are unavailable [22]. One
trains on GPT-OSS reasoning traces as data [49]. A fourth evaluates GPT-OSS as a model rather
than using it as a supervisor [50].

**Why the gap is now artificial.** The three obstacles that historically forced the black-box route
have each been removed, but by different papers, and nobody has assembled them. Logit access for a
GPT-family teacher is available for open-weight members of that family. Cross-tokenizer white-box
on-policy distillation has been demonstrated to work and, strikingly, to work *better* than the
same-tokenizer case on the hardest benchmarks — one study reports a cross-tokenizer average gain of
5.6 against 5.5 for a same-tokenizer pair overall, but 11.6 against 0.9 on its hardest benchmark
[3]. And the alignment layer itself has a principled formulation with a measurable
correctness criterion, byte-prefix marginalization validated at above 99% exactness [4]. The
experiment is therefore not blocked on any missing capability; it is blocked on nobody having run it.

**What the study should do.** A decisive version has four arms sharing prompts, student
initialization, compute budget and evaluation protocol, with the arms differing only in the supervision
channel:

1. Generated-data SFT on teacher traces — the current default for this pair [49].
2. Black-box on-policy with a verbal or rubric reward derived from teacher responses [22].
3. White-box on-policy with alignment at the span or chunk level [3].
4. White-box on-policy with alignment at the byte level [4].

The interesting comparison is 3 and 4 against 2, because that is the one the field has assumed without
testing: the premise of the black-box line is that logits are *unavailable*, not that they are
*unhelpful*, and for an open-weight GPT-family teacher the premise does not hold. The rubric-based
work reports recovering its logit-based baseline's best performance with roughly an order of magnitude
fewer samples — 1.6k against 15.4k, with a 6.3× wall-clock speedup — while also avoiding the
post-saturation degradation its logit baseline suffered [22]. If that result survives against a
*properly aligned* cross-tokenizer white-box baseline rather than against a same-family one, it is a
much stronger claim than it currently is. If it does not, the field has been paying an
order-of-magnitude sample-efficiency cost for an assumption.

**The instrumentation that makes it decisive.** Report the alignment-layer validation separately from
the downstream result, as the reproducibility checklist requires, report the R30 diagnostics for every
arm, and report both step-matched and FLOPs-matched curves, since the compute-economics chapter showed
that the two accountings can invert the ranking [2]. Without those three, the study will produce a number and not a conclusion.

### 13.2 A stability-reporting protocol, and the studies it enables

The claim that opens most papers in this area — that on-policy training avoids the exposure-bias
failure of off-policy training and is therefore more stable — is, in the strong form, not
established. Chapter 6 distinguished six failure families, and the on-policy data source addresses
exactly one of them (M1). It does not address divergence-induced degeneration, which is a property of
the objective and which the on-policy setting can make *worse*: reverse-KL runs at long horizons drive
entropy toward collapse and inflate length severely [2], and late-training reverse-KL collapse
has been measured directly [4]. It does not address supervisor over-optimization, which is
specific to the distillation setting and which the controlled oracle–teacher–student study named and
detected [18]. And it does not address estimator pathology, which is intrinsic to the
sampled-token gradient [17].

So the open problem is not "is on-policy distillation stable" but "which failure family does each
mechanism in Chapter 7 actually prevent." That question is answerable and currently unanswered,
because the diagnostics needed to answer it are not reported. Three studies become possible as soon as
R30 is standard:

**A mechanism–failure matrix.** Chapter 7's seven mechanism families and Chapter 6's six failure
families define a table with a testable entry in each cell. Several cells have obvious hypotheses that
nobody has tested — for instance, whether bounding the gradient coefficient (S1) and mixing KL
directions (S2) prevent the *same* degeneration, in which case combining them is redundant, or
different ones, in which case the field's tendency to pick one is leaving performance on the table.
Chapter 7 flagged this as the composition question and it remains open.

**A collapse-onset characterization.** The reverse-KL collapse observations in the pool are reported at
the end of training [4,2], which leaves the more useful question untouched: is
collapse a threshold phenomenon in horizon length, in the teacher–student capability gap, or in the
learning rate? The GKD study's observation that reverse KL is more sensitive to higher learning rates
[1] and the finding that reverse-KL degeneration worsens at 4,096 tokens relative to 128
[2] are two points on a surface nobody has mapped. Mapping it would turn Chapter 7's
mechanisms from remedies into predictions.

**A teacher-hacking audit of the methods that claim stability.** The oracle-based setup that
identified teacher hacking, and identified data diversity as the operative protective factor
[18], has not been applied to any of the stabilization mechanisms proposed since. This is a
notable omission because support restriction (S3) *reduces* diversity by construction, which suggests
a tension: a mechanism that stabilizes optimization by narrowing the target distribution may be
purchasing that stability at the cost of the very diversity that prevents over-optimization of the
teacher. Whether that tension bites is an empirical question with an existing experimental apparatus
waiting for it.

### 13.3 Teacher selection as a first-class decision

Chapter 11 listed the teacher being treated as given as a limitation of the literature, and it is the
one that most obviously costs practitioners real performance. The evidence that teacher identity
matters as much as objective design is already in the pool, and it is counterintuitive. One study's
ablation over teachers finds that a cross-family teacher outperformed a same-family teacher of
comparable size, and both substantially outperformed no teacher at all — 58.0 against 57.4 against
55.0 [15]. Another finds that the number of distinct teacher responses used to induce
supervision is the dominant factor in its whole method, with the drop from four teacher answers to one
costing 17.9 points [22]. A third, in the offline setting, shows that the compute-optimal
choice of teacher and student is a joint allocation problem with a non-monotone dependence on the
capability gap [32].

Those three findings point at a coherent research program that nobody in the pool is running:

- **A teacher-choice theory that predicts, rather than measures, the capability gap that maximizes
  transfer.** The capacity-gap literature establishes that the relationship is non-monotone
  [32]; the on-policy literature has not connected that to the divergence-direction choice,
  even though the mode-seeking versus mode-covering distinction is precisely about how a lower-capacity
  student should handle a target it cannot represent [1].
- **Multi-teacher and teacher-ensemble supervision.** The one clean signal in the pool is that teacher
  *diversity* is the primary driver of one method's performance [22]. Whether that generalizes
  to logit-level supervision — where an ensemble of teachers with different tokenizers requires the
  alignment machinery of §8.2 applied several times over — is untested and, given the size of the
  reported effect, high-value.
- **Cross-family transfer as an advantage rather than an obstacle.** Two independent results now hint
  that heterogeneity is not merely survivable but sometimes beneficial: the cross-tokenizer pair that
  outperformed the same-tokenizer pair on hard benchmarks [3] and the cross-family teacher that
  outperformed the same-family one [15]. If that is real, the field's framing of heterogeneity
  as a cost to be minimized is backwards, and the correct question is which kinds of dissimilarity
  supply useful information and which merely supply noise.

### 13.4 Objective design beyond the 2×2

Chapter 3's four cells exhaust the combinations of two binary choices, but the axes themselves are not
binary, and the interesting recent work lives between the cells rather than in them. Three directions
are open.

**Adaptive rather than fixed positions.** Nearly every method fixes its coefficients for the whole
run: a single λ, a single α, a single β, a single K. Chapter 7's evidence suggests this is wrong in a
specific way — the mixing weight that prevents entropy collapse at 4,096 tokens is not the one that
maximizes accuracy at 128 [2], and the best divergence depends on the teacher temperature
[1]. The entropy-gated length curriculum is the pool's one instance of making a schedule
respond to a measured quantity, and it delivers 3.6 Avg@k and up to 5.8 Pass@k while cutting response
length roughly threefold [2]. Generalizing that idea — closing the loop from a diagnostic to a
coefficient — is an obvious and under-explored family.

**Estimators between the two known ones.** Chapter 5 showed the field uses one of two estimators, the
faithful high-variance sequence-level one and the biased low-variance token-level one, with the
discount-bridged family between them parameterized but barely explored [17]. The theoretical
result — that stronger future-reward coupling raises gradient variance and destabilizes training
[17] — implies the optimum is interior, and locating it is a small, tractable, high-leverage
study.

**Divergences that are not KL at all.** The pool contains optimal-transport and score-matching
formulations, but they are evaluated in the off-policy setting where the geometry of the mismatch is
different. Whether a transport-based objective helps in the on-policy setting — where the student's own
prefix distribution is already adapting — is untested, and it is exactly the setting where a geometry
that tolerates disjoint support should matter most.

### 13.5 Scope: what the field has not tried to distil

Chapter 11 noted the narrow task coverage, and the concentration is severe: mathematical reasoning
dominates the recent literature, with agentic tasks appearing in a handful of papers and almost nothing
else. This is a scope problem with a specific mechanism behind it. On-policy distillation needs a
teacher whose per-token supervision is informative on the student's own trajectories, and mathematical
reasoning is the domain where trajectories are long, verifiable and cheaply generated. That
convenience has become a constraint. Four extensions matter:

- **Long-horizon agentic and tool-use settings**, where the pool's evidence is genuinely thin — one
  study extends to an agentic benchmark and reports a success-rate improvement from 50.0 to 57.8 with a
  1.5B student while noting the gap to the teacher remains substantial [17]. The interesting
  difficulty is that a rollout's failure may be attributable to a single early tool call, which is a
  credit-assignment problem the token-level estimator is poorly suited to.
- **Multi-turn and interactive distillation**, where the student's own outputs condition subsequent
  inputs and the exposure-bias argument that motivates the whole field applies with more force than in
  the single-response case, yet almost no on-policy distillation work operates there.
- **Multimodal students**, where cross-vocabulary heterogeneity (§8.1) is compounded by
  cross-modality tokenization and where the alignment levels of §8.2 have no established analogue.
- **Safety and alignment properties**, which the pool touches only through the general observation that
  a student inherits the teacher's pathologies (M6). Whether an on-policy student inherits a teacher's
  safety behavior more or less faithfully than an off-policy one is, as far as this survey's pool
  shows, unmeasured — and it is the question a deployment decision actually turns on.

### 13.6 The three things worth doing first

Compressing the above: if this survey's reading is right, three studies would move the field more than
any new objective.

1. **Run the missing white-box heterogeneous experiment (§13.1)**, because it tests an assumption the
   entire black-box line rests on, and because the pieces already exist.
2. **Adopt the R30 diagnostics (§12.2) and build the mechanism–failure matrix (§13.2)**, because the
   field currently cannot tell whether its seven stabilization families are seven solutions or one
   solution described seven ways.
3. **Treat teacher selection as an optimization variable**, because the two largest single
   effects in this survey's evidence — 17.9 points from teacher diversity [22] and the
   cross-family versus same-family ordering [15] — are both about the teacher, and neither is
   about the loss function that most of the literature is arguing over.

---

## 14. Method, coverage, and how to audit this survey

A survey is an argument built on a corpus, and its trustworthiness depends on two separable things:
whether the corpus was assembled without bias, and whether the claims made about it are traceable to
the papers cited. Those two properties fail in different ways and need different safeguards. This
chapter documents both, states what was and was not verified, and describes concretely how a sceptical
reader can check any individual claim in the preceding thirteen chapters.

The short version: retrieval was semantic and facet-decomposed, every bibliographic field in the
reference list was produced mechanically from persisted search output rather than typed, every
quantitative claim was checked against a per-paper evidence file before being written, and every
reading-depth label in the companion catalog reflects what was actually read rather than what was
retrieved. The parts that remain fallible — retrieval recall, taxonomic judgment, and the accuracy of
upstream metadata — are named in Chapter 11 and again below.

### 14.1 How the corpus was assembled

Retrieval proceeded by decomposing the topic into the fault lines it is actually organized around
rather than firing one blended query, because a single query over-samples whatever is most cited and
misses the contested corners. The facets correspond closely to the chapter structure above: the
divergence and prefix-source axes, empirical failure modes and stabilization, cross-tokenizer and
cross-vocabulary transfer, black-box and generated-data supervision, the RL interface, and the
compute-economics and scaling questions. Each facet became one or more natural-language queries, run
in parallel; thin or off-target facets were then backfilled with re-phrased queries in later rounds.
Thirty-one search result sets were persisted verbatim to disk before anything was done with them.

Candidate records entered a citation ledger directly from those persisted files, deduplicated on DOI,
arXiv identifier, or normalized title so that the same paper surfacing under several facets collapses
to a single entry. The ledger is append-only and journals every action with a reason. Over the whole
run it accumulated **1,354 distinct records across 1,356 add events and 976 drop events**, leaving a
**live pool of 380 papers** — 200 marked core and 180 support in the companion catalog. The drops are
not deletions: a dropped record remains in the log with its exclusion reason, which is what makes the
selection auditable rather than merely asserted. Two drops were later reversed after manual review,
and the reversal is likewise journalled; §14.4 explains why.

The asymmetry between 1,354 considered and 380 retained deserves comment, because a 72% exclusion rate
either indicates careless retrieval or aggressive curation, and it should be clear which. Semantic
retrieval on queries about distillation returns a great deal of adjacent-but-different work:
compression and quantization, distillation in vision and speech, dataset distillation, and general
knowledge-distillation applications with no on-policy or LLM component. Those were excluded by an
explicit triage pass with recorded reasons. The retained 380 are papers with a substantive connection
to at least one facet; the 200 core are those bearing directly on the survey's arguments.

### 14.2 Reading depth, and what each depth licenses

The corpus was read at four distinct depths, and the distinction is load-bearing rather than
bookkeeping. The companion catalog labels every one of the 380 papers with its depth:

| Depth | Count | What it means | What a citation at this depth supports |
|---|---:|---|---|
| Full text | 60 | PDF obtained and converted to Markdown; results, methods, ablations and appendices read | Any claim, including specific numbers, protocol details, and ablation outcomes |
| Local PDF | 188 | PDF obtained and archived locally, read at abstract depth | Existence, topic, and headline claim; not specific numbers |
| Abstract only | 128 | No PDF obtained; characterized from the retrieved abstract | Existence and topical placement |
| Inaccessible | 4 | Neither full text nor usable abstract available | Existence only |

The four counts sum to 380. One hundred eighty-eight PDFs totalling roughly 432 MB were downloaded, of
which 60 were converted to structured Markdown and read in full; the remaining 128 records were read at
abstract depth. Four papers were forced to abstract-only status because their full text was not legally
obtainable, and one download failed outright with a 404 from its publisher and was mechanically demoted
to abstract-only rather than quietly counted as available.

**The rule this survey follows is that every quantitative claim comes from the 60 full-text papers.**
Chapter 9's tables, Chapter 12's examples, and every percentage and decimal in Chapters 4 through 13
trace to one of them. The other 320 establish the field's shape, its historical arc, and the breadth
of the taxonomy; they are cited for placement, not for numbers. A reader who wants to know how thick
the evidence behind a given citation is can look up its key in the catalog and read the depth label.
That is a weaker guarantee than a survey built on 380 full texts, and it is stated rather than
concealed.

### 14.3 How citations are grounded

Bibliographic error in surveys has a structural cause rather than a diligence cause: by the time the
reference list is written, the retrieved metadata is many steps in the past, and "copy it faithfully"
has quietly become "recall it faithfully." Recalled bibliographic detail is where invented authors,
shifted years and plausible-but-dead identifiers come from.

This survey removes that step. The pipeline is:

```
semantic search  →  persisted result JSON  →  citation ledger  →  rendered reference list
                     (verbatim, on disk)      (append-only)        (generated, not written)
```

In the draft, papers are referenced only by opaque ledger keys of the form `[wp:xxxxxx]`. The reference
list at the end of this document is produced by a rendering step that reads those keys, looks each one
up in the ledger, and emits the numbered entry. **No author name, year, venue, DOI or URL in this
survey's reference list was typed by hand.** A key that is not in the ledger causes the render to fail
by name rather than silently producing a plausible entry, so a citation to a paper that was never
retrieved cannot appear. Where a scraped field was genuinely wrong, it was replaced from an
authoritative external record with the old value retained in the log, never hand-corrected from memory.

Two limits of this guarantee should be explicit, because a mechanically correct bibliography can still
sit under a wrong claim:

- The ledger guarantees that reference *n* is a real paper cited accurately. It says nothing about
  whether reference *n* actually reported the number attached to it. That is the failure mode most
  likely to survive a pipeline like this one, and it is addressed separately in §14.5.
- The ledger inherits upstream metadata quality. The limitations chapter noted the concrete casualty: the gpt-oss
  model card's own record arrived with a corrupted author list on two independent retrievals and was
  excluded rather than repaired, which is why GPT-OSS is discussed here through papers that use or
  evaluate it [49,50] rather than through its own documentation.

### 14.4 Corrections made, and why they are visible

Three classes of correction occurred and are recorded rather than smoothed over, because a survey whose
method section describes only successes is not describing a method.

**Two restorations.** An automated triage pass excluded two papers concerning GPT-OSS on the ground
that their abstracts contained no on-policy-distillation signal. That was correct by the rule and wrong
by the brief: a survey whose deep-dive question concerns GPT-family teachers cannot exclude the papers
that use one as a teacher. Both were restored with the reason logged [49,50], and they
carry the survey's discussion of GPT-OSS in the heterogeneous-distillation and research-agenda
chapters. The general lesson is that a keyword
triage encodes an assumption about vocabulary, and its false negatives cluster exactly on the newest
and most specific material.

**One failed download.** A single PDF returned a 404 and its record moved to abstract-only through the
same mechanism that classifies every other record, so the coverage table above reflects the failure
rather than papering over it.

**Duplicate and identifier collisions.** Three records that referred to the same underlying work under
different identifiers were merged during deduplication. Because merging is a ledger operation and not
an edit, the merged entries remain inspectable.

### 14.5 Verifying a claim: the evidence files

The one thing the citation machinery cannot check is whether a paper says what this survey says it
says. That is handled by a parallel set of per-paper evidence files — one per live record, 380 in total
— each headed by an explicit source-depth line and containing, for full-text papers, the verbatim
result-bearing lines, equations and protocol statements extracted from the parsed PDF.

Every number in this survey was located in an evidence file before the sentence around it was written.
The workflow was mechanical: grep the intended figure in the relevant paper's evidence file, and if it
is not there, either find the correct figure or do not make the claim. A validation pass then re-checks
the finished document against the evidence set, flagging any numeric claim in a sentence whose cited
papers' evidence files do not contain that number, and any citation whose key has no evidence file at
all.

This gives a sceptical reader a direct audit route for any claim in Chapters 1–13:

1. Note the ledger keys in the sentence.
2. Look up each key in the companion catalog for its title, links and reading depth.
3. Open the corresponding evidence file and confirm the number or claim appears there.
4. If the depth is full text, follow the recorded path to the parsed Markdown or the archived PDF and
   check the surrounding context — whether the number is a main result or an ablation, and under which
   protocol.

Step 4 is the one that matters for the claims this survey makes most strongly, and it is why Chapter 9
reports numbers inside per-paper blocks with their protocols attached rather than in a single
cross-paper leaderboard. A number lifted out of its protocol is not verifiable even against a correct
citation.

### 14.6 Where this survey's judgment is doing the work

Three layers of this document are interpretation rather than record, and it should be unambiguous which:

- **The taxonomy.** The 2×2 decoupling of Chapter 3 follows a specific paper's formulation
  [2]; the five design dimensions D1–D5, the failure families M1–M6, the mechanism families
  S1–S7, the heterogeneity breakages H1–H6, the alignment levels of Chapter 8 and the design patterns P1–P7
  are this survey's constructs. Where a method has been placed in a cell, at a level, or under a
  pattern, that placement is an argument. Authors did not describe their work in these terms and may
  reasonably object.
- **Core-versus-support tiering and topic tags.** The catalog's tiers and taxonomy tags were assigned
  by this survey's triage, not taken from the papers. Because a paper is filed under its first matching
  cluster, chapter sizes in the catalog understate thematic coverage; the catalog therefore also carries
  a tag-frequency table so a reader can see, for instance, how many papers carry the instability tag
  independently of how many are filed under the instability chapter.
- **The relevance notes.** Most catalog notes are generated from the paper's own abstract; a small
  number of the most central papers carry hand-written notes. The catalog distinguishes them.

### 14.7 The artifact set

This survey is one of two primary deliverables and does not stand alone. The companion catalog carries
all 380 records with titles, author lists, years, venues, resolvable links, taxonomy tags, reading-depth
labels and relevance notes, organized into thematic chapters. Alongside it sit the machine-readable
ledger with its full add/drop/restore/revise history, the 31 persisted search result sets, the 188
archived PDFs, the 60 parsed full-text Markdown conversions, the 380 evidence files, the citation-network
synthesis, the artifact index, and the validation report. The counts in this chapter — 1,354 considered,
380 live, 200 core, 180 support, and the 60 / 188 / 128 / 4 depth split — are the same counts used in
every other document in the set, and the validation report checks that they agree.

A reader who trusts nothing in this survey can start from the ledger and the evidence files and
reconstruct the corpus, the depths and the claims independently. That is the property the method above
was designed to produce, and it is a more useful thing to offer than an assurance of care.

---

<!-- citation-ledger: rendered, style=numbered -->

## References

[1] Rishabh Agarwal, et al. *On-Policy Distillation of Language Models: Learning from Self-Generated Mistakes.* ICLR, 2023. https://doi.org/10.48550/arxiv.2306.13649
[2] Anhao Zhao, et al. *Decoupling KL and Trajectories: A Unified Perspective for SFT, DAgger, Offline RL, and OPD in LLM Distillation.* arXiv (Cornell University), 2026. https://arxiv.org/abs/2605.16826
[3] Yifan Niu, et al. *Breaking the Tokenizer Barrier: On-Policy Distillation across Model Families.* arXiv (Cornell University), 2026. https://arxiv.org/abs/2606.09456
[4] Hao Wang, et al. *Cross-Tokenizer On-Policy Distillation via Byte-Prefix Marginalization.* arXiv (Cornell University), 2026. https://arxiv.org/abs/2607.22334
[5] Mingyang Song, Mao Zheng. *A survey of on-policy distillation for large language models.* arXiv (Cornell University), 2026. https://arxiv.org/abs/2604.00626
[6] Bowen Zhang. *A Formula-Driven Survey and Research Agenda for On-Policy Distillation.* arXiv (Cornell University), 2026. https://arxiv.org/abs/2606.22793
[7] Yoon Kim, Alexander M. Rush. *Sequence-Level Knowledge Distillation.* arXiv (Cornell University), 2022. https://doi.org/10.48550/arxiv.1606.07947
[8] Mitchell A. Gordon, Kevin Duh. *Explaining Sequence-Level Knowledge Distillation as Data-Augmentation for Neural Machine Translation.* arXiv (Cornell University), 2022. https://doi.org/10.48550/arxiv.1912.03334
[9] Verna Dankers, Vikas Raunak. *Memorization Inheritance in Sequence-Level Knowledge Distillation for Neural Machine Translation.* Proceedings of the 63rd Annual Meeting of the Association for Computational Linguistics (Volume 2: Short Papers), 2025. https://doi.org/10.18653/v1/2025.acl-short.61
[10] Yuxian Gu, et al. *Knowledge Distillation of Large Language Models.* arXiv (Cornell University), 2023. https://doi.org/10.48550/arxiv.2306.08543
[11] Jongwoo Ko, et al. *DistiLLM: Towards Streamlined Distillation for Large Language Models.* International Conference on Machine Learning, 2024. https://doi.org/10.48550/arxiv.2402.03898
[12] Ijun Jang, et al. *Stable On-Policy Distillation through Adaptive Target Reformulation.* Findings of the Association for Computational Linguistics: ACL 2026, 2026. https://doi.org/10.18653/v1/2026.findings-acl.2094
[13] Wenda Xu, et al. *Speculative Knowledge Distillation: Bridging the Teacher-Student Gap Through Interleaved Sampling.* arXiv (Cornell University), 2024. https://arxiv.org/abs/2410.11325
[14] Jongwoo Ko, et al. *Distillm-2: A contrastive approach boosts the distillation of llms.* ICML, 2025. https://doi.org/10.48550/arxiv.2503.07067
[15] Xinyu Liu, et al. *Teacher-guided policy optimization for on-policy reasoning distillation under large policy divergence.* arXiv (Cornell University), 2026. https://doi.org/10.48550/arxiv.2605.13230
[16] Zhaoyang Zhang, et al. *Reinforcement-aware knowledge distillation for llm reasoning.* arXiv (Cornell University), 2026. https://arxiv.org/abs/2602.22495
[17] Yuqian Fu, et al. *Revisiting On-Policy Distillation: Empirical Failure Modes and Simple Fixes.* arXiv.org, 2026. https://doi.org/10.48550/arxiv.2603.25562
[18] Daniil Tiapkin, et al. *On Teacher Hacking in Language Model Distillation.* arXiv (Cornell University), 2025. https://doi.org/10.48550/arxiv.2502.02671
[19] Weixiao Zhan, et al. *Distillation Traps and Guards: A Calibration Knob for LLM Distillability.* arXiv (Cornell University), 2026. https://doi.org/10.18653/v1/2026.acl-long.908
[20] Feiyang Kang, et al. *Quagmires in SFT-RL Post-Training: When High SFT Scores Mislead and What to Use Instead.* arXiv (Cornell University), 2025. https://doi.org/10.48550/arxiv.2510.01624
[21] Tianzhu Ye, et al. *Black-Box On-Policy Distillation of Large Language Models.* arXiv (Cornell University), 2025. https://doi.org/10.48550/arxiv.2511.10643
[22] Junfeng Fang, et al. *Rubric-based on-policy distillation.* arXiv (Cornell University), 2026. https://arxiv.org/abs/2605.07396
[23] Xiao Cui, et al. *Multi-Level Optimal Transport for Universal Cross-Tokenizer Knowledge Distillation on Language Models.* AAAI, 2025. https://doi.org/10.1609/aaai.v39i22.34543
[24] Xue Zhang, et al. *A dual-space framework for general knowledge distillation of large language models.* arXiv (Cornell University), 2025. https://doi.org/10.48550/arxiv.2504.11426
[25] Stella Eva Tsiapali, Cong-Thanh Do, Kate Knill. *Dual-Space Knowledge Distillation with Key-Query Matching for Large Language Models with Vocabulary Mismatch.* ICASSP 2026 - 2026 IEEE International Conference on Acoustics, Speech and Signal Processing (ICASSP), 2026. https://doi.org/10.1109/icassp55912.2026.11464298
[26] Qiyong Zhong, et al. *SOD: Step-wise On-policy Distillation for Small Language Model Agents.* arXiv (Cornell University), 2026. https://arxiv.org/abs/2605.07725
[27] Dong Nie. *Post-Training is About States, Not Tokens: A State Distribution View of SFT, RL, and On-Policy Distillation.* arXiv (Cornell University), 2026. https://arxiv.org/abs/2605.22731
[28] Bing Wang, et al. *Backtracking When It Strays: Mitigating Dual Exposure Biases in LLM Reasoning Distillation.* arXiv.org, 2026. https://doi.org/10.48550/arxiv.2605.19433
[29] Guanghui Wang, et al. *The Bridge-Garden Dilemma in LLM Distillation: Why Mixing Hard and Soft Labels Works.* arXiv (Cornell University), 2026. https://arxiv.org/abs/2605.26246
[30] Xixiang He, et al. *Advantage Collapse in Group Relative Policy Optimization: Diagnosis and Mitigation.* arXiv (Cornell University), 2026. https://arxiv.org/abs/2605.21125
[31] Huifeng Yin, et al. *Marco-o1 v2: Towards Widening The Distillation Bottleneck for Reasoning Models.* arXiv (Cornell University), 2025. https://doi.org/10.48550/arxiv.2503.01461
[32] Dan Busbridge, et al. *Distillation scaling laws.* ICML, 2025. https://doi.org/10.48550/arxiv.2502.08606
[33] Zhanming Shen, et al. *Purified OPSD: On-Policy Self-Distillation Without Losing How to Think.* [venue unavailable], 2026. https://www.semanticscholar.org/paper/13b352683a5c64110b029044c4064bf7ec227cc2
[34] Junlong Ke, et al. *Respecting Self-Uncertainty in On-Policy Self-Distillation for Efficient LLM Reasoning.* arXiv.org, 2026. https://doi.org/10.48550/arxiv.2605.13255
[35] Fan Yang, Rui Meng, Yuxin Wen. *Why Does Feedback-Augmented Self-Distillation Fail to Improve Retrieval-Interleaved Search Agents?* arXiv (Cornell University), 2026. https://arxiv.org/abs/2607.17558
[36] Wenhong Zhu, et al. *Hybrid Policy Distillation for LLMs.* arXiv.org, 2026. https://doi.org/10.48550/arxiv.2604.20244
[37] Y Xu, et al. *PACED: Distillation and on-policy self-distillation at the frontier of student competence.* [venue unavailable], 2026. https://arxiv.org/abs/2603.11178
[38] Buu Phan, Ashish Khisti, Karen Ullrich. *Cross-Tokenizer Likelihood Scoring Algorithms for Language Model Distillation.* ArXiv.org, 2025. https://doi.org/10.48550/arxiv.2512.14954
[39] Benjamin Minixhofer, Ivan Vulić, Edoardo Maria Ponti. *Universal cross-tokenizer distillation via approximate likelihood matching.* arXiv (Cornell University), 2026. https://doi.org/10.48550/arxiv.2503.20083
[40] Nicolas Boizard, et al. *Towards cross-tokenizer distillation: the universal logit distillation loss for llms.* Trans. Mach. Learn. Res., 2024. https://doi.org/10.48550/arxiv.2402.12030
[41] Association for Computational Linguistics 2026, et al. *DWA-KD: Dual-Space Weighting and Time-Warped Alignment for Cross-Tokenizer Knowledge Distillation.* Underline Science Inc., 2026. https://doi.org/10.48448/a9wn-2921
[42] Quoc Phong Dao, et al. *Sra: Span representation alignment for large language model distillation.* arXiv (Cornell University), 2026. https://doi.org/10.18653/v1/2026.acl-long.1522
[43] Anh Duc Le, et al. *Cot2align: cross-chain of thought distillation via optimal transport alignment for language models with different tokenizers.* arXiv (Cornell University), 2025. https://doi.org/10.48550/arxiv.2502.16806
[44] Avyav Kumar Singh, et al. *Cross-Tokenizer LLM Distillation through a Byte-Level Interface.* arXiv (Cornell University), 2026. https://aclanthology.org/2026.customnlp4u-1.9/
[45] Sharath Turuvekere Sreenivas, et al. *X-Token: Projection-Guided Cross-Tokenizer Knowledge Distillation.* arXiv (Cornell University), 2026. https://arxiv.org/abs/2605.21699
[46] Yijie Chen, et al. *Enhancing cross-tokenizer knowledge distillation with contextual dynamical mapping.* Findings of the Association for Computational Linguistics: ACL 2025, 2025. https://doi.org/10.18653/v1/2025.findings-acl.419
[47] Huazheng Wang, et al. *Bridging the Tokenizer Gap: Semantics and Distribution-aware Knowledge Transfer for Unbiased Cross-Tokenizer Distillation.* AAAI, 2026. https://doi.org/10.1609/aaai.v40i39.40637
[48] Jing Xiong, et al. *Ovd: On-policy verbal distillation.* ArXiv.org, 2026. https://doi.org/10.48550/arxiv.2601.21968
[49] Shaltiel Shmidman, et al. *Learning to Reason: Training LLMs with GPT-OSS or DeepSeek R1 Reasoning Traces.* ArXiv.org, 2025. https://doi.org/10.48550/arxiv.2511.19333
[50] Ziqian Bi, et al. *Is GPT-OSS Good? A Comprehensive Evaluation of OpenAI's Latest Open Source Models.* arXiv (Cornell University), 2025. https://doi.org/10.48550/arxiv.2508.12461
[51] Songming Zhang, et al. *KDFlow: A User-Friendly and Efficient Knowledge Distillation Framework for Large Language Models.* arXiv (Cornell University), 2026. https://arxiv.org/abs/2603.01875
[52] Di Cao, et al. *X-OPD: Cross-Modal On-Policy Distillation for Capability Alignment in Speech LLMs.* arXiv (Cornell University), 2026. https://arxiv.org/abs/2603.24596
[53] Jiaze Li, et al. *Video-opd: Efficient post-training of multimodal large language models for temporal video grounding via on-policy distillation.* arXiv (Cornell University), 2026. https://arxiv.org/abs/2602.02994
[54] Haolin Ren, et al. *Trace-Based On-Policy Distillation for Masked Diffusion Language Models.* arXiv (Cornell University), 2026. https://arxiv.org/abs/2607.16872
[55] Amirhossein Afsharrad, et al. *On-Policy Distillation of Language Models for Autonomous Vehicle Motion Planning.* arXiv (Cornell University), 2026. https://arxiv.org/abs/2604.07944
