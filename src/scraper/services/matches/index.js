import {BASE_URL} from '../../../globals/index.js';
import {openPageAndNavigate, waitAndClick, waitForSelectorSafe} from '../../index.js';

export const getMatchIdList = async (browser, leagueSeasonUrl, type = 'results') => {
  const page = await openPageAndNavigate(
      browser,
      `${leagueSeasonUrl}/${type}`
  );

  // “Load more” only exists on results. Skip for fixtures.
  if (type === 'results') {
    while (true) {
      try {
        await waitAndClick(page, 'a[data-testid="wcl-buttonLink"]');
      } catch {
        break;
      }
    }
  }

  await waitForSelectorSafe(
      page,
      '.event__match.event__match--static.event__match--twoLine'
  );

  const matchIdList = await page.evaluate(() => {
    return Array.from(
        document.querySelectorAll(
            '.event__match.event__match--static.event__match--twoLine'
        )
    ).map((el) => el.id.replace('g_1_', ''));
  });

  await page.close();
  return matchIdList;
};

export const getMatchData = async (browser, matchId) => {
  const page = await openPageAndNavigate(browser, `${BASE_URL}/match/${matchId}`);

  await waitForSelectorSafe(page, '.duelParticipant__startTime');
  await waitForSelectorSafe(page, "div[data-testid='wcl-summaryMatchInformation'] > div");

  const matchData = await extractMatchData(page);
  const information = await extractMatchInformation(page);
  const matchPath = await page.evaluate(() => window.location.pathname);

  await page.goto(
      `${BASE_URL}${matchPath}summary/stats/0/?mid=${matchId}`,
      { waitUntil: 'domcontentloaded' }
  );
  await waitForSelectorSafe(page, "div[data-testid='wcl-statistics']");
  const statistics = await extractMatchStatistics(page);

  await page.goto(
      `${BASE_URL}${matchPath}odds/1x2-odds/full-time/?mid=${matchId}`,
      { waitUntil: 'domcontentloaded' }
  );
  await page.waitForSelector('.ui-table__row', { timeout: 5000 });
  const odds = await extractOdds(page);

  await page.goto(
      `${BASE_URL}${matchPath}h2h/overall/?mid=${matchId}`,
      { waitUntil: 'domcontentloaded' }
  );
  await waitForSelectorSafe(page, '.h2hSection');
  await page.waitForSelector('.h2h__row', { timeout: 5000 });
  const h2h = await extractH2H(page);

  const playerStats = await getAllPlayerStats(page, matchPath, matchId);

  await page.close();
  return { ...matchData, information, statistics, odds, playerStats, h2h };
};

const extractMatchData = async (page) => {
  return await page.evaluate(async () => {
    return {
      stage: document.querySelector('.tournamentHeader__country > a')?.innerText.trim(),
      date: document.querySelector('.duelParticipant__startTime')?.innerText.trim(),
      status: document.querySelector('.fixedHeaderDuel__detailStatus')?.innerText.trim(),
      home: {
        name: document.querySelector('.duelParticipant__home .participant__participantName.participant__overflow')?.innerText.trim(),
        image: document.querySelector('.duelParticipant__home .participant__image')?.src,
      },
      away: {
        name: document.querySelector('.duelParticipant__away .participant__participantName.participant__overflow')?.innerText.trim(),
        image: document.querySelector('.duelParticipant__away .participant__image')?.src,
      },
      result: {
        home: Array.from(document.querySelectorAll('.detailScore__wrapper span:not(.detailScore__divider)'))?.[0]?.innerText.trim(),
        away: Array.from(document.querySelectorAll('.detailScore__wrapper span:not(.detailScore__divider)'))?.[1]?.innerText.trim(),
        regulationTime: document
          .querySelector('.detailScore__fullTime')
          ?.innerText.trim()
          .replace(/[\n()]/g, ''),
        penalties: Array.from(document.querySelectorAll('[data-testid="wcl-scores-overline-02"]'))
          .find((element) => element.innerText.trim().toLowerCase() === 'penalties')
          ?.nextElementSibling?.innerText?.trim()
          .replace(/\s+/g, ''),
      },
    };
  });
};

const extractMatchInformation = async (page) => {
  return await page.evaluate(async () => {
    const elements = Array.from(document.querySelectorAll("div[data-testid='wcl-summaryMatchInformation'] > div"));
    return elements.reduce((acc, element, index) => {
      if (index % 2 === 0) {
        acc.push({
          category: element?.textContent
            .trim()
            .replace(/\s+/g, ' ')
            .replace(/(^[:\s]+|[:\s]+$|:)/g, ''),
          value: elements[index + 1]?.innerText
            .trim()
            .replace(/\s+/g, ' ')
            .replace(/(^[:\s]+|[:\s]+$|:)/g, ''),
        });
      }
      return acc;
    }, []);
  });
};

const extractMatchStatistics = async (page) => {
  return await page.evaluate(async () => {
    return Array.from(document.querySelectorAll("div[data-testid='wcl-statistics']")).map((element) => ({
      category: element.querySelector("div[data-testid='wcl-statistics-category']")?.innerText.trim(),
      homeValue: Array.from(element.querySelectorAll("div[data-testid='wcl-statistics-value'] > strong"))?.[0]?.innerText.trim(),
      awayValue: Array.from(element.querySelectorAll("div[data-testid='wcl-statistics-value'] > strong"))?.[1]?.innerText.trim(),
    }));
  });
};

async function extractOdds(page) {
  const odds = await page.evaluate(() => {
    const rows = Array.from(document.querySelectorAll('.ui-table__row'));
    return rows.map(row => {
      const bookmakerEl = row.querySelector('.oddsCell__bookmaker .prematchLogo');
      const bookmaker = bookmakerEl ? bookmakerEl.alt : '';

      const oddEls = Array.from(row.querySelectorAll('.oddsCell__odd span'));
      const oddValues = oddEls.map(el => el.textContent ? el.textContent.trim() : null);

      return {
        bookmaker: bookmaker,
        odds: oddValues // [1, X, 2]
      };
    });
  });
  return odds;
}

export const getPlayerStats = async (page, matchPath, matchId, statsType = 'top') => {

  await page.goto(
      `${BASE_URL}${matchPath}summary/player-stats/${statsType}/?mid=${matchId}`,
      { waitUntil: 'domcontentloaded' }
  );

  await waitForSelectorSafe(page, '.wcl-table_gyn-6');

  return await extractPlayerStats(page, statsType);
};

const extractPlayerStats = async (page) => {
  return await page.evaluate(() => {
    const players = [];

    const rows = document.querySelectorAll('.wcl-tableBodyRow_jf-Rp');

    rows.forEach(row => {

      const playerCell = row.querySelector('.wcl-playerCell_ugJ6t');
      if (!playerCell) return;

      const playerName = playerCell.querySelector('.fp-playerName_E6lgN')?.textContent?.trim();
      const position = playerCell.querySelector('.wcl-position_-NEc1')?.textContent?.trim();
      const playerImage = playerCell.querySelector('.wcl-player_ia7jp img')?.src;
      const teamImage = playerCell.querySelector('.wcl-teamLogo_sFhMr img')?.src;
      const playerId = playerCell.getAttribute('data-analytics-player-id');

      const ratingElement = row.querySelector('.wcl-badgeRating_lqrln span');
      const rating = ratingElement?.textContent?.trim();

      const statCells = Array.from(row.querySelectorAll('.wcl-tableBodyCell_44gsS')).slice(2); // Skip player info and rating cells
      const statValues = statCells.map(cell => {
        const valueElement = cell.querySelector('.wcl-tableValue_lF4XV span, .wcl-tableValue_lF4XV strong');
        return valueElement ? valueElement.textContent.trim() : '-';
      });

      const headers = Array.from(document.querySelectorAll('.wcl-tableHeadCell_tCnfD')).slice(2);
      const headerTexts = headers.map(header => {
        const button = header.querySelector('.wcl-sortingButton_isgjY');
        return button ? button.textContent.trim() : header.textContent.trim();
      });

      const stats = {};
      headerTexts.forEach((header, index) => {
        if (statValues[index]) {
          stats[header.toLowerCase().replace(/\s+/g, '_')] = statValues[index];
        }
      });

      players.push({
        playerId,
        name: playerName,
        position,
        rating: rating || null,
        playerImage,
        teamImage,
        stats
      });
    });

    return players;
  });
};

export const getAllPlayerStats = async (page, matchPath, matchId) => {
  //const statsTypes = ['top', 'shots', 'attack', 'passes', 'defense', 'goalkeeping', 'general'];
  const statsTypes = ['top'];
  const allStats = {};

  for (const statsType of statsTypes) {
    try {
      allStats[statsType] = await getPlayerStats(page, matchPath, matchId, statsType);
    } catch (error) {
      console.log(`Failed to get ${statsType} stats:`, error.message);
      allStats[statsType] = [];
    }
  }

  return allStats;
};

const extractH2H = async (page) => {
  return await page.evaluate(() => {
    return Array.from(document.querySelectorAll('.h2h__row ')).map(row => {
      const homeTeam = row.querySelector('.h2h__homeParticipant .h2h__participantInner')?.innerText.trim() || null;
      const awayTeam = row.querySelector('.h2h__awayParticipant .h2h__participantInner')?.innerText.trim() || null;

      const homeLogo = row.querySelector('.h2h__homeParticipant .event__logo')?.src || null;
      const awayLogo = row.querySelector('.h2h__awayParticipant .event__logo')?.src || null;

      const scoreSpans = row.querySelectorAll('.h2h__result span');
      const homeScore = scoreSpans?.[0]?.innerText.trim() || null;
      const awayScore = scoreSpans?.[1]?.innerText.trim() || null;
      const matchDate = row.querySelector('.h2h__date')?.innerText.trim() || null;

      return { homeTeam, awayTeam, homeLogo, awayLogo, homeScore, awayScore, matchDate };
    });
  });
};
