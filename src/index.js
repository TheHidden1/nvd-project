import puppeteer from 'puppeteer';
import { OUTPUT_PATH } from './globals/index.js';
import { getMatchIdList, getMatchData } from './scraper/services/matches/index.js';
import {CONFIG} from "./config/index.js";
import fs from 'fs';
import path from 'path';

(async () => {

  const browser = await puppeteer.launch({ headless: CONFIG.headless });

  try {
    const enabledLeagues = CONFIG.leagues.filter(league => league.enabled);

    if (enabledLeagues.length === 0) {
      console.log('No leagues enabled in config. Please enable at least one league.');
      return;
    }

    console.log(`Processing ${enabledLeagues.length} league(s):`);
    enabledLeagues.forEach(league => {
      console.log(`   • ${league.name}`);
    });

    for (const league of enabledLeagues) {
      console.log(`Processing: ${league.name}`);

      // Create data objects from config (simulating what CLI would provide)
      const country = { name: league.country };
      const season = { name: league.season, url: league.url };

      const matchType = CONFIG.matchType;

      const fileName = `${country.name}_${season.name}`
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '_')
          .replace(/^_|_$/g, '');

      console.info(`Data collection has started for ${league.name}!`);
      console.info(`The league data will be saved to: ${OUTPUT_PATH}/${fileName}.json`);

      let matchIdList = [];

      if (matchType === 'results' || matchType === 'fixtures') {
        matchIdList = await getMatchIdList(browser, season.url, matchType);
      } else {
        const past = await getMatchIdList(browser, season.url, 'results');
        const fut = await getMatchIdList(browser, season.url, 'fixtures');
        matchIdList = [...past, ...fut];
      }

      if (matchIdList.length === 0) {
        console.log(`No matches found for ${league.name}`);
        continue;
      }

      const matchData = {};

      for (const matchId of matchIdList) {
        try {
          matchData[matchId] = await getMatchData(browser, matchId);
          writeJsonToFile(matchData, OUTPUT_PATH, fileName);
        } catch (error) {
          console.log(`Error processing match ${matchId}:`, error.message);
        }
      }

      console.info(`Data collection and file writing completed for ${league.name}!`);
      console.info(`The data has been successfully saved to: ${OUTPUT_PATH}/${fileName}.json\n`);
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await browser.close();
    console.log('All scraping completed!');
  }
})();

const writeJsonToFile = (data, outputPath, fileName) => {
  const filePath = path.join(outputPath, `${fileName}.json`);
  const fileContent = JSON.stringify(data, null, 2);

  try {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, fileContent);
  } catch (error) {
    console.error(`Error creating directories or writing to JSON file:`, error);
  }
};

