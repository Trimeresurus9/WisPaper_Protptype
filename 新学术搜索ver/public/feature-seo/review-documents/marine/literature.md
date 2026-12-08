# Marine Cloud Brightening: A Critical Review of Physical Mechanisms, Uncertainties and the Limits of Natural Analogues

*2026-10-22 · 31 primary sources (20 read in full text, 11 from abstracts only; 4 are preprints or were read as preprint versions) · citation-audited against primary sources 2026-10-22 (see audit.md) · deep survey organised along the causal chain from injection to climate response · search cutoff 2026-10-22*

> **Scope note.** This is an assessment of the published physical-science literature. It contains no new simulations and makes no deployment recommendations. Wherever a paper discusses spraying strategies, it is reported only as evidence about mechanisms.

> **Audit note (2026-10-22).** This version was corrected after a claim-by-claim fact-check against the primary sources. Corrections cover quantitative values, response timescales, the sign and scope of aerosol–cloud versus total forcing, observation-versus-model labels, preprint labels and claims that the cited paper only relays from other work. The audit summary is in `audit.md`.

## TL;DR

Confidence in marine cloud brightening (MCB) physics **declines step by step along the causal chain**.

- **The first link is observed directly.** Aerosol increases droplet number (Nd) and reduces droplet size under fixed meteorology, and every class of natural analogue reproduces this [1,2,3,4].
- **The liquid-water-path (LWP) adjustment is not settled.** Its sign and size remain contested. The strongest observational claims in both directions have shrunk under methodological scrutiny: selection bias, null-experiment bias and retrieval-error bias [5,6,7], plus the difficulty of separating cause from effect in Nd–LWP correlations [8]. Process models put it at weakly negative and regime-dependent, not large enough to cancel the Twomey effect [9,10].
- **The cloud-fraction adjustment may dominate, but the evidence is indirect.** It rests on a sulfate volcanic analogue and on large-eddy simulation (LES), and climate models appear to under-represent it [11,12,13].
- **At global scale the spread is set upstream of the hard physics.** Across Earth system models (ESMs), the sea-salt emission needed for −2 W m⁻² ranges from about 7 to 93 Tg yr⁻¹ in a 2026 preprint intercomparison (7.21–95.7 Tg yr⁻¹ in its results section). Much of that spread comes from the assumed injected size distribution and the activation parameterisation, not from cloud adjustments [14,15,16].
- **The biggest unresolved problem is scale-up.** Ship tracks, shipping corridors, IMO2020 and volcanoes constrain the microphysics well. They are poor analogues for the timescale, concentration, composition and regime of a sustained sea-salt perturbation, so no existing observation tests the local-to-global step [1,17].

## 1. Introduction and method

MCB proposes adding sea-salt particles to marine boundary-layer (MBL) clouds to raise their albedo. The chain that must work is long:

1. Particles are emitted with some size distribution, survive coagulation and reach cloud base.
2. Enough of them activate as droplets despite competing for water vapour.
3. The resulting Nd increase brightens the cloud at fixed liquid water (the Twomey effect).
4. The cloud then *adjusts* its liquid water path and cloud fraction on timescales of hours to a day.
5. The injected haze also scatters sunlight directly.
6. The resulting forcing, integrated over regions and seasons, drives a coupled climate response with its own feedbacks.

Each link has its own kind of evidence, and the main purpose of this review is to keep those kinds of evidence apart:

- **Observation:** satellite, in situ or ground-site measurements, including natural experiments, where the inference does not depend on a cloud model.
- **Model-dependent:** findings from LES, parcel models or ESMs whose magnitude or sign depends on model structure or parameterisation.
- **Unresolved:** questions where the evidence currently conflicts, or where no available method can settle the question.

**Search and reading method.** Semantic searches over the academic literature were organised around six facets:

1. activation and injected size
2. Nd and the Twomey effect
3. LWP and cloud-fraction adjustments
4. ESM forcing and climate response
5. ship-track, corridor and IMO2020 analogues
6. volcanic analogues and retrieval limits

One backfill round followed. Of about 150 candidate records, 31 were kept as primary sources. The search cutoff is **2026-10-22**. The reading mode was *full text when available, else abstract*: 20 papers were read in full, and 11 (mostly Wiley, AMS and Science/Nature-family PDFs that could not be retrieved) are characterised from their abstracts only. For two of the 20 the full text read was a preprint version, so numbers are quoted from the published abstract [18,19]. Two further sources are EGUsphere preprints that have not completed peer review [14,20].

**Terms kept distinct throughout.** *Instantaneous susceptibility* is a co-located Nd–property relation at one time. A *time-resolved adjustment* is the change that develops over hours after a perturbation. *IRF* is the instantaneous radiative forcing at fixed cloud state, and *ERF* includes rapid adjustments. A *coupled, feedback-inclusive cloud response* includes SST and circulation changes and is not a forcing. ERFaci (aerosol–cloud), ERFari (aerosol–radiation, i.e. direct scattering) and total ERF are reported separately, as are temperature-response efficiency and forcing efficiency. Results that a cited paper relays from other work are marked "relayed". The Source column of every table marks which applies. One candidate, a 2026 preprint assessing ship tracks as MCB analogues, was excluded because neither its abstract nor its full text could be retrieved. Two frequently cited earlier constraints, the Holuhraun LWP analysis and a global ship/industry-plume study (discussed in [5]), did not come back from search, so they appear only as described by citing papers.

## 2. Evidence table (figure-ready)

**How to read the table**

- **Stage codes** (they map one-to-one onto the boxes of an overview figure):
  - **S1** injection and delivery (size distribution, transport to cloud base)
  - **S2** activation
  - **S3** Nd / Twomey brightening
  - **S4** LWP adjustment
  - **S5** cloud-fraction (CF) adjustment and stratocumulus-to-cumulus transition (SCT)
  - **S6** direct aerosol scattering ("sky brightening")
  - **S7** effective radiative forcing (ERF), efficiency and saturation
  - **S8** coupled climate response and feedbacks
  - **A** cross-cutting limits of analogues and observing systems
- **Evidence type:** Obs = observation or natural experiment; LES = large-eddy or process simulation; ESM = Earth system or global climate model; Analogue = natural or inadvertent experiment (ships, corridors, IMO2020, volcanoes); Review = synthesis or perspective.
- **Tag:** the dominant epistemic status of the row's key finding (Observation / Model-dependent / Unresolved).
- **Source:** whether the paper was read in full text or from its abstract only.
- **Search cutoff:** 2026-10-22 for all rows.

| Row | Study (short handle) | Evidence type | Stage | Key finding (with numbers traceable to the evidence files) | Tag | Source |
|---|---|---|---|---|---|---|
| 1 | Heuristic MCB efficacy with parcel-model activation [15] | LES-evaluated process model | S1–S3, S6 | Optimal dry diameter 30–60 nm. At Ds = 50 nm the ARG parameterisation gives only ~50% of parcel-model Nd and spuriously "darkens" at high number. ~50–70 Tg yr⁻¹ offsets ΔF2×CO2 if adjustments stay small. Vapour competition limits RF to ~8 W m⁻² for spray rates <1000 Tg yr⁻¹ with all eligible ocean seeded. Results are mostly within ~3× of LES. | Model-dependent | full text |
| 2 | Seeded size distribution matters [21] | LES (Lagrangian microphysics) | S1–S2, S4 | A few large particles can trigger precipitation and deck break-up. Many small ones lower the activated fraction and raise entrainment drying. The optimum is "case dependent". | Model-dependent | abstract |
| 3 | Turbulent parcel transport to cloud base, SE Atlantic [20] | LES + Lagrangian dispersion (preprint) | S1–S2 | Cumulative arrival at cloud base is 94.16% (900 m grid) vs 79.70% (100 m grid). Activation fraction is 0.73–0.91 vs 0.92–0.96, rising with resolved updraft strength. | Model-dependent | full text |
| 4 | Six ESMs + four variants, MCB ERF range [14] | ESM intercomparison (EGUsphere preprint) | S1–S2, S4–S7 | 7–93 Tg yr⁻¹ needed for −2 W m⁻². Emitted modal radius (28.1–72.5 nm) drives much of the spread. ARG vapour-competition saturation matters. Nd-dependent autoconversion gives a ~2× ERFaci difference, smaller than the size and activation spread. ERFari sensitivity is −0.0085 to −0.019 W m⁻² per Tg yr⁻¹, a ~2× range; the discussion section's ≈ −0.1 is inconsistent with these results. ERFaci dominates total ERF below about −2 W m⁻² in seven of ten models. No net-warming regime. | Model-dependent | full text |
| 5 | UKESM1 G6MCB vs stratospheric sulfate [16] | ESM (single model) | S2, S6–S8 | The cloud (MCB) component gives at most ~−1 W m⁻². ACI saturates and then changes sign, while direct scattering (marine sky brightening) dominates total forcing at high rates. Temperature-response efficiency falls >3×, from −19.4 to −6.5 mK per Tg yr⁻¹. Optimum ~85 nm radius, flagged as a possible ARG artefact. AOD ~2 "fog". La Niña-like and PDO-like response. | Model-dependent | full text |
| 6 | GFDL CM4 G4sea-salt [22] | ESM (single model) | S2, S6–S8 | Direct scattering predominates over cloud brightening. Coupled feedbacks give a net cloud *warming* response, which is feedback-inclusive and not ERFaci. | Model-dependent | abstract |
| 7 | MODIS ship tracks, US west coast stratus [2] | Obs / Analogue | S3–S4 | re −20%, τ +15% (significant at >99.5% confidence). 60% of polluted clouds lost liquid water. The clouds that brightened most also gained the most water. | Observation | abstract |
| 8 | SE Atlantic shipping corridor, kriging counterfactual [23] | Obs / Analogue | S3–S4, S7 | Corridor ERF ~−2 W m⁻². Morning brightening is microphysical. In the afternoon, water loss offsets it. | Observation | abstract |
| 9 | IMO2020 in the SE Atlantic corridor [4] | Obs / Analogue | S3, S7, A | Reduced re perturbation detected with confidence. Albedo reduction found as "evidence" short of detection. Corridor IRF ~2 W m⁻² (austral spring), ~0.5 W m⁻² annual. Twomey-only, so it likely exceeds the ERF. | Observation | full text |
| 10 | Deep-learning global ship-track climatology [18] | Obs / Analogue | A, S7 | Tracks are >10× more frequent than previously surveyed and appear only where background conditions allow. IMO2020 cuts ship indirect forcing by an estimated 46% (0.02–0.27 W m⁻²), obtained by scaling the detected decline in track frequency with literature forcing estimates. The arXiv preprint version gives 37% and 0.02–0.22 W m⁻². | Observation (track frequency); scaled estimate (forcing) | abstract (published) + full text (preprint) |
| 11 | Reduced-sulphur fuel at ARM-ENA [24] | Obs / Analogue | S3–S4, A | CCN −15% and larger re, but LWP rose, so the change in optical depth and albedo was negligible. Precipitation water loss per unit cloud fraction −40%. Confounded by weaker EIS, stronger wind and La Niña. | Unresolved | full text |
| 12 | Invisible ship tracks, Atlantic [5] | Obs / Analogue | S3–S4, A | Emissions alter clouds without visible tracks. LWP response is weakly negative for visible tracks and weakly positive for invisible ones, implying a selection bias in track studies. | Unresolved | full text |
| 13 | Weak LWP response in >4 M predicted tracks [6] | Obs / Analogue | S3–S4, A | A null experiment exposes a wind–cloud bias. The corrected LWP response is near zero. LWP-adjustment forcing −0.16 W m⁻² vs −0.76 W m⁻² in [5]. Nd at most +8% (clean) / +4% (polluted) in the marine stratocumulus subregion, ~3% Atlantic-wide after 2–3 h. | Unresolved | full text |
| 14 | Invisible tracks in trade cumulus, Bay of Bengal [25] | Obs + LES | S3–S5 | A shift in the Nd distribution from invisible tracks alone. LWP and CF adjustments are "undetectable" in satellite data. The LES ensemble shows a "lack of consistent domain-average adjustments". | Observation | abstract |
| 15 | Short-timescale cloud development, Terra→Aqua [8] | Obs | S4, A | Time-resolved sensitivities, not instantaneous susceptibilities. Forward-integrating ~3 h Terra→Aqua changes, the instantaneous-Nd sensitivity reaches a minimum of ~−0.7 at ~15 h. Using the initial Nd gives a peak of ~−0.2 in stratocumulus, still more negative than many observational estimates. | Observation | full text |
| 16 | Heterogeneity and retrieval errors mask LWP adjustment [7] | Obs + synthetic retrieval | S4, A | Errors in effective radius (CER) can turn a prescribed *positive* LWP adjustment into an apparent negative one, so aerosol cooling is underestimated. | Unresolved | full text |
| 17 | Fixed effective-variance (veff) assumption in ship-track retrievals [26] | Synthetic retrieval | S3, A | Clean-to-polluted Nd increase overstated by ~22–23%. re +2.3–3.4%. τ and LWP almost unbiased. | Unresolved | full text |
| 18 | LWP adjustment magnitude and timescale, 22 conditions [9] | LES ensemble | S4 | Adjustment slope k = dlnL/dlnN more negative than −0.4 is unlikely within 24 h (22 nocturnal, non-precipitating conditions). The LWP difference δL e-folds in ~5 h and lasts 8–12 h, but k is not steady at 24 h. k is most negative at low N just above precipitation onset. | Model-dependent | full text |
| 19 | Solar heating buffers LWP adjustment [10] | LES ensemble | S4 | Negative slope at night. After sunrise it converges to ~−0.2 by late afternoon through shortwave absorption. | Model-dependent | full text |
| 20 | Ship-track sensitivity overestimates cooling [27] | LES + satellite | S4–S5, A | Track-derived sensitivity overestimates non-precipitating stratocumulus cooling by up to 200%. Aerosol-enhanced cloud-top mixing reduces cloud amount, which ship tracks show only marginally. The abstract does not state a timescale mechanism. | Model-dependent | abstract |
| 21 | Pulse aerosol forcing on stratocumulus [28] | LES | S4–S5 | Negative LWP adjustments offset a "substantial fraction" of Twomey brightening. Precipitation-suppression-driven CF gains counter this. | Model-dependent | abstract |
| 22 | Intermittent forcing and SCT [13] | LES (3-day Lagrangian) | S5 | Pristine case: CF adjustment dominates the change in cloud radiative effect (CRE) on all days. Polluted case: Twomey dominates for 2 days. SCT is delayed in proportion to the number injected. Response is non-monotonic in pristine cases. | Model-dependent | full text |
| 23 | ML on Holuhraun-2014 [11] | Obs / Analogue (volcanic) | S3, S5 | Cloud cover +~10% in a near-pristine environment. CF "appears to be" the leading forcing term, ahead of brightening. | Observation | abstract |
| 24 | Six GCMs vs the Holuhraun constraint [12] | ESM vs Analogue | S3–S5, S7 | COD response reasonable through compensating errors. The Twomey response is slightly too weak in the six GCMs (below the 50th percentile but within the 90% range), and below the 25th percentile in five ECHAM6.3-HAM2.3 schemes. The LWP adjustment is too strong in five of six GCMs. All models underestimate the cloud-cover response (5/6 outside the 90% range). | Unresolved | full text |
| 25 | Kilauea 2008/2018 degassing [3] | Obs + model / Analogue | S3–S5, A | re/Nd change decoupled from meteorology. LWP/CF signals "largely offset" by meteorological variability. Threshold-like emergence, inferred by comparing the 2008 and 2018 events with a 5× model sensitivity run. | Observation (microphysics); model-assisted (threshold) | full text |
| 26 | Opportunistic-experiment synthesis [1] | Review | A (all) | Nd agreement across analogues. LWP sign disputed. Scaling unclear. Also relays secondary results: visible tracks last ~6–7 h vs a ~20 h LES adjustment (Glassmeier et al. 2021), tracks cover ~0.002% of the globe (Schreier et al. 2007), and concentrated plumes drive secondary circulations (Wang and Feingold 2009). | Unresolved | full text |
| 27 | MCB-REG protocol, three ESMs [29] | ESM | S7–S8 | Cloud susceptibility differs (CESM2 ≫ E3SMv2, UKESM1), so required emissions differ by about an order of magnitude. In E3SMv2 and UKESM1 much of the total ERF is direct scattering. Similar temperature and precipitation patterns at equal forcing. SE Atlantic forcing cools least globally. | Model-dependent | full text |
| 28 | Circulation feedbacks offset sea-salt flux [30] | ESM | S8 | Weaker winds suppress natural sea salt, offsetting ~23% of the injected mass (offline sensitivity calculations: number 1% vs mass 10%). | Model-dependent | abstract |
| 29 | Regional MCB efficacy in a warmer world [19] | ESM | S8 | Western-US heat risk −55% / −16% today. Little effect, or more heat stress, by mid-century. Loss of efficacy "may arise from" a state-dependent AMOC response (single model, CESM2). | Model-dependent | abstract (published) + full text (preprint) |
| 30 | MCB suppresses ENSO [31] | ESM | S8 | Subtropical eastern-Pacific MCB cuts ENSO amplitude by ~61%. | Model-dependent | abstract |
| 31 | Physical-science research needs [17] | Review / perspective | A (all) | Viability hinges on robustly assessing local-to-global scale-up and the regional distribution of effects. | Unresolved | abstract |

## 3. Injection, delivery and activation (S1–S2): is the first link set by physics or by parameterisation?

**Observations.** No reviewed study observes the activation of deliberately injected sea-salt particles. All the observational activation evidence is indirect. Ship-track analyses (sulfate and soot plumes) confirm that added CCN activate, and an aircraft campaign (Durkee et al. 2000, relayed in [1]) found that ship CCN alone, not heat, moisture or wake sea salt, explain track reflectance. That evidence concerns ship exhaust, not engineered sea salt, which is the analogue's central weakness (Section 7).

**Model-dependent findings.** The process literature agrees that injected size is the main control, and that an optimum exists between two failure modes.

- Large particles favour activation but can seed precipitation and break up the deck [21].
- Very small particles activate poorly under vapour competition and promote entrainment drying [21].
- A parcel-model look-up approach places the mass-efficient optimum at 30–60 nm dry diameter [15].
- An LES-Lagrangian study of one SE Atlantic stratocumulus case (EGUsphere preprint) finds that most surface-released parcels reach cloud base. Cumulative arrival falls from 94.16% at 900 m grid spacing to 79.70% at 100 m, while the diagnosed activation fraction rises from 0.73–0.91 to 0.92–0.96 as resolution sharpens cloud-base updrafts [20]. Diagnosed activation is therefore partly a property of how well the model resolves updrafts.

The most consequential finding at this stage is a *parameterisation artefact*.

- The Abdul-Razzak–Ghan (ARG) scheme used in many ESMs underpredicts peak supersaturation. At 50 nm it gives only about half the parcel-model droplet number, and it produces spurious cloud "darkening" at very high concentrations of small particles [15].
- UKESM1 finds an optimal radius of ~85 nm, much larger than the process estimate. The ACI saturation and sign switch at high injection rates "may be an artefact of pushing the ARG activation scheme beyond the conditions that it was designed for" [16].
- A six-model intercomparison (EGUsphere preprint) tests this directly. Retuning ARG to weaken its "unrealistically strong vapour competition" removes the Nd decline at high emissions and substantially raises ERFaci in three models [14].
- The same study attributes the ERFari-dominated MCB response of the GFDL atmosphere model to very small activation fractions, because its activation scheme uses a fixed size distribution that does not conserve injected number [14]. This suggests that the dominance of direct scattering in the coupled GFDL CM4 experiment [22] is at least partly structural rather than physical. The net cloud *warming* in that coupled run is a different quantity: a feedback-inclusive cloud response, not an ERFaci, and the intercomparison does not attribute it to activation [22].

**Unresolved.**

- *Real-world activation fraction* of a 30–60 nm sea-salt plume under realistic updraft distributions, background CCN and near-source coagulation. The heuristic model assumes the plumes are spread widely enough (≥50% of ocean area, 10⁴–10⁵ sprayers) to avoid coagulation losses [15]; that is a model assumption, not an observation.
- *Updraft representation.* Sub-grid updraft, background CCN and width of the size distribution all affect activation in ESMs [14], and LES-based activation is resolution-sensitive [20].

## 4. Droplet number and the Twomey effect (S3): the best-constrained link, with a caveat on magnitude

**Observations.** This is the only link on which every evidence class agrees.

- Visible ship tracks reduce droplet radius by ~20% and increase optical depth by ~15% [2].
- Emissions perturb Nd even where no track is visible [5,25].
- A sustained shipping corridor brightens clouds measurably [23], and its re signal weakened detectably after IMO2020 [4].
- Volcanic plumes change re and Nd independently of local meteorology [3,11].
- The opportunistic-experiment synthesis calls the evidence for aerosol-driven microphysical change "incontrovertible" [1].

**Model-dependent and retrieval-dependent caveats.** The *magnitude* is less secure than the sign.

- Large-sample composites find modest Nd enhancements. Within a marine stratocumulus subregion the maximum is ~8% in clean and ~4% in polluted conditions; Atlantic-wide it is only ~3% after 2–3 h [6]. Larger-scale assessments show smaller perturbations than individual tracks, possibly from dilution [1].
- Standard bi-spectral retrievals assume a fixed droplet-size-distribution width. If aerosol narrows the distribution, the clean-to-polluted Nd increase is overstated by ~22–23% [26], so satellite-based Twomey magnitudes, and MCB efficacies scaled from them, may be inflated.
- In ESMs, the Twomey response is slightly too weak relative to the Holuhraun constraint. All six GCMs fall below the observational median but within its 90% range (0.15–0.32 vs a median of 0.37), and five ECHAM6.3-HAM2.3 cloud-scheme variants fall below the 25th percentile [12]. Models may therefore modestly *under*-state this link while retrievals may *over*-state it, a tension no reviewed study reconciles.
- Brightening per particle falls strongly as background Nd rises. The parcel-based heuristic finds a factor of ~20 less brightening as unperturbed Nd increases from 10 to 100 cm⁻³ [15], which makes susceptibility regime-specific. LES adds that the LWP adjustment slope is most negative at low N just above precipitation onset [9].

**Unresolved.** The absolute Nd susceptibility at MCB-relevant perturbation sizes, net of retrieval-dispersion bias [26], and the dilution of concentrated plumes into background air [1].

## 5. Liquid-water-path adjustment (S4): a sign dispute increasingly explained by method

Two mechanisms compete.

- **Precipitation suppression.** Smaller droplets slow collision–coalescence, which retains water and raises LWP.
- **Entrainment drying.** Smaller droplets evaporate faster at cloud top and sediment more slowly, which enhances entrainment, dries the cloud and lowers LWP.

Which one wins sets whether the Twomey brightening is amplified or partly cancelled. The literature has moved from apparently contradictory observations towards an understanding that much of the contradiction is methodological.

**Observations, and what the methods do to them.**

- *Visible ship tracks* show mostly LWP losses: 60% of polluted clouds lost water [2].
- *A shipping corridor* shows brightening in the morning that is offset by water loss in the afternoon [23], a diurnal structure that the corridor's own IMO2020 follow-up notes is absent from its Terra-only IRF estimate [4].
- *Selection bias.* Tracing emissions instead of visible tracks reverses the sign: weakly negative LWP response in visible tracks, weakly positive in invisible ones, with the strongest positive responses in trade-wind regions. The authors read this as evidence that track studies are biased toward strong-inversion regimes in which clouds cannot deepen [5].
- *Null-experiment bias.* A >4-million-track reanalysis then showed that a "null" experiment, sailing ships through another year's wind and cloud fields, does not return zero, because tracks are not oriented randomly relative to cloud gradients. After correction the LWP response is near zero. The global LWP-adjustment forcing falls from −0.76 to −0.16 W m⁻². Within a marine stratocumulus subregion, the response is positive in precipitating (and clean) backgrounds and weakly negative in non-precipitating (and polluted) ones; Atlantic-wide, the corrected LWP response stays weak (~0.5%) [6].
- *Initial-state conditioning.* Forward-integrating ~3 h Terra→Aqua cloud changes gives time-resolved sensitivities, not instantaneous susceptibilities. Using the instantaneous Nd, the Nd–LWP sensitivity reaches a minimum of ~−0.7 at ~15 h. Using the initial Nd, to limit cause–effect confusion, it peaks at ~−0.2 in stratocumulus. That is less negative, but still more negative than many earlier observational estimates [8].
- *Retrieval error.* Natural heterogeneity and errors in effective radius can make even a *positive* true adjustment look negative [7].
- *IMO2020 at ARM-ENA.* After the fuel-sulphur cut, CCN fell, re rose and precipitation water loss fell, yet LWP *rose* enough that albedo did not change detectably [24]. The authors stress that meteorology confounds this: weaker inversion strength (EIS), stronger winds and La Niña.

The observational picture is therefore not "negative LWP adjustment is established". It is that **each successive methodological correction has moved observational estimates toward weak or regime-dependent responses**, and that the remaining biases (retrieval, sampling, meteorological co-variability) are of the same order as the signal.

**Model-dependent findings.** LES gives a more coherent but conditional picture.

- In an ensemble of 22 nocturnal, non-precipitating conditions, the adjustment slope k = dlnL/dlnN is unlikely to be more negative than −0.4 within 24 h, too weak to cancel the Twomey effect. The LWP difference δL grows with a ~5 h e-folding time and lasts 8–12 h, but k itself is not steady at 24 h. k is most negative at low N just above precipitation onset [9].
- Shortwave absorption buffers the negative adjustment after sunrise, so the slope converges to ~−0.2 by late afternoon regardless of its value at dawn [10]. This value is numerically close to the initial-state-conditioned observational peak [8]. The two are different quantities, though: an LES slope at one time of day versus a satellite sensitivity integrated forward over many hours. The agreement is suggestive rather than demonstrated.
- Pulse-forcing LES finds that negative LWP adjustments offset a "substantial fraction" of Twomey brightening in all three precipitation regimes tested [28].
- Combined LES–satellite work argues that ship-track sensitivities overestimate the cooling of non-precipitating stratocumulus by up to 200%, because aerosol-enhanced cloud-top mixing reduces cloud amount, an effect ship tracks show only marginally [27]. The view that this loss develops over longer times than tracks persist comes from Glassmeier et al. (2021), as relayed in [1].
- In ESMs, making autoconversion depend on Nd changes ERFaci by ~2×, an effect smaller than the spread from injected size and activation [14]. The ESM LWP adjustments in that intercomparison are positive: clouds "become simultaneously thicker and more extensive" [14]. Against the Holuhraun constraint, five of six GCMs overestimate the LWP response [12].

**Unresolved.**

1. *Timescale mismatch.* Glassmeier et al. (2021), an ensemble of >100 nocturnal LES relayed in [1] and [9], found that the slope approaches a steady value of about −0.64 only after ~20 h, longer than visible tracks are typically observed. A newer nocturnal ensemble finds that the LWP difference e-folds in ~5 h, yet its slope is still not steady at 24 h [9]. Because both ensembles are nocturnal, day–night case selection cannot explain the gap. The two numbers describe different quantities (growth of δL versus convergence of k), and the question has not been reconciled. Combined LES–satellite work independently finds that track-derived sensitivities overestimate stratocumulus cooling [27].
2. *Day–night asymmetry.* Most observations are from polar-orbiting daytime overpasses, and the buffered daytime slope [10] may not represent the 24-h mean.
3. *Regime mapping.* Within one marine stratocumulus subregion, precipitating backgrounds show positive and non-precipitating backgrounds weakly negative LWP responses [6], and LES slopes are most negative just above precipitation onset [9]. The fraction of candidate MCB regions falling in each regime is not quantified in the reviewed literature.

## 6. Cloud-fraction adjustment and the stratocumulus-to-cumulus transition (S5): potentially the largest term, least constrained

**Observations.** The strongest observational claim comes from a volcanic analogue. Machine learning applied to Holuhraun-2014, a plume in an otherwise near-pristine environment, found cloud cover rose by ~10%, and this "appears to be" the leading cause of the forcing, rather than droplet brightening [11]. Other analogues do not detect CF signals.

- At Kilauea, changes in LWP and cloud fraction were "largely offset" by meteorological variability. Comparing the 2008 and 2018 events with a 5× model sensitivity run suggests the signal emerges only above a loading threshold, an inference that relies on the model [3].
- In Bay of Bengal trade cumulus, CF and LWP adjustments were "undetectable" despite a clear Nd shift [25].
- Classic ship-track composites restrict analysis to overcast segments [2], so they cannot see CF changes. Edge clearing by secondary circulations, which can buffer scene albedo, is an earlier result (Porch et al. 1990) relayed in [1].

**Model-dependent findings.**

- A 3-day Lagrangian LES finds CF adjustments dominate the change in cloud radiative effect on every day in a pristine case. In the polluted case they become important only on day 4, after two days dominated by Twomey brightening. Aerosol delays the SCT roughly in proportion to the particles injected [13].
- The same study finds that in pristine conditions the strongest perturbation did *not* give the longest delay. Inversion deepening, decoupling and enhanced latent-heat flux can trigger earlier precipitation and breakup [13]. This non-linearity is relevant to how the chain is drawn.
- Pulse-forcing LES likewise finds CF gains from precipitation suppression countering LWP losses [28].
- On the ESM side, all six GCMs underestimate the Holuhraun cloud-cover susceptibility, and the bias survives retuning of five cloud schemes [12]. The MCB-REG authors therefore caution that the most cloud-susceptible model, CESM2, may be closer to reality than the less susceptible ones [29].

**Unresolved.** Whether a Holuhraun-type CF response, from sulfate in midlatitude North Atlantic cloud, transfers to sea salt in subtropical stratocumulus, and how it behaves through the SCT. The volcanic constraint and the LES evidence are complementary but not mutually validating.

## 7. From local brightening to global forcing and climate response (S6–S8): model-dependent all the way down

**Observational anchors are scarce.** The only observational forcing numbers come from inadvertent shipping perturbations. They are useful as sanity checks, but they do not test MCB-scale forcing.

- An aerosol–cloud ERF of ~−2 W m⁻² within the SE Atlantic shipping corridor. The same study's global −1.0 W m⁻² for low clouds is an extrapolation, not an observation [23].
- After IMO2020, the corridor's Twomey-only IRF weakened by ~2 W m⁻² (austral spring) and ~0.5 W m⁻² (annual), a positive change in forcing (less cooling). The authors note this likely exceeds the true ERF change once adjustments over the diurnal cycle are counted [4].
- An estimated 46% reduction in ship indirect forcing, 0.02–0.27 W m⁻² globally. This is not a direct forcing observation: it scales the detected decline in track frequency with existing forcing estimates [18]. The full text read was the arXiv preprint, which gives 37% and 0.02–0.22 W m⁻²; the values of the published version are quoted here.
- A negligible albedo change at ARM-ENA after IMO2020 [24].

**Forcing and efficiency (S6–S7) are model-dependent.**

- *Range.* The largest intercomparison (an EGUsphere preprint) finds that about 7 to 93 Tg yr⁻¹ of injected sea salt is needed to reach −2 W m⁻² (7.21–95.7 Tg yr⁻¹ in its results section). Much of the spread comes from emitted size distributions (modal radii 28.1–72.5 nm), which the authors stress "does not represent actual model structural uncertainty" [14].
- *Partitioning.* ERFaci drives the majority of total ERF "below about −2 W m⁻²", i.e. at forcing magnitudes up to ~2 W m⁻², in seven of ten models [14]. In UKESM1, direct scattering dominates at high injection rates [16]. In GFDL CM4 under the G4sea-salt protocol, direct scattering predominates over changes in cloud reflectance [22].
- *Saturation.* ERFaci saturates, but ERFari keeps rising, at −0.0085 to −0.019 W m⁻² per Tg yr⁻¹ across models (a ~2× range), so total forcing increases monotonically. The paper's discussion quotes ≈ −0.1 W m⁻² per Tg yr⁻¹, which does not match its own results; the results-section values are used here. These ESMs show "no regime" of net warming for appropriately sized particles, though efficiency drops substantially [14].
- *Efficiency loss in UKESM1.* In a scenario where injection reaches 413 Tg yr⁻¹ by 2100, the temperature-response efficiency falls more than threefold, from −19.4 to −6.5 mK per Tg yr⁻¹. The cloud (MCB) component contributes at most ~−1 W m⁻². At higher rates much of the radiative effect is direct interaction with the haze: the clear-sky global-mean effect is −4.44 W m⁻², with a hydrated-aerosol "fog" (AOD ~2) over the injection regions. By 2091–2100 the global-mean cloudy-sky effect is positive (+0.32 W m⁻²). This is a coupled-run quantity that also reflects SST-related cloud changes, not an ERFaci [16].
- *Cross-model susceptibility.* MCB-REG finds that the emissions needed differ by about an order of magnitude across three ESMs, driven by cloud susceptibility. In E3SMv2 and UKESM1, much of the total ERF is direct sunlight reflection [29].
- *Contrast with process estimates.* The parcel-based heuristic puts the ΔF2×CO2 requirement at ~50–70 Tg yr⁻¹ if adjustments stay small [15].

Two different results need to be kept apart here. In UKESM1, the saturation and sign switch of ACI at high rates, with direct scattering carrying the total, is plausibly an activation-scheme artefact [16,15,14]; total forcing stays negative. In GFDL, the dominance of direct scattering is at least partly structural, because its activation does not conserve injected number [14]. The net cloud warming of the coupled CM4 run is a feedback-inclusive response, not an ERFaci, and no reviewed paper attributes it to activation [22]. Neither result should be read as established physics.

**Climate response (S8) is coherent in pattern, uncertain in amplitude and state-dependent.**

- *Pattern agreement.* When forcing is matched, ESMs give similar temperature and precipitation patterns. Forcing in the SE Pacific produces a La Niña-like response whose amplitude differs markedly between models, and SE Atlantic forcing cools least globally. Efficacy thus depends on regional radiative feedbacks and ocean responses as well as on cloud susceptibility [29].
- *Single-model responses.* UKESM1 shows a persistent La Niña-like and PDO-like response, with SST-mediated cloud-fraction losses in the central and western Pacific [16]. Subtropical eastern-Pacific MCB cuts ENSO amplitude by ~61% in one ensemble [31].
- *Circulation feedbacks.* Weaker winds suppress natural sea-salt emission enough to offset ~23% of injected mass, though far less of the cloud-relevant number [30].
- *State dependence.* A regional North Pacific intervention that reduces Western-US heat risk under present-day conditions loses its efficacy, or reverses, under mid-century warming. The authors suggest this loss of efficacy "may arise from" a state-dependent AMOC response; this is a single-model result (CESM2) [19].

These are single-model or few-model results. Every one inherits the upstream forcing uncertainty, and none can be tested observationally short of a climate-scale perturbation, a point the ESM intercomparison makes, citing Doherty et al. (2026) [14].

## 8. How far do ship tracks and other natural analogues take us? (A)

Natural analogues are the only real-world test of the chain. Read together, the reviewed studies identify at least seven distinct ways in which they fail to represent MCB.

1. **Composition and size.** Ship plumes are sulfate and soot. Volcanic emissions are SO2 (forming sulfate) and ash [3]. MCB uses sea salt at specific sizes. IMO2020 is expected to have changed the composition and size of ship aerosol, toward smaller and sootier particles, not only its number. This expectation comes from emission studies relayed in the corridor follow-up and is not measured there [4]. A cloud-chamber or in-situ test of engineered sea-salt activation is absent from the reviewed set.
2. **Concentration geometry.** Concentrated line sources create secondary circulations that converge moisture into the track and clear its edges, an earlier result (Wang and Feingold 2009) relayed in [1]. Lagrangian LES of intermittent forcing discusses the same transverse circulation, driven by precipitation gradients across the plume track, also citing Wang and Feingold [13]. The point that a uniform MCB-scale increase would not reproduce this is this review's inference.
3. **Timescale.** The opportunistic-experiment synthesis, relaying mainly Glassmeier et al. (2021), notes that visible tracks persist ~6–7 h and are usually sampled within ~3 h, whereas the LES slope converges only after ~20 h. It explains the more negative LWP adjustments seen in a corridor (Diamond et al. 2020) by effective lifetimes of at least 9 h [1]. Newer LES finds faster δL growth (~5 h e-folding) but a slope still not steady at 24 h [9]. Track-based sensitivities overestimate non-precipitating stratocumulus cooling by up to 200% [27].
4. **Selection of regime.** Tracks are visible only in susceptible, strong-inversion conditions. They cover ~0.002% of the globe (Schreier et al. 2007, relayed in [1]), and a global detection climatology confirms that background conditions hide many lanes [18]. Restricting analysis to visible tracks biases the LWP response [5].
5. **Statistical artefacts in "unbiased" methods.** Removing selection bias by tracing emissions introduces a wind–cloud orientation bias that a null experiment exposes [6]. Each generation of method has carried its own artefact.
6. **Retrieval physics.** Errors in effective radius and sub-pixel heterogeneity bias the Nd–LWP slope negative [7]. A fixed size-distribution width inflates the apparent Nd increase [26]. Instantaneous Nd correlations conflate cause and effect [8].
7. **Meteorological confounding in "clean" natural experiments.** Kilauea's adjustment signals were swamped by meteorological variability [3]. The ARM-ENA IMO2020 signal coincides with changes in EIS, winds and ENSO [24]. A GCM study cited in [12] found that Holuhraun forcing varies by up to 30% with meteorology.

The net result is asymmetric. **Analogues have done their job for S3**: the Nd/Twomey link is observed across every analogue class. **They are structurally unable to close S4–S5 for MCB**, and they say almost nothing about S6–S8. The community perspective frames this as the core physical-science question: whether observations and models can "robustly assess the scale-up of local-to-global brightening" [17].

## 9. Stage-by-stage synthesis for the overview figure

This table condenses Sections 3–8 into one row per figure box. The "Confidence" column is this review's qualitative judgement of the *physical* understanding, not of feasibility.

| Stage (figure box) | What is observed | What is model-dependent | What is unresolved | Confidence | Key sources |
|---|---|---|---|---|---|
| S1 Injection and delivery | Nothing for engineered sea salt | Optimal size 30–60 nm dry diameter; delivery to cloud base resolution-dependent (preprint) | Near-source coagulation; real plume dilution | Low | [15,21,20] |
| S2 Activation | Ship CCN activate and explain track reflectance (exhaust, not salt; relayed from Durkee et al. 2000) | ARG vapour-competition bias; GFDL number non-conservation; ESM modal radius 28.1–72.5 nm | Activation fraction at MCB number loadings and realistic updrafts | Low–medium (theory sound, implementation not) | [15,14,16,1] |
| S3 Nd / Twomey | Robust Nd rise and re fall in every analogue class | GCM Twomey response slightly too weak vs Holuhraun (within 90% range; ECHAM schemes below 25th percentile) | Magnitude: veff retrieval bias ~22–23%; dilution | High (sign), medium (magnitude) | [2,4,3,26,12] |
| S4 LWP adjustment | Near zero to weakly negative after bias corrections; time-resolved sensitivities ~−0.2 (initial Nd) to ~−0.7 (instantaneous Nd); diurnal offset in a corridor; LWP rise after IMO2020 at ENA | LES slope k ≥ −0.4 within 24 h; buffered to ~−0.2 by day; ESM LWP adjustments positive; Nd-dependent autoconversion ~2× in ERFaci; 5/6 GCMs overestimate vs Holuhraun | δL e-folding ~5 h vs slope convergence ~20 h (both nocturnal LES; the latter relayed); regime mapping; night-time | Low–medium | [6,8,7,9,10,24,14,12,1] |
| S5 Cloud fraction / SCT | +~10% cloud cover at Holuhraun (sulfate); undetected at Kilauea and Bay of Bengal | LES: CF dominant in pristine Sc; SCT delayed; non-monotonic | Transfer to sea salt in subtropical Sc; GCMs underestimate | Low | [11,13,12,3,25] |
| S6 Direct scattering | None at MCB scale | −0.0085 to −0.019 W m⁻² per Tg yr⁻¹ (~2× spread; preprint); dominates at high rates in UKESM1 and GFDL CM4; much of total ERF in E3SMv2 and UKESM1 | Interaction with activation artefacts | Medium (within models) | [14,16,22,29] |
| S7 ERF, efficiency, saturation | Ship-corridor forcing only: corridor aerosol–cloud ERF ~−2 W m⁻²; corridor Twomey IRF weakened ~0.5 W m⁻² (annual) after IMO2020; global IMO2020 O(0.1 W m⁻²) is scaled from literature forcing estimates | 7–93 Tg yr⁻¹ for −2 W m⁻² (preprint); order-of-magnitude emission spread in MCB-REG; temperature-response efficiency loss >3× in UKESM1 | Which ESM susceptibility is right | Low | [14,29,16,23,4,18] |
| S8 Climate response and feedbacks | None (untestable short of climate-scale perturbation) | La Niña-like pattern; ENSO amplitude −61%; ~23% sea-salt offset; possible AMOC state dependence (CESM2) | Amplitude across models; state dependence | Low | [29,16,31,30,19] |
| A Analogue and observing limits | Seven failure modes (Section 8) | Synthetic retrieval tests | Local-to-global scaling | — | [1,6,5,17] |

**Suggested figure encoding.**

- Draw S1→S8 as a horizontal chain, with S6 as a parallel branch from S1 straight to S7 that bypasses the clouds.
- Draw S4 and S5 as two feedback loops off S3. Give S4 a ± sign (precipitation suppression +, entrainment −; the diurnal shortwave buffer flattens the slope) and S5 a mostly + sign with a non-linearity flag.
- Shade each box by evidence class: observed, model-dependent, unresolved.
- Overlay the analogue footprint as a bracket that covers S2–S3 firmly and S4–S5 only weakly, annotated with the seven limits.
- Label every edge with its quantity type (instantaneous susceptibility, time-resolved adjustment, IRF, ERFaci, ERFari, total ERF, coupled response), and draw links supported only through relayed (secondary) sources as dashed lines. Figure-ready node and edge tables are in `evidence_map_nodes.csv` and `evidence_map_edges.csv` (see `evidence_map.md`).

## 10. Critical assessment

**How the field has moved.** The reviewed record shows three linked shifts.

- *LWP sign → methodology.* The question has shifted from "what is the sign of the LWP adjustment?" to "which observational method can be trusted at all?". Visible-track studies [2] were followed by emission-tracing [5], null-experiment correction [6], initial-state conditioning [8] and explicit retrieval-error modelling [7,26]. Each step reinterpreted the one before it.
- *LWP → cloud fraction.* Attention has moved toward cloud fraction as the possibly dominant adjustment [11,12,13].
- *Physics → plumbing.* Within ESMs, the central uncertainty has been relocated from "cloud physics" to activation and size-distribution choices that are, in principle, fixable [14,15].

**What is well established.** Added CCN raise Nd and lower re under fixed meteorology. The ESMs reviewed agree that total forcing rises monotonically with appropriately sized injection, even though efficiency falls. Brightening per particle declines with background Nd.

**What is contested.**

- The magnitude and sign of S4. Two full-text observational studies disagree on the LWP-adjustment forcing (−0.76 vs −0.16 W m⁻²) [5,6].
- Whether models overstate or understate S5. Holuhraun says models understate it [12]; MCB-REG model spread spans an order of magnitude [29].
- The adjustment timescale.

**Methodological strengths and weaknesses across the body.**

- *Strengths:* very large satellite samples (millions of predicted tracks); LES ensembles spanning many meteorological states; the first broad ESM intercomparison with parameterisation-variant experiments.
- *Weaknesses:*
  - Climate-response results are mostly single-model (UKESM1, GFDL CM4, and individual ensembles) [16,22,30,31,19].
  - The LES literature is dominated by idealised, often nocturnal, shear-free, single-case or Lagrangian set-ups [9,13,20].
  - Observational analogues all use the wrong aerosol (sulfate and soot rather than sea salt).
  - Volcanic constraints rest on a few events [11,3].
- *Reading depth:* 11 of 31 sources here, including several pivotal ones [27,11,23,22], were available only as abstracts, so their quantitative details are those stated in the abstract only.

**Overall trust.** For the figure, S3 can be drawn as observed with high confidence. S2 and S6 are physically understood but implementation-sensitive. S4 and S5 are model-dependent with a contested observational basis. S7 and S8 are model-dependent, and S8 is unverifiable by observation in principle.

## 11. Gaps and open questions

1. **No direct observation of engineered sea-salt activation and plume evolution** appears among the reviewed primary sources. Every S1–S2 statement for sea salt rests on parcel models, LES or ESMs [15,20,14], and two of these three are preprints.
2. **Day–night and timescale coverage.** Two daytime overpasses ~3 h apart are the basis of the observational time-resolved estimates [8], so night-time evolution and the full ~20 h adjustment are not observed directly. The ~5 h δL e-folding and the ~20 h slope convergence (relayed from Glassmeier et al. 2021) describe different quantities and remain unreconciled [9,1].
3. **Retrieval-independent Nd and LWP.** One study calls for active–passive synergy, better CDNC estimates or Bayesian joint inference [7]. Another calls for computationally efficient corrections to the fixed-variance retrieval assumption [26]. None yet provides an MCB-relevant constraint.
4. **CF susceptibility transfer.** No reviewed study tests whether the Holuhraun CF response holds for sea salt in subtropical stratocumulus, or through the SCT [11,13].
5. **Standardised ESM inputs.** A common injected size distribution and CCN diagnostics would separate structural from configurational spread [14], and ensemble MCB-REG experiments are explicitly called for [29].
6. **Regime census.** Positive LWP responses in precipitating backgrounds and weakly negative ones in non-precipitating backgrounds have been found within one marine stratocumulus subregion [6], and LES slopes are most negative just above precipitation onset [9]. The share of candidate cloud regions in each regime is not quantified.
7. **Coverage gaps of this review.** Two widely cited earlier observational constraints on the LWP adjustment (a Holuhraun-based LWP analysis and a global study of ship and industrial plumes, both discussed in [5]) were not retrieved by the search and are not cited directly. A 2026 preprint specifically comparing sulfur, soot and salt tracks as MCB analogues was found, but neither its abstract nor its text could be accessed, so it was excluded.

*No deployment recommendations are made or implied. Statements about injection size or timing are reported solely as evidence about physical mechanisms.*

<!-- citation-ledger: rendered, style=numbered -->

## References

[1] Matthew W. Christensen, et al. *Opportunistic experiments to constrain  aerosol effective radiative forcing.* Atmospheric Chemistry and Physics, 2022. https://doi.org/10.5194/acp-22-641-2022
[2] Matthew S. Segrin, James A. Coakley, William R. Tahnk. *MODIS observations of ship tracks in summertime stratus off the west coast of the United States.* Journal of the Atmospheric Sciences, 2007. https://doi.org/10.1175/2007jas2308.1
[3] Katherine H. Breen, et al. *Effect of volcanic emissions on clouds during the 2008 and 2018 Kilauea degassing events.* Atmospheric chemistry and physics, 2021. https://doi.org/10.5194/acp-21-7749-2021
[4] Michael S. Diamond. *Detection of large-scale cloud microphysical changes within a major shipping corridor after implementation of the International Maritime Organization 2020 fuel sulfur regulations.* Atmospheric chemistry and physics, 2023. https://doi.org/10.5194/acp-23-8259-2023
[5] Peter Manshausen, et al. *Invisible ship tracks show large cloud sensitivity to aerosol.* Nature, 2022. https://doi.org/10.1038/s41586-022-05122-0
[6] Anna Tippett, et al. *Weak liquid water path response in ship tracks.* Atmospheric chemistry and physics, 2024. https://doi.org/10.5194/acp-24-13269-2024
[7] Antti Arola, et al. *Aerosol effects on clouds are concealed by natural cloud heterogeneity and satellite retrieval errors.* Nature communications, 2022. https://doi.org/10.1038/s41467-022-34948-5
[8] Edward Gryspeerdt, et al. *Observing short-timescale cloud development to constrain aerosol–cloud interactions.* Atmospheric chemistry and physics, 2022. https://doi.org/10.5194/acp-22-11727-2022
[9] Yao-Sheng Chen, et al. *Magnitude and timescale of liquid water path adjustments to cloud droplet number concentration perturbations for nocturnal non-precipitating marine stratocumulus.* Atmospheric Chemistry and Physics, 2025. https://doi.org/10.5194/acp-25-6141-2025
[10] Jianhao Zhang, et al. *Cloud water adjustments to aerosol perturbations are buffered by solar heating in non-precipitating marine stratocumuli.* Atmospheric chemistry and physics, 2024. https://doi.org/10.5194/acp-24-10425-2024
[11] Ying Chen, et al. *Machine learning reveals climate forcing from aerosols is dominated by increased cloud cover.* Nature Geoscience, 2022. https://doi.org/10.1038/s41561-022-00991-6
[12] Yu Wang, et al. *Challenges in global climate models to represent cloud response to aerosols: insights from volcanic eruptions.* Nature communications, 2025. https://doi.org/10.1038/s41467-025-67359-3
[13] Prasanth Prabhakaran, Fabian Hoffmann, Graham Feingold. *Effects of intermittent aerosol forcing on the stratocumulus-to-cumulus transition.* Atmospheric chemistry and physics, 2024. https://doi.org/10.5194/acp-24-1919-2024
[14] Haruki Hirasawa, et al. *On the Range of Marine Cloud Brightening Radiative Forcing across Earth System Models.* EGUsphere, 2026. https://doi.org/10.5194/egusphere-2026-5460
[15] Robert Wood. *Assessing the potential efficacy of marine cloud brightening for cooling Earth using a simple heuristic model.* Atmospheric chemistry and physics, 2021. https://doi.org/10.5194/acp-21-14507-2021
[16] Jim M. Haywood, et al. *Climate intervention using marine cloud brightening (MCB) compared with stratospheric aerosol injection (SAI) in the UKESM1 climate model.* Atmospheric chemistry and physics, 2023. https://doi.org/10.5194/acp-23-15305-2023
[17] Graham Feingold, et al. *Physical science research needed to evaluate the viability and risks of marine cloud brightening.* Science advances, 2024. https://doi.org/10.1126/sciadv.adi8594
[18] Tianle Yuan, et al. *Global reduction in ship-tracks from sulfur regulations for shipping fuel.* Science advances, 2022. https://doi.org/10.1126/sciadv.abn7988
[19] Jessica S. Wan, et al. *Diminished efficacy of regional marine cloud brightening in a warmer world.* Nature Climate Change, 2024. https://doi.org/10.1038/s41558-024-02046-7
[20] Pan Zhao, et al. *Transport Efficiency of Turbulent Parcel in the Marine Boundary Layer and Its Implications for Droplet Activation in Marine Cloud Brightening.* EGUsphere, 2026. https://doi.org/10.5194/egusphere-2026-3025
[21] Fabian Hoffmann, Graham Feingold. *Cloud Microphysical Implications for Marine Cloud Brightening: The Importance of the Seeded Particle Size Distribution.* Journal of the Atmospheric Sciences, 2021. https://doi.org/10.1175/jas-d-21-0077.1
[22] Naser G. A. Mahfouz, et al. *The radiative and cloud responses to sea salt aerosol engineering in GFDL models.* Geophysical Research Letters, 2023. https://doi.org/10.1029/2022gl102340
[23] Michael S. Diamond, et al. *Substantial cloud brightening from shipping in subtropical low clouds.* AGU Advances, 2020. https://doi.org/10.1029/2019av000111
[24] Gerald G. Mace, et al. *Impact on cloud properties of reduced-sulphur shipping fuel in the Eastern North Atlantic.* Atmospheric chemistry and physics, 2026. https://doi.org/10.5194/acp-26-1041-2026
[25] Chris J. Wright, et al. *Invisible ship tracks produce mean‐state cloud microphysics perturbation in tropical trade cumulus.* Geophysical Research Letters, 2026. https://doi.org/10.1029/2025gl121160
[26] Iarla Boyce, A. Cicirello, E. Gryspeerdt. *Sensitivity of bi-spectral retrievals to the fixed effective variance assumption in ship tracks.* Atmospheric Measurement Techniques, 2026. https://doi.org/10.5194/amt-19-5475-2026
[27] Franziska Glassmeier, et al. *Aerosol-cloud-climate cooling overestimated by ship-track data.* Science (New York, N.Y.), 2021. https://doi.org/10.1126/science.abd3980
[28] Prasanth Prabhakaran, Fabian Hoffmann, Graham Feingold. *Evaluation of Pulse Aerosol Forcing on Marine Stratocumulus Clouds in the Context of Marine Cloud Brightening.* Journal of the Atmospheric Sciences, 2023. https://doi.org/10.1175/jas-d-22-0207.1
[29] Philip J. Rasch, et al. *A protocol for model intercomparison of impacts of marine cloud brightening climate intervention.* Geoscientific model development, 2024. https://doi.org/10.5194/gmd-17-7963-2024
[30] Cindy Wang, Leo J. Donner, Naser G. A. Mahfouz. *Wind‐Driven Circulation Feedbacks Offset Tropical Geoengineered Sea Salt Emissions.* Journal of Geophysical Research: Atmospheres, 2026. https://doi.org/10.1029/2026jd047411
[31] C. Xing, et al. *Subtropical Marine Cloud Brightening Suppresses the El Niño–Southern Oscillation.* Earth s Future, 2025. https://doi.org/10.1029/2025ef006522
