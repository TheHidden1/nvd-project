export const CONFIG = {
    // What type of matches to scrape: 'results', 'fixtures', or 'both'
    matchType: 'both',
    headless: true,
    leagues: [
        {
            name: 'Premier League 2024-25',
            country: 'england',
            league: 'premier-league',
            season: '2024-2025',
            url: 'https://www.flashscore.com/football/england/premier-league-2024-2025',
            enabled: true
        },
        {
            name: 'Premier League 2023-24',
            country: 'england',
            league: 'premier-league',
            season: '2023-2024',
            url: 'https://www.flashscore.com/football/england/premier-league-2023-2024',
            enabled: false
        }
    ]
};
