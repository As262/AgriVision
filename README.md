# AgriVision

React/Vite frontend and FastAPI/MongoDB backend using the supplied pretrained yield pipeline. Farmers and citizens have private workspaces; administrators can inspect platform users and prediction activity. The original model is copied byte-for-byte into `backend/models/` and is never retrained.

## Run locally

Requires Node 22.12+ and Python 3.13. From this repository root:

```powershell
npm ci
python -m venv .venv
.venv/Scripts/Activate.ps1
python -m pip install -r backend/requirements-dev.txt
Copy-Item backend/.env.example backend/.env
Copy-Item .env.example .env
```

Skip either copy if that `.env` already exists. Set backend values locally: `MONGODB_URI`, `MONGODB_DB`, a random `JWT_SECRET` of at least 32 characters, `GOOGLE_CLIENT_ID`, and `FRONTEND_URL=http://localhost:5173`. Set frontend `VITE_API_URL=http://localhost:8000/api` and `VITE_GOOGLE_CLIENT_ID` to the same Google web client ID. Never commit `.env` files. Frontend `VITE_` values are public; Mongo credentials and JWT secrets belong only in the backend.

Start the two processes in separate terminals:

```powershell
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --workers 1
npm run dev
```

Open http://localhost:5173. API documentation is at http://127.0.0.1:8000/docs. `/api/health` checks the web process; `/api/ready` checks MongoDB, authentication configuration and the model. A missing database never falls back to temporary storage.

## Google login and administrators

Create a Google OAuth **Web application** client. Add `http://localhost:5173` and your exact Vercel HTTPS origin under Authorized JavaScript origins. Google Identity Services sends an ID token; the API verifies its signature, issuer, audience and verified email. Password accounts are not silently linked to a Google identity.

Register your administrator as a regular user, then run this operator command using your configured MongoDB credentials:

```powershell
python -m backend.admin owner@example.com
```

Log out and log in again. Admin registration is intentionally absent from the public API. The admin page is at `/admin`. Farmer and citizen accounts both have yield planning/history access and distinct stored roles; neither can access admin APIs.

## Tests

```powershell
npm test -- --run
npm run build
python -m pytest backend/tests -q
python backend/scripts/measure_memory.py
```

Optional live Atlas smoke test (creates and removes only its own uniquely named temporary account/prediction): `python -m backend.scripts.smoke_live`. For browser testing with an isolated temporary database and the actual model, start `python -m uvicorn backend.tests.browser_server:app --port 8000`, use the frontend at `http://127.0.0.1:5174`, and sign in as `farmer@example.com`, `citizen@example.com` or `admin@example.com` with `Browser-test-123`. This harness is test-only and must never be deployed. Start the normal `backend.main:app` entrypoint for real accounts.

API tests override persistence with an explicit test-only Mongo fake. They cover authentication, Google token verification, role restrictions, private history, admin views, input validation, weather failures and real pretrained-model integration. Model tests compare predictions with the original pipeline. GitHub Actions repeats tests/builds for pushes and pull requests.

Verified locally: 162 backend tests, 43 frontend component tests, production build and zero npm audit findings. Browser checks exercised real-model prediction, Groq recommendation generation and saved history after refresh, light/dark theme persistence, profile changes, profit calculation, live weather, administrator visibility, citizen history isolation and mobile navigation. A separate live Atlas/Groq smoke test passed with temporary records removed. Disease checks also cover actual PNG/JPEG/WebP inference, private result history, upload limits, administrator views, image decoding errors and existing yield predictions after disease inference. A live Atlas disease smoke check passed with synthetic input and its temporary records were removed. Synthetic images test integration, not disease accuracy. Real Google account consent and deployed Render/Vercel behavior remain manual checks.

## Appearance and field recommendations

Use the theme switch in the workspace header or login page to choose light or dark mode. The initial theme follows the system preference, then your choice is saved in this browser and synchronized across tabs. Both themes cover forms, tables, notifications, weather, administration and recommendations.

Open **Recommendations** in the sidebar, or choose **Get recommendations** after saving a yield prediction. Select a saved prediction, optionally describe your farming goal, and request an action plan. Existing plans load without a provider call. The field snapshot, priorities, practical steps and cautions stay together; recent plans can be reopened. On the yield Recommendations page, a live Groq call is made only when you press the generation button. Disease detection automatically requests separate follow-up guidance after saving a new classification, as described below. Your field inputs and goal go to Groq; account identity is excluded from the structured payload. Avoid putting personal information in the optional goal.

To exercise the complete recommendation flow against your configured Atlas and Groq services, run `python -m backend.scripts.smoke_live --recommendations`. This makes one generation request, verifies the cached response and private history, then removes only its own temporary records.

## Model performance and memory

The supplied artifact is a 200-tree scikit-learn Random Forest, 29,930,618 bytes. It supports **Rice and Wheat only**. Its exact input schema and options come from `GET /api/model`. Scikit-learn 1.6.1 is pinned to match the saved artifact. One process, one inference thread, serialized model calls and bounded password hashing keep memory use small.

The diagnostic replay over 1,154 reconstructed source rows yielded R2 0.84187, MAE 0.20120 and RMSE 0.35224. **These are not verified held-out accuracy:** the training code and split were not supplied and rows may overlap training data. Yield units are inferred from source Production/Area and need confirmation. N/P/K source units are also undeclared. Details are in `backend/models/metadata.json` and `evaluation.json`. No confidence interval is claimed.

With the API and both yield/disease models loaded, local Windows RSS measured about 272 MB after repeated operations, with a stress peak near 399 MB including a 12 MP image and concurrent password hashing. No PyTorch is imported by the application. The measured process fits under 512 MB locally, but Render Linux peak memory and concurrent traffic require post-deployment observation. The reproducible report is `backend/models/combined_memory.json`; run `python backend/scripts/measure_combined_memory.py` to repeat it. Do not increase worker count on a 512 MB instance. Reproduce the evaluation without fitting the model:

```powershell
python backend/scripts/evaluate_model.py --dataset ../dataset
```

## Deploy

The app is prepared for a Render API and a Vercel frontend. Local `.env` files are not uploaded automatically.

1. Push this source, including `backend/models/agrivision_yield_model.pkl`, to your Git repository. Generated `node_modules` and `dist` are ignored and removed from tracking; their local copies remain available.
2. In Render create a Blueprint from this repo using `render.yaml`. It selects the free service, Python 3.13.2, one worker and limited concurrency. Fill `MONGODB_URI`, `GOOGLE_CLIENT_ID`, and the exact Vercel origin in `FRONTEND_URL` (comma-separated origins are supported). Render generates `JWT_SECRET`. MongoDB Atlas is external; configure its database user and network access for your service.
3. In Vercel import this repository root, select Vite, and set `VITE_API_URL=https://YOUR-API.onrender.com/api` plus `VITE_GOOGLE_CLIENT_ID`. `vercel.json` preserves SPA deep links. Rebuild whenever a `VITE_` value changes.
4. Add the deployed Vercel origin in the Google client's Authorized JavaScript origins. Verify `/api/ready`, then register, log in, predict and check history. Promote your admin with the operator command against the production database.
5. Check Render memory during repeated predictions and concurrent login requests. Free service cold starts can take longer than normal requests; the UI handles loading/errors.

Render Blueprint: https://dashboard.render.com/blueprint/new?repo=https://github.com/As262/AgriVision

References: [Render free services](https://render.com/docs/free), [Render compute plans](https://render.com/docs/compute-plans), [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite), [Open-Meteo forecast API](https://open-meteo.com/en/docs).

## Groq farmer planning advice

Set `GROQ_API_KEY` only in `backend/.env` locally or the Render service's environment. Create a key in the [Groq console](https://console.groq.com/keys); never place it in a frontend `VITE_` variable, browser code, or Git. `GROQ_MODEL` defaults to `openai/gpt-oss-20b`, a hosted model supporting [strict structured outputs](https://console.groq.com/docs/structured-outputs). No generative model is downloaded into the 512 MB API process, and the existing yield model is not retrained.

After saving a prediction, an authenticated user can request `POST /api/recommendations` with `{ "prediction_id": "...", "goal": "Optional farm planning question" }`. The API reads that user's saved prediction and sends only its validated agronomic inputs, estimated yield and optional goal to Groq. It does not send account identity, passwords, database IDs or history. Results are schema-validated, saved privately in MongoDB, and available through paginated `GET /api/recommendations?prediction_id=...&limit=20&skip=0`. `GET /api/predictions/{id}` also enforces ownership.

Identical user/prediction/goal/model requests reuse a saved result for 24 hours, without spending generation quota. New attempts, including upstream failures, are limited to three per user per minute and `GROQ_DAILY_LIMIT=10` per user per UTC day (configurable from 1 to 100). Persistent attempt counters prevent retry storms after restarts; there are no automatic provider retries. Missing configuration, provider rate limits, timeouts and invalid responses produce clear errors, never fabricated advice. Cached plans and history remain accessible when the key is absent. Account-wide Groq quotas still apply across all users. Groq's [free-plan limits](https://console.groq.com/docs/rate-limits) depend on the account/model and can change; this application cannot guarantee a permanently free allowance.

The suggestions are AI-generated planning checks, not a disease diagnosis, learned fertilizer model or guaranteed yield improvement. Prompts prohibit exact fertilizer/pesticide/irrigation dosages, invented sources and numeric yield gains. The API rejects malformed/oversized output, replaces detected dosage/rate instructions and unsupported model explanations with verification guidance, and always includes the uncertainty caveat. Nutrient units are unknown and yield units are inferred, so local soil testing and qualified field advice remain necessary. Format validation and conservative content checks do not establish factual correctness. Tests mock Groq and use test-only Mongo; live advice requires your configured key and provider access.

## Rice leaf disease classification

Open **Disease detection** from the sidebar or the dashboard. Upload one clear, upright rice leaf image (JPEG, PNG or WebP, at most 5 MiB and 12 million pixels). The image is processed for inference and discarded; MongoDB stores only the class, uncalibrated model score, filename, timestamp and model version. Your history is private. Administrators can view classifications and counts in the admin panel.

The supplied MobileNetV3-Large fine-tuned checkpoint is preserved byte-for-byte. Production uses its derived **FP32 ONNX** artifact with the same RGB conversion, PIL bilinear resize to short edge 232, 224 center crop and ImageNet normalization. No fitting, fine-tuning, quantization or pretrained-weight download was performed. The normal server requires ONNX Runtime/Pillow, not PyTorch/torchvision. Both model files under `backend/models/` must be included in source deployment: `rice_disease_mobilenetv3_finetuned.onnx` and `disease_metadata.json`. The `.pth` checkpoint remains available for offline verification/export.

The export report in `disease_metadata.json` records exactly equal preprocessed tensors across eight seeded synthetic image sizes, all eight matching top classes and maximum absolute logit deviation about 0.0000076 versus the original checkpoint. This establishes conversion parity on these probes, not disease accuracy.

Supplied evaluation evidence: checkpoint best validation macro F1 **0.8041**; the supplied fine-tuned confusion-matrix chart contains **201 correct of 259**, or **77.61% accuracy**. Chart counts were transcribed from the provided image. The labeled images/split CSV are unavailable, and the chart does not identify a checkpoint hash, so these figures could not be independently re-evaluated or tied conclusively to this checkpoint. They are displayed as supplied evidence, not newly verified held-out results. The model always chooses a supported rice label, even for unrelated images; scores do not establish a diagnosis or healthy status.

Endpoints: public `GET /api/disease/model`; authenticated multipart `POST /api/disease/predictions` with file field `file`; paginated private `GET /api/disease/predictions?limit=20&skip=0`; admin `GET /api/admin/disease/predictions`. Disease runtime failure is isolated from login, yield inference, Groq planning and weather. Uploads have bounded body size, image dimensions and concurrency.

Verify the configured MongoDB and actual disease runtime with `python -m backend.scripts.smoke_live --disease`. This uses a temporary account and synthetic image, then deletes only those test records. If labeled images become available, evaluate without training:

```powershell
python backend/scripts/evaluate_disease_model.py --csv PATH_TO_SPLITS.csv --root PATH_TO_IMAGES --split test --output tmp/disease-evaluation.json
```

The CSV needs `image_path,label,split` columns. These rows must be independent of training for a held-out claim. Re-exporting is an offline developer operation: `python backend/scripts/export_disease_model.py` requires PyTorch, torchvision and ONNX separately; it is never part of Render startup/build or the application runtime.

## Groq next steps after disease detection

A successful image classification is displayed immediately, followed by an automatic Groq request. **What to do next** appears alongside the result with a short summary, prioritized field checks and practical steps. The language model receives only the saved tentative class, uncalibrated model score, model version and limitations. It does not receive the photograph, account identity or filename, and does not examine the image or confirm a diagnosis.

Disease guidance uses a dedicated prompt and response checks, separate from yield advice. A Healthy Rice Leaf classification triggers continued monitoring guidance rather than an assurance of health. Disease-linked plans emphasize observations, field scouting, hygiene and qualified local assessment. Exact dosages, chemical instructions, unsupported severity and diagnostic assurances are replaced with verification guidance when detected. AI output can still be wrong and must be checked against field observations.

Plans are private and saved in MongoDB. Choose **View result & guidance** in disease history to load a previous classification and its saved plan without making another generation request. If no saved plan exists, **Get guidance** requests one. Repeated requests for the same result reuse the cached plan for 24 hours. Yield and disease advice share the existing three-new-plans/minute and configurable daily per-user budget, rather than granting separate quotas.

A missing key, provider timeout or rate limit affects only guidance. The classification and detection history remain available, with a separate **Retry guidance** action. Changing/clearing the image cancels the frontend guidance request and prevents an older response from appearing with a newer result.

Authenticated endpoints: `POST /api/disease/predictions/{id}/recommendations` generates or reuses guidance from that user's saved disease result; `GET` on the same path returns private paginated plans. The server does not trust a disease label supplied by the browser. Exercise the real services with `python -m backend.scripts.smoke_live --disease-advice`; this creates an isolated temporary account and synthetic image, checks generation/cache/history, then removes only its own records. A live Groq/Atlas check and browser automatic-generation/history checks passed locally. Synthetic images verify integration, not disease accuracy.

## Scope and remaining model requirements

Implemented: password and Google sign-in integration, profiles, farmer/citizen/admin roles, yield inference, private history, platform administration, diagnostic model metrics, seven-day weather and transparent planning alerts, local revenue/cost estimates, Groq field recommendations, rice leaf disease classification with private history and admin visibility, automatic disease-linked Groq next steps, and persistent light/dark themes.

Disease classification is limited to the eight supplied rice classes. Severity, disease-specific treatment, learned fertilizer advice, explainability, general AI chat and verified confidence intervals are not implemented. Groq planning suggestions are a separate hosted language-model feature. The broader overview's training workflow is not executed. Password reset/email delivery needs a mail provider and a separate verified reset flow. These capabilities must not be represented as functioning models in the UI.
