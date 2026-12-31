import {
  getGiveawayWinnersById,
  getPreviousGiveawaysAndWinners,
} from '../services/giveawayService.js';

export async function getGiveawayWinners(req, res, next) {
  try {
    const data = await getGiveawayWinnersById(req.params.id);
    return res.json({ success: true, ...data });
  } catch (err) {
    return next(err);
  }
}

export async function getPreviousWinners(_req, res, next) {
  try {
    const data = await getPreviousGiveawaysAndWinners();
    return res.json({
      success: true,
      serverTime: data.serverTime,
      previousWinners: data.previousWinners,
    });
  } catch (err) {
    return next(err);
  }
}
