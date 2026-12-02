# Preditor Brasileirão / Brasileirão Predictor ⚽

🇧🇷 [Português](#português) · 🇺🇸 [English](#english)

---

## Português

🌐 **Acesse:** [publicobrasileirao.felipemenegotto.com.br](https://publicobrasileirao.felipemenegotto.com.br/)

Aplicação web movida a Machine Learning que estima o **público pagante** de partidas do Campeonato Brasileiro Série A.

O projeto é desacoplado: o **frontend** fica no **GitHub Pages**, com domínio próprio, e a **API do modelo** roda no **Hugging Face Spaces**.

### 🏗️ Arquitetura do Projeto

#### 1. Frontend (Interface do Usuário)
- **Tecnologias:** HTML5, CSS3 e JavaScript puros, sem frameworks.
- **Hospedagem:** GitHub Pages, no endereço [publicobrasileirao.felipemenegotto.com.br](https://publicobrasileirao.felipemenegotto.com.br/).
- **Destaques visuais:** design responsivo, paleta inspirada na CBF, cards com efeito tilt 3D, contadores animados, partículas em Canvas, seletor de idioma (**PT / EN**) e despertar automático da API quando o servidor está hibernando.
- **Comunicação:** requisições assíncronas (`fetch()`) para a API.

#### 2. Backend (API de Machine Learning)
- **Tecnologias:** Python 3.11, FastAPI, Uvicorn, Pandas e CatBoost.
- **Hospedagem:** [Hugging Face Spaces (Docker)](https://fmenegottobr-preditor-brasileirao.hf.space/).
- **O modelo (v2):** média de dois modelos **CatBoost**, um treinado no logaritmo do público e outro no público direto. Foi treinado com 2.599 jogos do Brasileirão (2018, 2019 e 2022 a 2026).
- **Variáveis usadas:** mandante e visitante, estádio, data, horário, dia da semana, feriados, clássicos, rodada e situação dos dois times na tabela antes do jogo. A situação inclui posição, pontos, forma nos últimos jogos, distância para o líder, para o G-4/G-6 e para o Z-4, e chances matemáticas na reta final. Também entra o histórico de público e de preço médio do ingresso do mandante.
- **Sem dados manuais:** o usuário informa só o jogo. A API calcula tabela, forma e histórico a partir dos resultados e públicos já registrados, usando apenas jogos anteriores à data informada.

### 🔌 API e Endpoints

* `GET /`: saúde da API e informações do modelo (versão, nº de jogos de treino, anos).
* `GET /opcoes`: clubes, estádios e estádio padrão de cada clube, usados para montar os seletores do formulário.
* `GET /metricas`: erros medidos em temporadas que o modelo não viu no treino.
* `POST /prever`: recebe o jogo e devolve o público previsto e a faixa típica.

Exemplo de chamada:

```json
POST /prever
{
  "mandante": "Grêmio",
  "visitante": "Palmeiras",
  "data": "2026-11-15",
  "hora": "16:00",
  "estadio": "Arena do Grêmio",
  "rodada": 35
}
```

`mandante`, `visitante` e `data` (AAAA-MM-DD) são obrigatórios. `hora`, `estadio` e `rodada` são opcionais, mas sem o estádio a previsão fica bem menos precisa. Clube desconhecido, mandante igual ao visitante ou data inválida retornam **400**.

### 📈 Desempenho do Modelo

Medido em jogos que o modelo não tinha visto no treino: cada temporada foi prevista por um modelo treinado só com as anteriores. No total são 718 jogos (2025 e 2026).

| Métrica | Valor |
|---|---|
| Erro médio (MAE) | ~6.083 pagantes por jogo |
| Erro típico (erro % mediano) | 23,2% |
| R² | 0,72 |

- **Erro médio:** quantos pagantes a previsão erra, em média, por jogo.
- **Erro típico:** o erro percentual de um jogo comum. Metade dos jogos erra menos que isso. A **faixa típica** mostrada no site é a previsão ± esse percentual.
- **R²:** quanto da variação de público o modelo explica. Varia de 0 a 1; quanto mais perto de 1, melhor.

### 🚀 Como testar localmente

1. **Backend:** na pasta `backend-huggingface/`, execute:
   ```bash
   pip install -r requirements.txt -r modelo_v2/requirements.txt
   uvicorn app:app --reload
   ```

2. **Frontend:** na pasta `frontend-githubpages/`, inicie um servidor HTTP local:
   ```bash
   python -m http.server 8080
   ```
   Para usar a API local sem editar o código, acesse:
   `http://localhost:8080/?api=http://localhost:8000` (ou adicione `&lang=en` para abrir em inglês).

### ⚠️ Limitações

- A situação dos times na tabela vem dos resultados registrados nos dados da API, que vão até **06/11/2026**. Se os dados não forem atualizados, previsões de jogos posteriores usam essa tabela.
- Clubes que nunca jogaram a Série A entre 2018 e 2026 não são aceitos.
- O modelo prevê apenas o público pagante; a renda não é estimada.

---

## English

🌐 **Live app:** [publicobrasileirao.felipemenegotto.com.br](https://publicobrasileirao.felipemenegotto.com.br/)

Machine Learning web application that predicts **paid attendance** for Campeonato Brasileiro Série A football matches.

The project is decoupled: the **frontend** is hosted on **GitHub Pages** with a custom domain, while the **model API** runs on **Hugging Face Spaces**.

### 🏗️ Project Architecture

#### 1. Frontend (User Interface)
- **Tech stack:** Vanilla HTML5, CSS3, and JavaScript (no frameworks).
- **Hosting:** GitHub Pages at [publicobrasileirao.felipemenegotto.com.br](https://publicobrasileirao.felipemenegotto.com.br/).
- **Highlights:** responsive layout, Brazil-inspired color palette, 3D tilt metric cards, animated counters, Canvas particles, **PT / EN** language switcher, and automatic API wake-up when the Space is sleeping.
- **Communication:** asynchronous `fetch()` requests to the API.

#### 2. Backend (Machine Learning API)
- **Tech stack:** Python 3.11, FastAPI, Uvicorn, Pandas, and CatBoost.
- **Hosting:** [Hugging Face Spaces (Docker)](https://fmenegottobr-preditor-brasileirao.hf.space/).
- **Model (v2):** average of two **CatBoost** models — one trained on log attendance and the other on raw attendance — trained on 2,599 Brasileirão matches (2018, 2019, and 2022–2026).
- **Features:** home and away teams, stadium, date, kick-off time, day of week, holidays, derbies, matchday, and both teams' pre-match league standings (rank, points, recent form, gap to leader / top-4 / top-6 / relegation zone, and late-season mathematical odds), plus historical attendance and average ticket price for the home team.
- **No manual stats required:** you only provide the match. The API computes standings, form, and history from recorded results and attendance using only matches prior to the given date.

### 🔌 API & Endpoints

* `GET /`: API health and model info (version, training matches, years).
* `GET /opcoes`: teams, stadiums, and each team's default stadium for form dropdowns.
* `GET /metricas`: error metrics measured on seasons held out from training.
* `POST /prever`: receives the match details and returns predicted attendance and typical range.

Example request:

```json
POST /prever
{
  "mandante": "Grêmio",
  "visitante": "Palmeiras",
  "data": "2026-11-15",
  "hora": "16:00",
  "estadio": "Arena do Grêmio",
  "rodada": 35
}
```

`mandante`, `visitante`, and `data` (YYYY-MM-DD) are required. `hora`, `estadio`, and `rodada` are optional, though omitting the stadium reduces prediction accuracy. Unknown teams, identical home/away teams, or invalid dates return **400**.

### 📈 Model Performance

Evaluated on unseen matches: each season was predicted by a model trained only on prior seasons, totaling 718 matches (2025 and 2026).

| Metric | Value |
|---|---|
| Mean Absolute Error (MAE) | ~6,083 spectators per match |
| Typical Error (median % error) | 23.2% |
| R² | 0.72 |

- **Mean error:** average number of spectators the prediction misses by per match.
- **Typical error:** percentage error of a typical match — half of all matches have less error than this. The **Typical Range** shown on the site is the prediction ± this percentage.
- **R²:** share of attendance variance explained by the model (from 0 to 1; closer to 1 is better).

### 🚀 Running Locally

1. **Backend:** inside `backend-huggingface/`, run:
   ```bash
   pip install -r requirements.txt -r modelo_v2/requirements.txt
   uvicorn app:app --reload
   ```

2. **Frontend:** inside `frontend-githubpages/`, start a local HTTP server:
   ```bash
   python -m http.server 8080
   ```
   To point to the local API without editing code, open:
   `http://localhost:8080/?api=http://localhost:8000` (or add `&lang=en` to open in English).

### ⚠️ Limitations

- League standings come from match results stored in the API dataset, which go up to **Nov 6, 2026**. Without data updates, predictions for later dates use those standings.
- Clubs that never played in Série A between 2018 and 2026 are not supported.
- The model predicts paid attendance only; matchday revenue is not estimated.

---
*Analytical tool built on historical Brasileirão Série A data.*
