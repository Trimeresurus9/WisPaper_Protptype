# Literature Review: How well do consumer wrist-worn devices measure sleep against polysomnography in adults?

*Prepared 2026-10-22; citation fact-check, one simulated peer-review pass and corrections applied 2026-10-22 · 30 papers (21 read in full text, 9 abstract only) · Search cutoff 2026-10-22 (wispaper semantic search) · Priority on peer-reviewed validation studies from 2019 onward, though two conference abstracts [1], [2] and one conference paper [3] are included; one psychiatric cohort enrolled participants from age 16 [4]; one pre-2019 study is retained because it compares insomnia and good sleepers within one protocol · Bias convention throughout: device − PSG, so a positive value means the device overestimates · The consumer-versus-PSG summary excludes studies with a non-PSG reference or a research-only algorithm; these appear separately as context · The synthesis prose (TL;DR to Gaps) is just under 2,000 words, excluding tables and this front matter.*

**Search and selection.** On 2026-10-22, thirteen natural-language queries were run in one semantic academic search engine (wispaper): six covering the main facets, then seven targeted follow-ups on specific devices, sleep-disorder cohorts and syntheses. They returned 189 unique records. Of these, 159 were excluded: 142 were off-topic or not adult wrist-worn consumer-device validations against PSG, 11 were duplicate versions or lacked an abstract or usable data, 4 were rings and 2 were paediatric. The remaining 30 were included. Screening, extraction and appraisal were done by a single AI agent, not by independent human reviewers. No bibliographic database such as PubMed or Embase was searched, no protocol was registered and no formal risk-of-bias tool was applied, so the corpus may be incomplete. The query list is in the peer-review report.

## TL;DR

In every PSG validation here that reports epoch-level results, consumer wrist devices detect sleep reliably but wake poorly and inconsistently. Staging adds a second, larger error, and no stage is uniformly the least reliable: deep sleep is worst for some device–cohort pairs, REM or light sleep for others. Total-sleep-time bias changes sign and size with device, data pipeline and cohort, and is often proportional where tested, so a single pooled "wearable bias" misleads. Clinical-versus-healthy evidence is thin. Four PSG studies compare clinical with non-clinical participants within one protocol (one read only as an abstract), and they disagree. Insomnia or sleep disorders came with lower accuracy or larger TST bias in three; sleep apnoea left staging F1 nearly unchanged in one and lowered sleep sensitivity in another. The main gap is version-pinned, clinically stratified, multi-night home validation.

## Introduction

Whether wrist-wearable outputs can stand in for polysomnography (PSG) depends on which question is asked:

- **Sleep–wake detection:** can the device tell sleep from wake at the epoch level?
- **Sleep staging:** can it assign light, deep and REM sleep?
- **Night-level estimates:** are its summary values (TST, SE, WASO, stage minutes) unbiased and precise?

Each question has its own metrics, which cannot be combined:

- **Epoch-by-epoch (EBE) metrics:** sensitivity for sleep, specificity for wake, accuracy and Cohen's κ.
- **Night-level agreement:** Bland–Altman bias and limits of agreement (LoA), ICC, and unsigned errors such as MAE or MAPE.

This review keeps the two metric levels apart, separates healthy, clinical and mixed cohorts, and treats algorithm, firmware and data-pipeline provenance as part of the evidence.

## At a glance: consumer devices with their shipped algorithms versus PSG

Cohort groups: **H** = screened healthy; **C** = clinical; **M** = mixed or within-study stratified. "EBE" = epoch-level; "Night" = night-level summary metrics. Bias values are device − PSG, in minutes unless stated otherwise. "Specificity" means the proportion of PSG-wake epochs scored as wake, whichever class the paper treated as positive.

| # | Study | Device(s) and algorithm/firmware | Cohort · setting · n | Level | Headline result | Source |
|---|---|---|---|---|---|---|
| [5] | Six-device lab comparison | Apple Watch S6 (third-party Sleep Watch app, 5-min epochs, deep = N3+REM), Garmin Forerunner 245 Music, Polar Vantage V, WHOOP 3.0; firmware not reported | H · lab · n=53 | EBE + Night | Sleep sensitivity 90–98%, wake specificity 26–56%; TST +39.5 (Apple), +43.8 (Garmin), −0.8 (Polar), −12.2 (WHOOP) | full text |
| [6] | Fitbit Sense 2 vs Apple Watch S8 | Firmware not reported | H · inpatient lab · n=35 | EBE + Night | 4-stage κ 0.55 (Fitbit), 0.60 (Apple); Apple light +45, deep −43 | full text |
| [7] | Three wrist trackers (plus non-wrist devices), young adults | Fitbit Inspire HR, Versa 2, Garmin Vivosmart 4; versions not reported | H · lab · n=53 | Night | TST −8.96, −11.2, +41.7; WASO ICC 0.27, 0.27, 0.08; Fitbit deep-sleep ICC 0.00 | full text |
| [8] | One device per participant | Fitbit Charge 5, Apple Watch S7, Polar Vantage M2; not stated in the abstract | H · home PSG · n=20/19/15 | Night | Light +57.7 (Fitbit), −73.8 (Apple); REM +30.3 (Apple), +32.3 (Polar) | abstract |
| [9] | Older vs young adults | Fitbit Sense 2, version 194.61 | H · home ambulatory PSG · n=19 older/13 young | Night | TST −74.5 (older) vs −23.1 (young) | full text |
| [10] | Fitbit Charge 4, insomnia | "normal" setting; firmware not reported | C · lab · n=37 (34 with Fitbit data) | EBE + Night | Sensitivity 89.9%, specificity 62.2%; TST −11.0, deep −41.4 | full text |
| [11] | Fitbit Inspire 2 | Not reported | C (ISI 8–21) · lab · n=9 (18 nights) | EBE + Night | Sensitivity 93.9%, specificity 13.1%; TST +17.91 (from means) | full text |
| [4] | Fitbit Sense, psychiatric inpatients | Not reported | C · hospital · n=52 (age 16–83) | EBE | Sensitivity 0.95, specificity 0.45; deep-sleep sensitivity 0.44 | full text |
| [12] | Fitbit Sense, psychiatric patients | Default algorithm; version not reported | C · lab · n=62 | Night | TST +57.0 (from means); TST ICC 0.08 | full text |
| [13] | Withings Activité, Fitbit Alta HR | Not reported | C · lab · n=58/52 (stage κ: 24/21) | EBE + Night (medians) | Stage κ 0.12 (Withings, no REM output), 0.07 (Fitbit); median TST +28 (Withings), 10 (Fitbit) | full text |
| [14] | Huawei Band 9 | True Sleep TM4.0 algorithm; firmware held constant, number not given | C · hospital inpatients · n=108 | Night (TST only) | TST +40.55 | full text |
| [15] | Fitbit Charge 4, Huntington's disease | Not stated in the abstract | C · hospital PSG · n=10 | EBE + Night | Wake sensitivity 68.6%, deep sensitivity 56.4%; ICC 0.79–0.96 | abstract |
| [16] | Apps and wearables in PSG patients | Three unnamed wearables; placement and versions not stated in the abstract | C · lab · 170 wearable cases | Night (correlation) | Wearables "mildly correlated" with PSG | abstract |
| [17] | Samsung Galaxy Watch 3 | Not reported | M (16 of 32 with PSG-confirmed OSA; unstratified) · lab · n=32 | EBE + Night | Sensitivity 0.954, specificity 0.524; 4-stage accuracy 0.651; TST +9.5 | full text |
| [18] | Huawei Watch GT2 | Not reported; epochs read off app graphs | M (sleep-clinic referrals: PSG-normal/OSA/insomnia) · lab · n=98 | EBE + Night | Specificity 44.46% overall, 45.72% PSG-normal, 37.59% insomnia; TST +28.47 (tables; abstract differs) | full text |
| [19] | Xiaomi Mi Band 5 | Not reported | M (25 with sleep disorders) · lab · n=45 | EBE + Night | Sensitivity 89%, specificity 35%, κ 0.22; TST +14.71 (no disorder) vs +41.41 (disorder) | full text |
| [20] | Fitbit Flex, normal mode (pre-2019) | Not stated in the abstract | M (insomnia vs good sleepers) · lab | Night | TST +32.9 (insomnia) vs +6.5 (good sleepers) | abstract |
| [21] | 11 trackers, 4 of them watches | Updated March 1, 2023, then auto-updates disabled; versions not given | M · lab · n=75 (mean AHI 18.18; 22–30 per watch) | EBE | 4-stage κ 0.2976–0.4185; macro F1 nearly unchanged by AHI | full text |
| [22] | Six wrist devices | Default app settings; firmware not reported | M (suspected OSA + healthy; unstratified) · lab · n=62 | EBE + Night | Sleep–wake specificity 29.39–52.15%; TST +6.31 to +39.87 | full text |
| [1] | Home multi-device (conference abstract) | Not stated in the abstract | Cohort not stated · home PSG · n=8 | EBE | Apple Watch macro F1 0.79 | abstract |
| [3] | Apple Watch Series 8 | watchOS not stated | Not stated | — | Qualitative only | abstract |

## Context only: not counted in the consumer-versus-PSG summary

| # | Study | Why it is context only | Headline result | Source |
|---|---|---|---|---|
| [23] | Fitbit Inspire HR and Polar Vantage V Titan, unrestricted home week, H, n=21 | Reference is the Dreem 2 EEG headband, not PSG | Sensitivity 0.93–0.96, specificity 0.35–0.45 | full text |
| [24] | Open classifiers on raw Apple Watch signals, H, n=31 | Research algorithms, not Apple's shipped algorithm | Sleep–wake accuracy 90%, specificity 59.6%; 3-class κ 0.3 | full text |
| [25] | Philips Research wrist PPG sensor, 244 adults + 48 children with sleep disorders | Research sensor and algorithm; metrics pool adults and children | 4-class κ 0.62; wake detected 73.1% | full text |
| [2] | Developer deep-learning wrist model (conference abstract), 50 healthy + 50 apnoea nights | Research algorithm | 5-stage κ 0.58 (healthy) vs 0.44 (apnoea) | abstract |
| [26] | Recurrent neural network on Samsung smartwatch sensor data, 586 test recordings | Proposed algorithm; not shown to be the shipped one | Balanced accuracy 71.6%, κ 0.56 | abstract |

## Secondary syntheses

| # | Scope | Caveat | Headline result | Source |
|---|---|---|---|---|
| [27] | Meta-analysis, healthy adults; sixteen studies (ten pooled) | Includes non-wrist wearables (e.g., Oura Ring) | Devices overestimate TST and SE and underestimate WASO | abstract |
| [28] | Wrist-device meta-analysis; 24 studies, n=798 | Subtraction undefined; text implies device − PSG; includes a research-grade E4 wristband; some CIs conflict with stated P values | TST −16.854, WASO +13.255 | full text |
| [29] | Systematic review of three devices; 8 studies | Averages PSG- and EEG-headband-referenced studies | Garmin mean TST +46.9 | full text |
| [30] | Living umbrella review; 95 sleep studies | All consumer wearables, not wrist only | TST MAPE typically >10%, with a tendency to overestimate | full text |

## 1. Sleep–wake detection: sleep is easy, wake is the problem

Sleep sensitivity is high almost everywhere and uninformative on its own. The informative quantity is wake specificity, which varies several-fold between studies.

**Healthy cohorts.** With six devices worn simultaneously for one laboratory night, sleep sensitivity was 97% (Apple, via a third-party app) and 98% (Garmin), against wake specificity of 26% and 27%. Polar and WHOOP reached 51% and 56% [5]. The authors suggest, untested, that non-movement signals such as heart rate explain better wake detection. Because sleep dominates the night, 86–89% two-state agreement meant κ of only 0.30–0.44 [5].

**Clinical cohorts.** Wake detection does not uniformly collapse; it becomes unpredictable:

- In chronic insomnia, Fitbit Charge 4 reached 62.2% specificity, higher than the research actigraph's 35.7% [10].
- In mild-to-moderate insomnia, Fitbit Inspire 2 reached 13.1% [11].
- Psychiatric inpatients wearing Fitbit Sense showed 0.45 specificity, while a portable EEG device reached 0.76 on the same nights [4].

Samples, scoring rules (one study used Rechtschaffen & Kales) and device generations differ, so clinical status alone does not predict performance.

**Mixed cohorts.** Only within-protocol stratified designs compare clinical and non-clinical participants directly, and they disagree:

- On the Huawei Watch GT2, specificity was 45.72% in referrals with normal PSG and 37.59% in insomnia, and κ was 0.46 vs 0.35. Insomnia had significantly lower accuracy (83.0%). OSA had similar specificity (48.95%) but significantly lower sensitivity (92.45% vs 97.36%) [18]. Its "normal" group were sleep-clinic referrals, not screened volunteers.
- On the Xiaomi Mi Band 5, TST overestimation roughly tripled from participants without sleep disorders to those with them (+14.71 vs +41.41 min). Epoch-level agreement was similar, however: κ 0.27 vs 0.26 [19].
- The pre-2019 Fitbit Flex study found TST bias of +6.5 min in good sleepers and +32.9 min in insomnia, and acceptable agreement fell from 82.4% to 39.4% (abstract only) [20].

Two unstratified mixed cohorts, neither reporting results by OSA status, add device comparisons. Galaxy Watch 3 showed sensitivity 0.954 and specificity 0.524 in a sample where half had PSG-confirmed OSA [17]. In the six-device Antwerp sample, Apple Watch S8 had the best sleep–wake agreement (κ 0.53, specificity 52.15%), while Garmin Vivosmart 4 (29.39%) and Withings Scanwatch (31.09%) were lowest [22].

## 2. Sleep staging: a second, larger layer of error

**Healthy cohorts.** Staging agreement is markedly lower than sleep–wake agreement:

- In the six-device study, multi-state agreement fell to 50–60% (κ 0.20–0.44) for the four wrist devices. Apple's third-party output merged N3 and REM into "deep" [5].
- A screened healthy inpatient sample gave 4-stage κ of 0.55 for Fitbit Sense 2 and 0.60 for Apple Watch S8 [6]. Devices, pipelines and stage schemes differ from the six-device study, so the gap cannot be attributed to device generation.

The six-device study benchmarks device κ against κ = 0.78 for trained technicians [5], relayed from a 2013 study of technicians scoring PSG. It is one second-hand benchmark, not a general human-scorer ceiling. Its value and stage scheme, unchecked against the primary source, may not match three- or four-state device κ.

The errors are stage-specific and device-specific, not a single offset:

- Apple Watch S8 overestimated light sleep by 45 min and underestimated deep sleep by 43 min. Fitbit's corresponding errors were +18 and −15 min [6].
- In a between-subject home-PSG design, Apple Watch S7 underestimated light sleep (−73.8 min) and overestimated REM (+30.3 min), whereas Fitbit Charge 5 overestimated light sleep (+57.7 min) (abstract only) [8].
- Deep-sleep minutes from two Fitbit models had an ICC of 0.00 [7].

**Clinical cohorts.** Staging is poor in several clinical samples:

- In psychiatric inpatients, Fitbit Sense detected deep sleep with 0.44 sensitivity and REM with 0.49 [4].
- In sleep-centre video-PSG referrals, stage κ was 0.12 for Withings Activité and 0.07 for Fitbit Alta HR, near chance (subsets of 24 and 21 patients), and no diagnosis exceeded 0.23. Fitbit labelled 56.2% of PSG wake as light sleep [13].
- In 10 people with Huntington's disease, Fitbit Charge 4 detected deep sleep with 56.4% sensitivity [15].

**Mixed cohorts.** The broadest staging comparison tested eleven trackers (cohort mean AHI 18.18). Watch 4-stage κ ranged from 0.2976 (Apple Watch 8) to 0.4185 (Fitbit Sense 2) [21], and macro F1 was nearly unchanged by apnoea severity (Fitbit 0.5839 at AHI ≤15 vs 0.5753 above). Some authors hold stock in Asleep, whose non-wearable tracker was compared. Apple's κ was lower than in a healthy sample [6]; Apple's Antwerp lead [22] is sleep–wake κ. Other mixed cohorts:

- Galaxy Watch 3 reached 0.651 four-stage accuracy [17].
- On the Huawei Watch GT2, κ for light and REM sleep was 0.12, and staging agreement did not differ significantly between subgroups [18].

**No stage is uniformly the least reliable.** Deep sleep was least detected for Fitbit Sense 2 and Apple Watch S8 [6], in psychiatric inpatients [4] and, among the stages its abstract reports, in Huntington's disease [15]. REM was lowest on Galaxy Watch 3 (0.598 vs deep 0.612) [17] and on the Mi Band 5 (agreement 0.26 vs deep 0.33) [19]. Light sleep was lowest on Fitbit Inspire 2 [11], and deep sleep had the best κ on the Huawei Watch GT2 (0.32 vs 0.12) [18].

## 3. Night-level bias: sign, magnitude and proportionality

The bias is not consistently positive. TST bias in healthy laboratory cohorts ranged from −12.2 min (WHOOP) to +43.8 min (Garmin) within a single protocol [5]. Garmin's overestimation recurred elsewhere (+41.7 min; ICC 0.38) [7] and in the mixed Antwerp cohort (+38.44 min) [22]. Fitbit models clustered near zero or below in young healthy adults (−8.96 and −11.2 min) [7].

On ambulatory home PSG, Fitbit Sense 2 underestimated TST by 74.5 min in healthy older adults (CCC 0.24) versus 23.1 min in young adults [9].

Across studies, clinical samples often show overestimation, but not uniformly, and devices and protocols differ:

| Cohort | Device | TST bias |
|---|---|---|
| Psychiatric patients | Fitbit Sense | +57.0 min (ICC 0.08) [12] |
| Hospital inpatients | Huawei Band 9 | +40.55 min [14] |
| Chronic insomnia | Fitbit Charge 4 | −11.0 min [10] |

**Proportional bias is common where it was tested:**

- Apple Watch overestimation ranged "from 104.7 to 10.1 min", larger on poorer nights [5].
- WASO bias was proportional: overestimated on low-wake nights, underestimated on long-wake nights. WASO ICCs for the three wrist trackers were 0.08–0.27 [7].
- For the Huawei Band 9, overestimation correlated with TST, and turning frequency and sleep posture predicted the error [14].

A single mean bias therefore understates error on short, fragmented nights. Limits of agreement are wide; for older adults, from −293.1 to 144.1 min [9].

## 4. Versions, pipelines and reproducibility

- **Versions given.** Two studies do: Fitbit Sense 2 "version 194.61" [9], and the Huawei Band 9 "True Sleep TM4.0" algorithm with firmware held constant [14].
- **Frozen updates without versions.** One study updated all devices once, then disabled updates, without listing versions [21].
- **Not reported.** Most studies do not report versions at all [6], [22], [10].

The data path matters as much as the version:

- Apple Watch S6 results came from a third-party app at 5-min resolution, not Apple's native staging [5].
- Huawei Watch GT2 epochs were read manually off app graphs [18].
- Xiaomi data were exported by hand because raw data were not downloadable [19].
- Withings Scanwatch "deep" sleep was compared with PSG N3 and REM combined, so its +73.20 min difference is not comparable with N3-only deep-sleep biases [22].

Data loss is itself a performance metric:

- Apple Watch S8 recorded 20 successful nights against 15 failures, and Garmin 25 against 18 [22].
- Ten participants were excluded because the Mi Band malfunctioned [19].

## 5. What the reviews can and cannot show

The syntheses may disagree on sign, but that rests on an inferred convention and an abstract-only comparator of different scope:

- A healthy-adult meta-analysis (abstract only), which includes ring devices, concludes that devices overestimate TST and SE and underestimate WASO [27].
- A wrist-device meta-analysis never defines its subtraction; its text pairs positive differences with device values exceeding PSG, implying device − PSG [28]. Read that way, devices underestimated TST (−16.854) and overestimated WASO (13.255), even in its healthy subgroup (TST −12.504). Its trim-and-fill WASO estimate (0.171) has a CI spanning zero.
- One systematic review averages mean differences across PSG- and EEG-headband-referenced studies [29].
- The umbrella review of all consumer wearables reports TST error mostly as unsigned MAPE, "typically > 10%", with a tendency to overestimate [30].

None stratifies by firmware (one was read only as an abstract). The wrist meta-analysis splits only by publication year; its pooled estimates mix discontinued Jawbone and Basis B1 with a research-grade E4 wristband [28] and describe no current device.

## Critical assessment

The evidence base is broad but shallow:

- **Small samples and single nights.** Most primary studies have n<65 and one laboratory night, so night-to-night variability is unmeasured.
- **Setting.** Home PSG validation is rare; the best-controlled home study used a dry-EEG headband reference [23].
- **Research pipelines.** Algorithms built on raw watch signals [24], [26], [2] and a research PPG sensor [25] show what wrist signals could support, not shipped performance.
- **Non-comparable metrics.** Medians [13] cannot be placed on the same axis as mean device − PSG bias. Several papers report wake as the positive class [15], [18], [25], so their wake "sensitivity" is the usual "specificity".
- **Sign conventions.** Two full texts printed bias as PSG − device; I converted them [19], [25].
- **Internal inconsistencies.** Where papers contradict themselves, I used the tables or the internally consistent values:
  - deep-sleep sign, where the abstract is contradicted by the table and the text [9];
  - Fitbit WASO, abstract vs table [13];
  - sensitivity, specificity and TST bias, abstract vs tables [18];
  - WHOOP REM difference of 21.0 vs 12.75 min [29];
  - the claim that all devices overestimated WASO, while one device's table mean is below PSG [7];
  - wrist meta-analysis CIs spanning zero reported with P = .005 or called significant, and Egger P = .017 read as no publication bias; the estimates quoted here have consistent CIs and P values [28].
- **Abstract-only evidence.** Nine of the 30 papers were read only as abstracts, unchecked against full methods. They include one within-protocol clinical comparison [20] and the healthy-adult meta-analysis [27].

## Gaps and future directions

1. **Version-pinned designs.** Validations should report firmware, app and algorithm versions and freeze them.
2. **Within-protocol stratification.** Healthy, insomnia, OSA and psychiatric groups should be analysed separately under one protocol, as the Huawei and Xiaomi studies began to do [18], [19].
3. **Multi-night home PSG.** Several nights of home PSG would capture real-world wear, data loss and night-to-night variability.
4. **Standard reporting.** Studies should report sensitivity, specificity, κ and PABAK plus signed device − PSG bias with proportional-bias modelling, so meta-analyses pool like with like.
5. **Older and medicated adults.** Older adults [9] and medicated psychiatric inpatients [4] remain barely studied, and medication effects are untested.

<!-- citation-ledger: rendered, style=numbered -->

## References

[1] Seunghun Kim, et al. *1279 Comparative Evaluation of Consumer Sleep Trackers in Real-World Home Environments Using Home Polysomnography.* SLEEPJ, 2026. https://doi.org/10.1093/sleep/zsag091.1278
[2] Sho Ogaki, et al. *1227 Validation of a Wrist-Worn Deep Learning Model for Sleep Staging Across the Spectrum of Sleep Apnea Severity.* SLEEPJ, 2026. https://doi.org/10.1093/sleep/zsag091.1226
[3] Dominic J. Jaworski, Edward J. Park. *Apple Watch Sleep and Physiological Tracking Compared to Clinically Validated Actigraphy, Ballistocardiography and Polysomnography.* 2023 45th Annual International Conference of the IEEE Engineering in Medicine &amp; Biology Society (EMBC), 2023. https://doi.org/10.1109/embc40787.2023.10340725
[4] Masaya Ogasawara, et al. *Exploratory Validation of Sleep-Tracking Devices in Patients with Psychiatric Disorders.* Nature and Science of Sleep, 2023. https://doi.org/10.2147/nss.s400944
[5] Dean J. Miller, Charli Sargent, Gregory D. Roach. *A Validation of Six Wearable Devices for Estimating Sleep, Heart Rate and Heart Rate Variability in Healthy Adults.* Sensors, 2022. https://doi.org/10.3390/s22166317
[6] Rebecca Robbins, et al. *Accuracy of Three Commercial Wearable Devices for Sleep Tracking in Healthy Adults.* Sensors, 2024. https://doi.org/10.3390/s24206532
[7] Kyle A. Kainec, et al. *Evaluating Accuracy in Five Commercial Sleep-Tracking Devices Compared to Research-Grade Actigraphy and Polysomnography.* Sensors, 2024. https://doi.org/10.3390/s24020635
[8] Faris Alhejaili, et al. *Performance of three consumer sleep-tracking devices compared with Actigraphy and Polysomnography.* Sleep Medicine, 2026. https://doi.org/10.1016/j.sleep.2026.109059
[9] Mary Emma Searles, et al. *Performance evaluation of consumer sleep-tracking wearables and nearables in healthy young and older adults.* SLEEP Advances, 2026. https://doi.org/10.1093/sleepadvances/zpag006
[10] Xiaofang Dong, et al. *Validation of Fitbit Charge 4 for assessing sleep in Chinese patients with chronic insomnia: A comparison against polysomnography and actigraphy.* PLOS ONE, 2022. https://doi.org/10.1371/journal.pone.0275287
[11] Su Eun Lim, et al. *Validation of Fitbit Inspire 2TM Against Polysomnography in Adults Considering Adaptation for Use.* Nature and Science of Sleep, 2023. https://doi.org/10.2147/nss.s391802
[12] Keita Kawai, et al. *Comparison of Polysomnography, Single-Channel Electroencephalogram, Fitbit, and Sleep Logs in Patients With Psychiatric Disorders: Cross-Sectional Study.* Journal of Medical Internet Research, 2023. https://doi.org/10.2196/51336
[13] Justine Frija, et al. *Metrology of two wearable sleep trackers against polysomnography in patients with sleep complaints.* Journal of Sleep Research, 2025. https://doi.org/10.1111/jsr.14235
[14] Jing Yang, et al. *Accuracy Bias and Factors Influencing Polysomnography and Consumer Sleep-Monitoring Device Measuring of Total Sleep Time: A Mixed-Methods Study.* Nature and Science of Sleep, 2025. https://doi.org/10.2147/nss.s537489
[15] Emer P. Doheny, et al. *Assessment of Fitbit Charge 4 for sleep stage and heart rate monitoring against polysomnography and during home monitoring in Huntington’s disease.* Journal of Clinical Sleep Medicine, 2024. https://doi.org/10.5664/jcsm.11098
[16] Kyubo Kim, et al. *Consumer-grade sleep trackers are still not up to par compared to polysomnography.* Sleep and Breathing, 2022. https://doi.org/10.1007/s11325-021-02493-y
[17] Dongyeop Kim, Eun Yeon Joo, Su Jung Choi. *Validation of the Samsung Smartwatch for Sleep–Wake Determination and Sleep Stage Estimation.* Journal of Sleep Medicine, 2023. https://doi.org/10.13078/jsm.230004
[18] Junwei Guo, et al. *Validity and clinical utility of a wrist-worn device against polysomnography.* PLOS One, 2025. https://doi.org/10.1371/journal.pone.0330774
[19] Patricia Concheiro-Moscoso, et al. *Quality of Sleep Data Validation From the Xiaomi Mi Band 5 Against Polysomnography: Comparison Study.* Journal of Medical Internet Research, 2023. https://doi.org/10.2196/42073
[20] Seung-Gul Kang, et al. *Validity of a commercial wearable sleep tracker in adult insomnia disorder patients and good sleepers.* Journal of Psychosomatic Research, 2017. https://doi.org/10.1016/j.jpsychores.2017.03.009
[21] Taeyoung Lee, et al. *Accuracy of 11 Wearable, Nearable, and Airable Consumer Sleep Trackers: Prospective Multicenter Validation Study.* JMIR mHealth and uHealth, 2023. https://doi.org/10.2196/50983
[22] An-Marie Schyvens, et al. *A performance validation of six commercial wrist-worn wearable sleep-tracking devices for sleep stage scoring compared to polysomnography.* Sleep Advances, 2025. https://doi.org/10.1093/sleepadvances/zpaf021
[23] Evan D Chinoy, et al. *Performance of Four Commercial Wearable Sleep-Tracking Devices Tested Under Unrestricted Conditions at Home in Healthy Young Adults.* Nature and Science of Sleep, 2022. https://doi.org/10.2147/nss.s348795
[24] Olivia Walch, et al. *Sleep stage prediction with raw acceleration and photoplethysmography heart rate data derived from a consumer wearable device.* Sleep, 2019. https://doi.org/10.1093/sleep/zsz180
[25] Bernice M Wulterkens, et al. *It is All in the Wrist: Wearable Sleep Staging in a Clinical Population versus Reference Polysomnography.* Nature and Science of Sleep, 2021. https://doi.org/10.2147/nss.s306808
[26] Fernanda B. Silva, et al. *Sleep staging algorithm based on smartwatch sensors for healthy and sleep apnea populations.* Sleep Medicine, 2024. https://doi.org/10.1016/j.sleep.2024.05.033
[27] Margarida Agostinho, et al. *Are Wearable Sleep-Tracking Devices Reliable Alternatives to Polysomnography? A Systematic Review and Meta-Analysis.* Behavioral Sleep Medicine, 2026. https://doi.org/10.1080/15402002.2026.2673893
[28] Young Jeong Lee, et al. *Performance of consumer wrist-worn sleep tracking devices compared to polysomnography: a meta-analysis.* Journal of Clinical Sleep Medicine, 2025. https://doi.org/10.5664/jcsm.11460
[29] An-Marie Schyvens, et al. *Accuracy of Fitbit Charge 4, Garmin Vivosmart 4, and WHOOP Versus Polysomnography: Systematic Review.* JMIR mHealth and uHealth, 2024. https://doi.org/10.2196/52192
[30] Cailbhe Doherty, et al. *Keeping Pace with Wearables: A Living Umbrella Review of Systematic Reviews Evaluating the Accuracy of Consumer Wearable Technologies in Health Measurement.* Sports Medicine, 2024. https://doi.org/10.1007/s40279-024-02077-2
