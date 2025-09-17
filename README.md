## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

1. Run the scraper:

   Once everything is installed, you can run the scraper using the following command:

   ```bash
   npm run start
   ```
### Example commands

- Scrape Brazilian Serie A 2023 results and save as a `JSON` file:

  ```bash
  npm run start country=brazil league=serie-a-2023 fileType=json
  ```

- Scrape English Premier League 2022-2023 results with a graphical interface and save as a `CSV` file:

  ```bash
  npm run start country=england league=premier-league-2022-2023 no-headless fileType=csv
  ```

## Data Example

### JSON Format

```json
{
  "Gd4glas0": {
    "stage": "MINEIRO - ROUND 7",
    "date": "09.02.2025 16:00",
    "status": "FINISHED",
    "home": {
      "name": "Cruzeiro",
      "image": "https://static.flashscore.com/res/image/data/lCWrxmg5-SjJmyx86.png"
    },
    "away": {
      "name": "Atletico-MG",
      "image": "https://static.flashscore.com/res/image/data/WbSJHDh5-pCk2vaSD.png"
    },
    "result": {
      "home": "0",
      "away": "2"
    },
    "information": [
      {
        "category": "Referee",
        "value": "Fernandes de Lima F. (Bra)"
      }
    ],
    "statistics": [
      {
        "category": "Ball Possession",
        "homeValue": "42%",
        "awayValue": "58%"
      }
    ],
     "odds": [
        {
           "bookmaker": "bet365",
           "odds": [
              "1.75",
              "3.60",
              "4.80"
           ]
        }
     ]
  }
}
```

## Data Breakdown

1. Match Date

   - `stage`: The name of the competition and round (e.g., "MINEIRO - ROUND 7").
   - `date`: The date and time the match took place.
   - `status`: The match status (e.g., FINISHED).

1. Team

   An object representing the team, containing:

   - `name`: The team's name.
   - `image`: The URL to the team's logo.

1. Result

   The match result, including:

   - `home`: The home team's score.
   - `away`: The away team's score.
   - `regulationTime`: The result of the match in regular time, if applicable (null if not).
   - `penalties`: The penalty score, if applicable (null if not).

1. Statistics

   An array of match statistics, each with the following structure:

   - `category`: The name of the statistic (e.g., "Expected Goals (xG)").
   - `homeValue`: The statistic value for the home team.
   - `awayValue`: The statistic value for the away team.

1. Information

   An array of additional match information, including categories such as referee, stadium, and more.

   - `category`: The category of information (e.g., "Referee").
   - `value`: The corresponding value for that category (e.g., "Fernandes de Lima F. (Bra)").
1. Odds
   
   An array of bookmakers with their odds
   - `bookmaker`: Name of the BookMaker
   - `list of odds`: List of odds for this bookmaker 1X2
---

