# Portfolio source record

This record supports TSIS #01. The student profile update supplied the portfolio requirements. The scanned olympiad certificate supplied evidence of a specific award. The earlier master prompt and the original TSIS rubric were unavailable when this record was created.

## Decentrathon 6.0

- The two supplied short links led to LinkedIn interstitial pages. Their outgoing anchors pointed to the [team demo](https://www.youtube.com/watch?v=nbZ9OvQMjqo) and [BAITC judging repository](https://github.com/BAITC-Hacks/hack-ff493e7a-underdog-fc). YouTube oEmbed returned the title “Soup kernel challenge.” The judging repository requires GitHub access.
- Reviewed the judging repository at commit `527ed6deae1722a98b089c1779886c2c5e2764d8`, including its README, submission record, patch entry point and `solution/` files. The submission credits Underdog FC members Ibrakhim Razyyev, Muhammad Baizakov and Danil Kozlov. Team optimization results are attributed to all three.
- Reviewed the [public source snapshot](https://github.com/ibra-0/soup-kernel-challenge/tree/a6896e53227e0f14b964ec5bd5c1128538a253f1), [archived results](https://github.com/ibra-0/soup-kernel-challenge/blob/a6896e53227e0f14b964ec5bd5c1128538a253f1/results/result.json) and [archived checks](https://github.com/ibra-0/soup-kernel-challenge/blob/a6896e53227e0f14b964ec5bd5c1128538a253f1/results/checks.json). The checks reference the exact result hash and the public snapshot's `solution/` digest. The current judging tree has a different digest, so the public snapshot is the benchmark reference.
- The archive records two runs per variant on one Kaggle Tesla T4 per run, with whole-command wall time summarized as the median and peak GPU memory as the maximum. Both variants ran 64 steps. The archive records `soup-cli` 0.77.1. The challenge starter README describes its baseline with 0.77.0, which is a separate version reference.
- Reported whole-command medians are 106.97 s and 73.11 s, yielding 1.4631× from the displayed medians. Peak memory falls from 11,970 to 4,984 MiB, a 58.36% reduction. Evaluation loss on 256 public rows changes from 2.04943 to 2.04960, or +0.008% rounded. The checks file records 10 passed checks, 79 passed Soup regression tests with 14 warnings, and a minimum 7.9% kernel share across the two optimized runs against a 5% threshold. The figures were checked against the records and calculations. A new GPU run was outside this verification.
- The [official event recap](https://www.gov.kz/org/maidd/press/news/details/1338720?lang=ru) dates the event to 30–31 October 2026 and describes the Soup track. The portfolio describes participation and team results.

## Olympiad and sports

- The one-page certificate reads “место в республиканской олимпиаде,” with 1st place, “Информатика,” Grade 10 and 21.02.2023. The issuer is “Республиканский центр дистанционных олимпиад” or “Республикалық қашықтықтан өткізілетін олимпиадалар орталығы.” The certificate provides a competition type and subject and gives no separate branded competition title.
- The site uses the result, category, issuer and date. The certificate scan and its serial number are private inputs.
- The student profile supplies the history of judo, jiu-jitsu and grappling. It attributes the Kazakhstan championship bronze to jiu-jitsu.

## Additional project sources

| Project | Revision reviewed | Scope supported by the repository |
| --- | --- | --- |
| [DriveRent](https://github.com/ibra-0/car_rental_smart_platform) | `c885fe6` | Team course project. Ibrakhim worked on the React frontend and testing. The current frontend uses demo data. |
| [ERP RAG Assistant](https://github.com/ibra-0/erp-rag-groq) | `93d6d5c` | FastAPI and UI for keyword, semantic, and hybrid search over fictional ERP documents. Optional Groq answers cite the source files and line ranges. |
| [IMDb Sentiment Analysis](https://github.com/ibra-0/imdb-sentiment-analysis) | `e8f31c2` | PyTorch TextCNN compared with two TF-IDF baselines on a shared split, with committed metrics and a notebook. |

The review also considered Smart Campus, Dry Bean Classification, Health Analyzer, and CodeMindAI. The intermediate gallery used Football Club Manager. At the student's request, the submitted gallery uses ERP RAG Assistant. DriveRent represents frontend and integration work, and IMDb represents reproducible ML evaluation.

## Visual sources

- The original abstract cover was generated with the built-in ImageGen tool and compressed as `src/assets/optical-loop.webp`.
- The DriveRent catalog is a [repository screenshot](https://github.com/ibra-0/car_rental_smart_platform/blob/c885fe6/docs/review/catalog-desktop.png). The IMDb graphic preserves the [recorded learning curves](https://github.com/ibra-0/imdb-sentiment-analysis/blob/e8f31c2/results/learning_curves.svg). The ERP preview uses the [actual interface screenshot](https://github.com/ibra-0/erp-rag-groq/blob/93d6d5c5db3571b624b18792ab007f741deec124/docs/images/erp-chat-desktop.jpg) on a fictional dataset.

ImageGen prompt

> Use case: stylized-concept. Asset: a wide editorial cover photograph for an interactive software-engineering portfolio, 4:3 landscape framing. One sculptural impossible loop made of stacked clear, smoked-violet acrylic and finely ribbed brushed aluminum, like a mechanical optical component folded into a continuous loop. A small electric lime caustic cuts through the violet layers, with a warm amber reflection on one edge. The abstract object floats just above a deep plum seamless studio surface. Hard flash reflections, soft realistic contact shadow and an understated analog film grain. Center the sculptural object near the upper-middle with breathing room at every edge and leave the bottom fifth darker and quiet so webpage controls can overlap later. The image must read as tactile original product photography and as an abstract art object. No people, no computer screens, no supposed GPU or technical diagram, no font or visible text, no UI panels, no logo, no watermark, no other props.

## Public profile links

- [GitHub](https://github.com/ibra-0/) and [Telegram](https://t.me/neibraa) returned their expected public pages.
- [LinkedIn](https://www.linkedin.com/in/ibrakhim-razyyev-ab0726360) can require sign-in. The indexed [regional profile](https://kz.linkedin.com/in/ibrakhim-razyyev-ab0726360) matched Ibrakhim Razyyev and the Decentrathon case.
- The student confirmed the Kazakh display name as “Разыев Ибрахим.” English and Russian use the spellings and order in the profile update.
