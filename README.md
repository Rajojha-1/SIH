# OceanTrace

**Satellite oil spill detection and vessel track analysis**

KIET Group of Institutions · B.Tech CSE (AI) · Major Project · Team AI-33

A vessel beside a slick when a satellite passes may have arrived after the release. OceanTrace combines radar segmentation, drift reconstruction and vessel positions to investigate where the oil could have originated. The case study follows MV Wakashio off Mauritius in 2020.

## Run the case study

Use Python 3.11 or later and Node.js 24 with npm. Run the following commands from the repository root after cloning. The saved case needs no API keys, GPU or training data.

```sh
python -m unittest discover -s tests -v
python phase4_matching/scoring.py
```

The scoring command writes `build/validation_record.json`. The tests check the saved dashboard values, coordinate conversion, synthetic data labelling, candidate areas and missing inputs.

### Open the dashboard

```sh
cd oceantrace-ui
npm ci
npm run dev
```

Open the local address printed by Vite. Select the Mauritius case to explore the map and timeline. The report view exports the evidence record as JSON. The basemap may require internet access. To check a production build, run `npm run build` in the same directory and use `npm run preview` to serve it locally.

## What the results mean

| Measurement | Saved result | Interpretation |
| --- | ---: | --- |
| [Sentinel-1B extraction](oil_spill_candidates_db30.geojson) | 12 regions, 17.23 km² | Candidate area on 10 August 2020. Dark water features require independent checks. |
| [Origin offset](oceantrace-ui/src/data/origin.json) | 7.90 km | Distance between the model origin and the grounding position. |
| [Route deviation](phase3_ais/wakashio_ground_truth.json) | 43.32 km | Distance between the recorded grounding and planned waypoint 23. |
| [Single-vessel score](phase4_matching/validation_record.json) | 85.17/100 | A weighted comparison of proximity (60%) and route deviation (40%). |

The historical case contains one documented vessel track. A comparative ranking requires additional time-matched AIS records. The score cannot establish responsibility or measure prediction accuracy. The [incident report](PMA-Final-Investigation-Report-Wakashio-25-July-2020_2023_07.pdf) supplies the reference route.

The dashboard replays saved files. Its illustrative weather and animated paths are separate from the 10 August extraction. Running the scorer reproduces a calculation using the saved origin. It does not retrain the network or run a new ocean simulation.

## Reproduce or extend the analysis

1. **Detection.** The [segmentation guide](phase1_segmentation/README.md) describes Sentinel-1 preprocessing, U-Net training and mask extraction. Training requires the external dataset and model resources described there.
2. **Drift.** [OpenDrift scripts](phase2_drift) take a georeferenced seed and environmental inputs. Check the simulation dates and data sources for each case. The checked-in `phase2_drift/outputs/origin.json` is a synthetic test fixture. Keep it separate from the saved dashboard origin.
3. **Vessel comparison.** [Scoring code](phase4_matching/evidence_score.py) reads coordinates in degrees and minutes. To try other case inputs with the same schema, run the following from the root.

```sh
python phase4_matching/scoring.py --origin oceantrace-ui/src/data/origin.json --vessel phase3_ais/wakashio_ground_truth.json --output build/comparison.json
```

For external data access, see [service checks](phase0_validation) and [.env.example](.env.example). Set credentials in your shell or secret manager. The Python scripts read process variables. Never commit access tokens or credentials.

Earlier planning documents, experiment summaries and generated reports describe different runs, including synthetic inputs. Use the versioned JSON files linked above and the regression tests for the current case.

## Team

Raj Ojha (team lead), Prateek Rai, Vaishnavi Mishra and Samarth Shukla

Faculty supervisor — Dr. Gaurav Srivastav
