import {
  getCurrentGiveawayPayload,
  getPreviousGiveawaysAndWinners,
  getUserGiveawayStatus,
  resolveGiveawayAndPrize,
} from '../services/giveawayService.js';

export async function getCurrentGiveaway(req, res, next) {
  try {
    const data = await getCurrentGiveawayPayload(req.user);
    return res.json({ success: true, ...data });
  } catch (err) {
    return next(err);
  }
}

export async function getGiveawayById(req, res, next) {
  try {
    const data = await resolveGiveawayAndPrize(req.params.id);
    return res.json({ success: true, ...data });
  } catch (err) {
    return next(err);
  }
}

export async function getPreviousGiveaways(_req, res, next) {
  try {
    const data = await getPreviousGiveawaysAndWinners();
    return res.json({ success: true, ...data });
  } catch (err) {
    return next(err);
  }
}

export async function getMyStatus(req, res, next) {
  try {
    const data = await getUserGiveawayStatus(req.params.id, req.user);
    return res.json({ success: true, ...data });
  } catch (err) {
    return next(err);
  }
}
